const express = require("express");
const { fetchAllPatients } = require("./services/apiClient");
const { analyzePatients } = require("./services/riskScoring");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "DemoMed Healthcare API - Patient Risk Scoring System",
    endpoints: {
      "GET /analyze-patients": "Analyze all patients and return risk scores",
    },
    version: "1.0.0",
  });
});

app.get("/analyze-patients", async (req, res) => {
  const startTime = Date.now();

  try {
    const patients = await fetchAllPatients();

    if (!patients || patients.length === 0) {
      return res.status(404).json({
        error: "No patients found",
        timestamp: new Date().toISOString(),
      });
    }

    const results = analyzePatients(patients);
    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    res.json({
      success: true,
      data: results,
      metadata: {
        total_patients_analyzed: patients.length,
        processing_time_seconds: parseFloat(processingTime),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to analyze patients",
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    error: "Internal server error",
    message: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("Available endpoints:");
  console.log(`  - GET  http://localhost:${PORT}/`);
  console.log(`  - GET  http://localhost:${PORT}/analyze-patients`);
});

module.exports = app;
