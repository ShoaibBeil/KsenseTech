# DemoMed Healthcare API - Patient Risk Scoring System

A TypeScript-based Node.js application that analyzes patient data from the DemoMed Healthcare API and calculates risk scores based on blood pressure, temperature, and age metrics.

## 🚀 Quick Start

### Prerequisites

- Node.js 18.17 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Steve-1rwin/Ksense-Healthcare-API.git
cd Ksense-Healthcare-API

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your API credentials
```

### Environment Setup

Create a `.env` file in the root directory:

```env
# DemoMed Healthcare API Configuration
DEMO_API_BASE=https://assessment.ksensetech.com/api
DEMO_API_KEY=your-api-key-here

# Server Configuration
PORT=3000
NODE_ENV=development
```

## 📋 Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server

# Assessment
npm run cli          # Run patient risk assessment via CLI

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors automatically
npm run format       # Format code with Prettier
npm run clean        # Clean build directory
```

## 🏥 API Endpoints

### Server Endpoints

- `GET /` - API information and available endpoints
- `GET /analyze-patients` - Analyze all patients and return risk scores
- `POST /submit-assessment` - Submit assessment results to evaluation API

### Example Usage

```bash
# Start the server
npm run dev

# Analyze patients
curl http://localhost:3000/analyze-patients

# Submit assessment results
curl -X POST http://localhost:3000/submit-assessment \
  -H "Content-Type: application/json" \
  -d '{
    "high_risk_patients": ["DEMO002", "DEMO031"],
    "fever_patients": ["DEMO005", "DEMO021"],
    "data_quality_issues": ["DEMO004", "DEMO007"]
  }'
```

## 🔍 Risk Scoring System

The application calculates patient risk scores based on three categories:

### Blood Pressure Risk (0-4 points)

- **Normal** (Systolic <120 AND Diastolic <80): 1 point
- **Elevated** (Systolic 120‑129 AND Diastolic <80): 2 points
- **Stage 1** (Systolic 130‑139 OR Diastolic 80‑89): 3 points
- **Stage 2** (Systolic ≥140 OR Diastolic ≥90): 4 points
- **Invalid/Missing Data**: 0 points

### Temperature Risk (0-2 points)

- **Normal** (≤99.5°F): 0 points
- **Low Fever** (99.6-100.9°F): 1 point
- **High Fever** (≥101.0°F): 2 points
- **Invalid/Missing Data**: 0 points

### Age Risk (0-2 points)

- **Under 40** (<40 years): 1 point
- **40-65** (40-65 years, inclusive): 1 point
- **Over 65** (>65 years): 2 points
- **Invalid/Missing Data**: 0 points

### Total Risk Score

`Total Risk = Blood Pressure Score + Temperature Score + Age Score`

## 📊 Assessment Categories

### High-Risk Patients
Patients with total risk score ≥ 4 points

### Fever Patients
Patients with temperature ≥ 99.6°F (valid temperature data)

### Data Quality Issues
Patients with invalid or missing data in any category:
- Malformed blood pressure readings
- Invalid temperature values
- Missing or non-numeric age data

## 🛠️ Technical Features

### Robust API Client
- **Retry Logic**: Exponential backoff with jitter for failed requests
- **Rate Limiting**: Built-in delays to respect API limits
- **Error Handling**: Comprehensive error handling for different HTTP status codes
- **Timeout Management**: Configurable request timeouts

### Data Validation
- **Blood Pressure Parsing**: Handles various formats and invalid data
- **Temperature Validation**: Supports both numeric and string inputs
- **Age Processing**: Validates numeric ages and rejects word-based ages
- **Error Detection**: Identifies and flags data quality issues

### TypeScript Benefits
- **Type Safety**: Full type coverage for all data structures
- **IntelliSense**: Enhanced development experience with autocomplete
- **Compile-time Checks**: Catch errors before runtime
- **Documentation**: Self-documenting code with interfaces

## 📁 Project Structure

```
src/
├── cli/                 # CLI scripts
│   └── run.ts          # Main assessment runner
├── config/             # Configuration management
│   └── index.ts        # Environment and app config
├── services/           # Business logic
│   ├── apiClient.ts    # HTTP client with retry logic
│   └── riskScoring.ts  # Risk calculation algorithms
├── types/              # TypeScript type definitions
│   └── index.ts        # All type interfaces
├── utils/              # Utility functions
│   ├── constants.ts    # Application constants
│   └── dataValidation.ts # Data parsing and validation
└── server.ts           # Express server setup
```

## 🔧 Development

### Code Quality Tools

- **ESLint**: TypeScript-specific linting rules
- **Prettier**: Consistent code formatting
- **TypeScript**: Strict type checking

### Best Practices

- Comprehensive error handling
- Environment variable validation
- Modular architecture with clear separation of concerns
- Extensive type definitions for all data structures
- Robust retry mechanisms for external API calls

## 📈 Performance Features

- **Pagination Support**: Efficiently handles large datasets
- **Concurrent Processing**: Optimized patient analysis
- **Memory Management**: Streamlined data processing
- **Error Recovery**: Graceful handling of API failures

## 🚦 Error Handling

The application includes comprehensive error handling for:

- Network timeouts and connection issues
- API rate limiting (429 errors)
- Server errors (500/503 errors)
- Invalid data formats
- Missing environment variables
- Malformed API responses

## 📝 License

ISC License - see package.json for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📞 Support

For issues or questions, please create an issue in the GitHub repository.