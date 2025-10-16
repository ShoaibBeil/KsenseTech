import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // API configuration
  api: {
    baseUrl: process.env.DEMO_API_BASE || '',
    apiKey: process.env.DEMO_API_KEY || '',
  },

  // Validation
  validate(): void {
    const requiredEnvVars = ['DEMO_API_BASE', 'DEMO_API_KEY'];
    const missing = requiredEnvVars.filter((varName) => !process.env[varName]);

    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  },
} as const;
