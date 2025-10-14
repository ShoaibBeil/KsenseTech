function parseBloodPressure(bp) {
  if (!bp || typeof bp !== "string") {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const bpString = bp.trim();
  const invalidPatterns = ["INVALID", "N/A", "NA", "UNKNOWN", "ERROR", "--"];

  if (
    invalidPatterns.some((pattern) => bpString.toUpperCase().includes(pattern))
  ) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const parts = bpString.split("/");

  if (parts.length !== 2) {
    return { systolic: null, diastolic: null, isValid: false };
  }

  const systolic = parseFloat(parts[0].trim());
  const diastolic = parseFloat(parts[1].trim());

  const systolicValid = !isNaN(systolic) && systolic > 0 && systolic < 300;
  const diastolicValid = !isNaN(diastolic) && diastolic > 0 && diastolic < 200;

  if (systolicValid && diastolicValid) {
    return { systolic, diastolic, isValid: true };
  }

  return { systolic: null, diastolic: null, isValid: false };
}

function parseTemperature(temp) {
  if (temp === null || temp === undefined) {
    return { temperature: null, isValid: false };
  }

  if (typeof temp === "number") {
    if (!isNaN(temp) && temp > 90 && temp < 110) {
      return { temperature: temp, isValid: true };
    }
    return { temperature: null, isValid: false };
  }

  if (typeof temp === "string") {
    const tempString = temp.trim().toUpperCase();
    const invalidPatterns = [
      "INVALID",
      "N/A",
      "NA",
      "UNKNOWN",
      "ERROR",
      "TEMP_ERROR",
      "--",
    ];

    if (invalidPatterns.some((pattern) => tempString.includes(pattern))) {
      return { temperature: null, isValid: false };
    }

    const parsedTemp = parseFloat(temp);
    if (!isNaN(parsedTemp) && parsedTemp > 90 && parsedTemp < 110) {
      return { temperature: parsedTemp, isValid: true };
    }
  }

  return { temperature: null, isValid: false };
}

function parseAge(age) {
  if (age === null || age === undefined) {
    return { age: null, isValid: false };
  }

  if (typeof age === "number") {
    if (!isNaN(age) && age >= 0 && age <= 150) {
      return { age: Math.floor(age), isValid: true };
    }
    return { age: null, isValid: false };
  }

  if (typeof age === "string") {
    const ageString = age.trim().toUpperCase();
    const invalidPatterns = ["INVALID", "N/A", "NA", "UNKNOWN", "ERROR", "--"];

    if (invalidPatterns.some((pattern) => ageString.includes(pattern))) {
      return { age: null, isValid: false };
    }

    const wordNumbers = [
      "ZERO",
      "ONE",
      "TWO",
      "THREE",
      "FOUR",
      "FIVE",
      "SIX",
      "SEVEN",
      "EIGHT",
      "NINE",
      "TEN",
      "ELEVEN",
      "TWELVE",
      "THIRTEEN",
      "FOURTEEN",
      "FIFTEEN",
      "SIXTEEN",
      "SEVENTEEN",
      "EIGHTEEN",
      "NINETEEN",
      "TWENTY",
      "THIRTY",
      "FORTY",
      "FIFTY",
      "SIXTY",
      "SEVENTY",
      "EIGHTY",
      "NINETY",
      "HUNDRED",
    ];

    if (wordNumbers.some((word) => ageString.includes(word))) {
      return { age: null, isValid: false };
    }

    const parsedAge = parseInt(age, 10);
    if (!isNaN(parsedAge) && parsedAge >= 0 && parsedAge <= 150) {
      return { age: parsedAge, isValid: true };
    }
  }

  return { age: null, isValid: false };
}

function validatePatient(patient) {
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

module.exports = {
  parseBloodPressure,
  parseTemperature,
  parseAge,
  validatePatient,
};
