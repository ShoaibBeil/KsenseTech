import axios, { type AxiosResponse } from 'axios';
import type { Patient, PatientsApiResponse } from '../types/index.js';
import { API_CONFIG } from '../utils/constants.js';

interface RetryConfig {
  retries: number;
  minTimeout: number;
  maxTimeout: number;
  factor: number;
}

interface AbortError extends Error {
  isAbortError: boolean;
}

export class ApiClient {
  private baseUrl: string;
  private apiKey: string;
  private timeout: number;
  private retryConfig: RetryConfig;

  constructor(
    baseUrl: string,
    apiKey: string,
    timeout: number = API_CONFIG.DEFAULT_TIMEOUT,
    retryConfig: Partial<RetryConfig> = {}
  ) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.timeout = timeout;
    this.retryConfig = {
      retries: API_CONFIG.DEFAULT_RETRIES,
      minTimeout: API_CONFIG.DEFAULT_MIN_TIMEOUT,
      maxTimeout: API_CONFIG.DEFAULT_MAX_TIMEOUT,
      factor: API_CONFIG.DEFAULT_FACTOR,
      ...retryConfig,
    };
  }

  private async retryWithBackoff<T>(
    fn: () => Promise<T>,
    config: RetryConfig = this.retryConfig
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= config.retries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        const abortError = error as AbortError;
        if (attempt === config.retries || abortError.isAbortError) {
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

    throw lastError!;
  }

  private async fetchPatientsPage(
    page: number = 1,
    limit: number = 20
  ): Promise<PatientsApiResponse> {
    const fetchOperation = async (): Promise<PatientsApiResponse> => {
      try {
        const response: AxiosResponse<PatientsApiResponse> = await axios.get(
          `${this.baseUrl}/patients`,
          {
            headers: { 'x-api-key': this.apiKey },
            params: { page, limit },
            timeout: this.timeout,
          }
        );

        return response.data;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 429 || status === 500 || status === 503) {
            throw error;
          }

          if (status && status >= 400 && status < 500) {
            const abortError = new Error(`Client error ${status}`) as AbortError;
            abortError.isAbortError = true;
            throw abortError;
          }
        }

        throw error;
      }
    };

    return this.retryWithBackoff(fetchOperation);
  }

  async fetchAllPatients(): Promise<Patient[]> {
    const allPatients: Patient[] = [];
    let currentPage = 1;
    let hasMorePages = true;

    try {
      while (hasMorePages) {
        const data = await this.fetchPatientsPage(currentPage, 20);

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
          await new Promise((resolve) => setTimeout(resolve, API_CONFIG.RATE_LIMIT_DELAY));
        }
      }

      return allPatients;
    } catch (error) {
      throw new Error(`Failed to fetch patients: ${(error as Error).message}`);
    }
  }

  async submitAssessment(submission: {
    high_risk_patients: string[];
    fever_patients: string[];
    data_quality_issues: string[];
  }): Promise<AxiosResponse> {
    const submitOperation = async (): Promise<AxiosResponse> => {
      try {
        return await axios.post(`${this.baseUrl}/submit-assessment`, submission, {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          timeout: this.timeout,
        });
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 429 || status === 500 || status === 503) {
            throw error;
          }

          if (status && status >= 400 && status < 500) {
            const errorMessage = `Client error ${status}`;
            const responseData = error.response?.data;
            const detailedError = responseData 
              ? `${errorMessage}: ${JSON.stringify(responseData)}`
              : errorMessage;
            const abortError = new Error(detailedError) as AbortError;
            abortError.isAbortError = true;
            throw abortError;
          }
        }

        throw error;
      }
    };

    return this.retryWithBackoff(submitOperation);
  }
}

// Factory function for creating API client from environment
export function createApiClient(): ApiClient {
  const baseUrl = process.env.DEMO_API_BASE;
  const apiKey = process.env.DEMO_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error('Missing required environment variables: DEMO_API_BASE and DEMO_API_KEY');
  }

  return new ApiClient(baseUrl, apiKey);
}
