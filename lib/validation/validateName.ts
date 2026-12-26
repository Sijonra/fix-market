import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';
import type { TErrorCode } from '@/lib/errors';
import { LOCATION_NAME_MAX_LENGTH } from '@/lib/constants/locations';

interface IValidatedNameData {
  name: string;
}

type ValidationResult =
  { ok: true; data: IValidatedNameData } | { ok: false; error: TErrorCode };

function validateName(
  formData: FormData,
  maxLength: number,
  lengthError: 'invalid_brand_name_length' | 'invalid_location_name_length'
): ValidationResult {
  const rawName = formData.get('name');

  if (typeof rawName !== 'string') {
    return { ok: false, error: 'invalid_form' };
  }

  const name = rawName.trim();
  if (name.length < 1 || name.length > maxLength) {
    return { ok: false, error: lengthError };
  }

  return { ok: true, data: { name } };
}

export function validateBrandData(formData: FormData): ValidationResult {
  return validateName(
    formData,
    BRAND_NAME_MAX_LENGTH,
    'invalid_brand_name_length'
  );
}

export function validateLocationData(formData: FormData): ValidationResult {
  return validateName(
    formData,
    LOCATION_NAME_MAX_LENGTH,
    'invalid_location_name_length'
  );
}
