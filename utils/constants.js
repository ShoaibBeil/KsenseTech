const BLOOD_PRESSURE_RISK = {
  NORMAL: 1,
  ELEVATED: 2,
  STAGE_1: 3,
  STAGE_2: 4,
  INVALID: 0,
};

const TEMPERATURE_RISK = {
  NORMAL: 0,
  LOW_FEVER: 1,
  HIGH_FEVER: 2,
  INVALID: 0,
};

const AGE_RISK = {
  UNDER_40: 1,
  BETWEEN_40_65: 1,
  OVER_65: 2,
  INVALID: 0,
};

const THRESHOLDS = {
  BP: {
    // Normal: Systolic < 120 AND Diastolic < 80
    NORMAL_MAX_SYSTOLIC: 120,
    NORMAL_MAX_DIASTOLIC: 80,

    // Elevated: Systolic 120-129 AND Diastolic < 80
    ELEVATED_MIN_SYSTOLIC: 120,
    ELEVATED_MAX_SYSTOLIC: 130,

    // Stage 1: Systolic 130-139 OR Diastolic 80-89
    STAGE_1_MIN_SYSTOLIC: 130,
    STAGE_1_MAX_SYSTOLIC: 140,
    STAGE_1_MIN_DIASTOLIC: 80,
    STAGE_1_MAX_DIASTOLIC: 90,

    // Stage 2: Systolic ≥ 140 OR Diastolic ≥ 90
    STAGE_2_MIN_SYSTOLIC: 140,
    STAGE_2_MIN_DIASTOLIC: 90,
  },
  TEMP: {
    NORMAL_MAX: 99.5,
    LOW_FEVER_MIN: 99.6,
    LOW_FEVER_MAX: 101.0,
    HIGH_FEVER_MIN: 101.0,
  },
  AGE: {
    ADULT: 40,
    SENIOR: 65,
  },
  RISK: {
    HIGH_RISK_THRESHOLD: 4,
  },
};

module.exports = {
  BLOOD_PRESSURE_RISK,
  TEMPERATURE_RISK,
  AGE_RISK,
  THRESHOLDS,
};
