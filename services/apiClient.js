const axios = require("axios");
require("dotenv").config();

const API_BASE_URL = process.env.DEMO_API_BASE;
const API_KEY = process.env.DEMO_API_KEY;

const RETRY_CONFIG = {
  retries: 5,
  minTimeout: 1000,
  maxTimeout: 10000,
  factor: 2,
};

async function retryWithBackoff(fn, config = RETRY_CONFIG) {
  let lastError;

  for (let attempt = 0; attempt <= config.retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === config.retries || error.isAbortError) {
        throw error;
      }

      const baseDelay = Math.min(
        config.minTimeout * Math.pow(config.factor, attempt),
        config.maxTimeout
      );
      const jitter = Math.random() * 0.3 * baseDelay;
      const delay = baseDelay + jitter;

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

async function fetchPatientsPage(page = 1, limit = 20) {
  const fetchOperation = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients`, {
        headers: { "x-api-key": API_KEY },
        params: { page, limit },
        timeout: 15000,
      });

      return response.data;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;

        if (status === 429 || status === 500 || status === 503) {
          throw error;
        }

        if (status >= 400 && status < 500) {
          const abortError = new Error(`Client error ${status}`);
          abortError.isAbortError = true;
          throw abortError;
        }
      }

      throw error;
    }
  };

  return retryWithBackoff(fetchOperation, RETRY_CONFIG);
}

async function fetchAllPatients() {
  const allPatients = [];
  let currentPage = 1;
  let hasMorePages = true;

  try {
    while (hasMorePages) {
      const data = await fetchPatientsPage(currentPage, 20);

      if (data.data && Array.isArray(data.data)) {
        allPatients.push(...data.data);
      }

      if (data.pagination) {
        hasMorePages = data.pagination.hasNext || false;
        currentPage++;
      } else {
        hasMorePages = false;
      }

      if (hasMorePages) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    return allPatients;
  } catch (error) {
    throw new Error(`Failed to fetch patients: ${error.message}`);
  }
}

module.exports = {
  fetchAllPatients,
};
