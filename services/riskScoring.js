const { validatePatient } = require("../utils/dataValidation");
const {
  BLOOD_PRESSURE_RISK,
  TEMPERATURE_RISK,
  AGE_RISK,
  THRESHOLDS,
} = require("../utils/constants");

function calculateBloodPressureRisk(bp) {
  if (!bp.isValid) return BLOOD_PRESSURE_RISK.INVALID;

  const { systolic, diastolic } = bp;

  if (
    systolic >= THRESHOLDS.BP.STAGE_2_MIN_SYSTOLIC ||
    diastolic >= THRESHOLDS.BP.STAGE_2_MIN_DIASTOLIC
  ) {
    return BLOOD_PRESSURE_RISK.STAGE_2;
  }

  if (
    (systolic >= THRESHOLDS.BP.STAGE_1_MIN_SYSTOLIC &&
      systolic < THRESHOLDS.BP.STAGE_1_MAX_SYSTOLIC) ||
    (diastolic >= THRESHOLDS.BP.STAGE_1_MIN_DIASTOLIC &&
      diastolic < THRESHOLDS.BP.STAGE_1_MAX_DIASTOLIC)
  ) {
    return BLOOD_PRESSURE_RISK.STAGE_1;
  }

  if (
    systolic >= THRESHOLDS.BP.ELEVATED_MIN_SYSTOLIC &&
    systolic < THRESHOLDS.BP.ELEVATED_MAX_SYSTOLIC &&
    diastolic < THRESHOLDS.BP.NORMAL_MAX_DIASTOLIC
  ) {
    return BLOOD_PRESSURE_RISK.ELEVATED;
  }

  if (
    systolic < THRESHOLDS.BP.NORMAL_MAX_SYSTOLIC &&
    diastolic < THRESHOLDS.BP.NORMAL_MAX_DIASTOLIC
  ) {
    return BLOOD_PRESSURE_RISK.NORMAL;
  }

  return BLOOD_PRESSURE_RISK.INVALID;
}

function calculateTemperatureRisk(temp) {
  if (!temp.isValid) return TEMPERATURE_RISK.INVALID;

  const { temperature } = temp;

  if (temperature >= THRESHOLDS.TEMP.HIGH_FEVER_MIN) {
    return TEMPERATURE_RISK.HIGH_FEVER;
  }

  if (temperature >= THRESHOLDS.TEMP.LOW_FEVER_MIN) {
    return TEMPERATURE_RISK.LOW_FEVER;
  }

  return TEMPERATURE_RISK.NORMAL;
}

function calculateAgeRisk(ageData) {
  if (!ageData.isValid) return AGE_RISK.INVALID;

  const { age } = ageData;

  if (age > THRESHOLDS.AGE.SENIOR) {
    return AGE_RISK.OVER_65;
  }

  if (age >= THRESHOLDS.AGE.ADULT) {
    return AGE_RISK.BETWEEN_40_65;
  }

  return AGE_RISK.UNDER_40;
}

function calculateRiskScore(validationResult) {
  const bpRisk = calculateBloodPressureRisk(validationResult.bloodPressure);
  const tempRisk = calculateTemperatureRisk(validationResult.temperature);
  const ageRisk = calculateAgeRisk(validationResult.age);

  return {
    patientId: validationResult.patientId,
    bloodPressureRisk: bpRisk,
    temperatureRisk: tempRisk,
    ageRisk: ageRisk,
    totalRisk: bpRisk + tempRisk + ageRisk,
    hasDataQualityIssues: validationResult.hasDataQualityIssues,
    temperature: validationResult.temperature.temperature,
    temperatureValid: validationResult.temperature.isValid,
  };
}

function analyzePatients(patients) {
  const highRiskPatients = [];
  const feverPatients = [];
  const dataQualityIssues = [];

  patients.forEach((patient) => {
    const validationResult = validatePatient(patient);
    const riskScore = calculateRiskScore(validationResult);

    if (riskScore.totalRisk >= THRESHOLDS.RISK.HIGH_RISK_THRESHOLD) {
      highRiskPatients.push(riskScore.patientId);
    }

    if (
      riskScore.temperatureValid &&
      riskScore.temperature >= THRESHOLDS.TEMP.LOW_FEVER_MIN
    ) {
      feverPatients.push(riskScore.patientId);
    }

    if (riskScore.hasDataQualityIssues) {
      dataQualityIssues.push(riskScore.patientId);
    }
  });

  return {
    high_risk_patients: highRiskPatients,
    fever_patients: feverPatients,
    data_quality_issues: dataQualityIssues,
  };
}

module.exports = {
  calculateBloodPressureRisk,
  calculateTemperatureRisk,
  calculateAgeRisk,
  calculateRiskScore,
  analyzePatients,
};
