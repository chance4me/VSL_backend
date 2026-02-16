export const validateQuizData = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Name is required');
  }

  if (!data.dateOfBirth) {
    errors.push('Date of birth is required');
  }

  if (!data.timeOfBirth) {
    errors.push('Time of birth is required');
  }

  if (!data.birthLocation || !data.birthLocation.lat || !data.birthLocation.lng) {
    errors.push('Birth location with coordinates is required');
  }

  if (!data.gender || !['male', 'female'].includes(data.gender)) {
    errors.push('Valid gender (male or female) is required');
  }

  if (!data.concern || !['work', 'finance', 'love', 'general'].includes(data.concern)) {
    errors.push('Valid concern is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateBirthData = (data) => {
  const errors = [];

  if (!data.day || data.day < 1 || data.day > 31) {
    errors.push('Valid day is required');
  }

  if (!data.month || data.month < 1 || data.month > 12) {
    errors.push('Valid month is required');
  }

  if (!data.year || data.year < 1900 || data.year > new Date().getFullYear()) {
    errors.push('Valid year is required');
  }

  if (data.hour === undefined || data.hour < 0 || data.hour > 23) {
    errors.push('Valid hour is required');
  }

  if (data.min === undefined || data.min < 0 || data.min > 59) {
    errors.push('Valid minute is required');
  }

  if (!data.lat || data.lat < -90 || data.lat > 90) {
    errors.push('Valid latitude is required');
  }

  if (!data.lon || data.lon < -180 || data.lon > 180) {
    errors.push('Valid longitude is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
