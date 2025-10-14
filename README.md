# DemoMed Healthcare API - Patient Risk Scoring

## Quick Start

```bash
npm start
```

Server: `http://localhost:3000`

## Endpoint

**GET** `/analyze-patients`

## Response

```json
{
  "success": true,
  "data": {
    "high_risk_patients": ["DEMO001", ...],
    "fever_patients": ["DEMO005", ...],
    "data_quality_issues": ["DEMO004", ...]
  }
}
```

## Scoring

- **High-Risk**: Score ≥4, BP+Age ≥4, valid data
- **Fever**: Temp ≥99.6°F
- **Data Quality**: Invalid/missing data
