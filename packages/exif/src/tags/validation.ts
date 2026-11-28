import { Constants } from '../constants.js';

export const validate = <T>(value: T): NonNullable<T> | null => {
  if (Array.isArray(value)) {
    value = value[0];
  }

  if (typeof value === 'string') {
    return null;
  }

  if (
    typeof value === 'number' &&
    (Number.isNaN(value) ||
      !Number.isFinite(value) ||
      value < Constants.Postgres.IntMin ||
      value > Constants.Postgres.IntMax)
  ) {
    return null;
  }

  return value ?? null;
};

export const validateRange = (value: number | undefined, min: number, max: number): NonNullable<number> | null => {
  const val = validate(value);

  if (val === null || val < min || val > max) {
    return null;
  }

  return Math.round(val);
};
