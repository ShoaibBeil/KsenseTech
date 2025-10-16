import type {
  Patient,
  ParsedBloodPressure,
  ParsedTemperature,
  ParsedAge,
  PatientValidationResult,
} from '../types/index.js';
import { INVALID_PATTERNS } from './constants.js';

export function parseBloodPressure(bp: string | null | undefined): ParsedBloodPressure {
  if (!bp || typeof bp !== 'string') {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const bpString = bp.trim();
  const upperBpString = bpString.toUpperCase();

  if (INVALID_PATTERNS.BLOOD_PRESSURE.some((pattern) => upperBpString.includes(pattern))) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const parts = bpString.split('/');

  if (parts.length !== 2) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const systolic = parseFloat(parts[0]?.trim() || '');
  const diastolic = parseFloat(parts[1]?.trim() || '');

  const systolicValid = !isNaN(systolic) && systolic > 0 && systolic < 300;
  const diastolicValid = !isNaN(diastolic) && diastolic > 0 && diastolic < 200;

  if (systolicValid && diastolicValid) {
    return { systolic, diastolic, isValid: true };
  }

  return { systolic: null, diastolic: null, isValid: false };
}

export function parseTemperature(temp: number | string | null | undefined): ParsedTemperature {
  if (temp === null || temp === undefined) {
    return { temperature: null, isValid: false };
  }

  if (typeof temp === 'number') {
    if (!isNaN(temp) && temp > 90 && temp < 110) {
      return { temperature: temp, isValid: true };
    }
    return { temperature: null, isValid: false };
  }

  if (typeof temp === 'string') {
    const tempString = temp.trim().toUpperCase();

    if (INVALID_PATTERNS.TEMPERATURE.some((pattern) => tempString.includes(pattern))) {
      return { temperature: null, isValid: false };
    }

    const parsedTemp = parseFloat(temp);
    if (!isNaN(parsedTemp) && parsedTemp > 90 && parsedTemp < 110) {
      return { temperature: parsedTemp, isValid: true };
    }
  }

  return { temperature: null, isValid: false };
}

export function parseAge(age: number | string | null | undefined): ParsedAge {
  if (age === null || age === undefined) {
    return { age: null, isValid: false };
  }

  if (typeof age === 'number') {
    if (!isNaN(age) && age >= 0 && age <= 150) {
      return { age: Math.floor(age), isValid: true };
    }
    return { age: null, isValid: false };
  }

  if (typeof age === 'string') {
    const ageString = age.trim().toUpperCase();

    if (INVALID_PATTERNS.AGE.some((pattern) => ageString.includes(pattern))) {
      return { age: null, isValid: false };
    }

    if (INVALID_PATTERNS.WORD_NUMBERS.some((word) => ageString.includes(word))) {
      return { age: null, isValid: false };
    }

    const parsedAge = parseInt(age, 10);
    if (!isNaN(parsedAge) && parsedAge >= 0 && parsedAge <= 150) {
      return { age: parsedAge, isValid: true };
    }
  }

  return { age: null, isValid: false };
}

export function validatePatient(patient: Patient): PatientValidationResult {
  const bp = parseBloodPressure(patient.blood_pressure);
  const temp = parseTemperature(patient.temperature);
  const age = parseAge(patient.age);

  return {
    patientId: patient.patient_id,
    bloodPressure: bp,
    temperature: temp,
    age: age,
    hasDataQualityIssues: !bp.isValid || !temp.isValid || !age.isValid,
  };
}
