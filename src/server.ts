import express, { type Request, type Response, type NextFunction } from 'express';
import { config } from './config/index.js';
import { createApiClient } from './services/apiClient.js';
import { analyzePatients } from './services/riskScoring.js';
import type { ApiResponse, AnalysisResults } from './types/index.js';

const app = express();
const apiClient = createApiClient();

// Middleware
app.use(express.json());

// Validation middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  try {
    config.validate();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Configuration error',
      message: (error as Error).message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Routes
app.get('/', (req: Request, res: Response) => {
  const response: ApiResponse = {
    success: true,
    data: {
      message: 'DemoMed Healthcare API - Patient Risk Scoring System',
      endpoints: {
        'GET /': 'API information and available endpoints',
        'GET /analyze-patients': 'Analyze all patients and return risk scores',
        'POST /submit-assessment': 'Submit assessment results to the evaluation API',
      },
      version: '1.0.0',
    },
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };

  res.json(response);
});

app.get('/analyze-patients', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const patients = await apiClient.fetchAllPatients();

    if (!patients || patients.length === 0) {
      const response: ApiResponse = {
        success: false,
        error: 'No patients found',
        metadata: {
          timestamp: new Date().toISOString(),
        },
      };
      return res.status(404).json(response);
    }

    const results: AnalysisResults = analyzePatients(patients);
    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    const response: ApiResponse<AnalysisResults> = {
      success: true,
      data: results,
      metadata: {
        total_patients_analyzed: patients.length,
        processing_time_seconds: parseFloat(processingTime),
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: 'Failed to analyze patients',
      message: (error as Error).message,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
    res.status(500).json(response);
  }
});

app.post('/submit-assessment', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const { high_risk_patients, fever_patients, data_quality_issues } = req.body;

    // Validate request body
    if (
      !Array.isArray(high_risk_patients) ||
      !Array.isArray(fever_patients) ||
      !Array.isArray(data_quality_issues)
    ) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid request body',
        message: 'All fields must be arrays of patient IDs',
        metadata: {
          timestamp: new Date().toISOString(),
        },
      };
      return res.status(400).json(response);
    }

    const submission = {
      high_risk_patients,
      fever_patients,
      data_quality_issues,
    };

    const submissionResponse = await apiClient.submitAssessment(submission);
    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    const response: ApiResponse = {
      success: true,
      data: submissionResponse.data,
      metadata: {
        processing_time_seconds: parseFloat(processingTime),
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: 'Failed to submit assessment',
      message: (error as Error).message,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
    res.status(500).json(response);
  }
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const response: ApiResponse = {
    success: false,
    error: 'Internal server error',
    message: err.message,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(500).json(response);
});

// 404 handler
app.use((req: Request, res: Response) => {
  const response: ApiResponse = {
    success: false,
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  };
  res.status(404).json(response);
});

// Start server
app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
  console.log('Available endpoints:');
  console.log(`  - GET  http://localhost:${config.port}/`);
  console.log(`  - GET  http://localhost:${config.port}/analyze-patients`);
  console.log(`  - POST http://localhost:${config.port}/submit-assessment`);
});

export default app;
