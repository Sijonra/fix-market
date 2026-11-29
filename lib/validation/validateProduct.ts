import type { TErrorCode } from '@/lib/errors';
import {
  NO_BRAND_VALUE,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_MAX_PRICE,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SKU_MAX_LENGTH,
} from '@/lib/constants/products';
import { PRODUCT_UNIT_LABELS, ProductUnit } from '@/lib/constants/productUnits';
import { PRODUCT_PRICE_REGEX, UUID_REGEX } from '@/lib/helpers/regex';

export interface IValidateProductData {
  name: string;
  description: string | null;
  sku: string | null;
  categoryId: string;
  brandId: string | null;
  unit: ProductUnit;
  price: number;
  isActive: boolean;
}

type ValidationResult =
  { ok: true; data: IValidateProductData } | { ok: false; error: TErrorCode };

const ALLOWED_UNITS = new Set<string>(Object.keys(PRODUCT_UNIT_LABELS));

const validateOptionalValue = (
  raw: FormDataEntryValue | null,
  maxLength: number,
  error: TErrorCode
): { ok: true; value: string | null } | { ok: false; error: TErrorCode } => {
  if (typeof raw !== 'string') {
    return { ok: true, value: null };
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: true, value: null };
  }
  if (trimmed.length > maxLength) {
    return { ok: false, error: error };
  }
  return { ok: true, value: trimmed };
};

const validateProductPrice = (
  raw: FormDataEntryValue | null
): { ok: true; value: number } | { ok: false; error: TErrorCode } => {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'price_required' };
  }

  const normalized = raw.trim().replace(',', '.');
  if (normalized.length === 0) {
    return { ok: false, error: 'price_required' };
  }

  if (!PRODUCT_PRICE_REGEX.test(normalized)) {
    return { ok: false, error: 'invalid_price_format' };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > PRODUCT_MAX_PRICE) {
    return { ok: false, error: 'invalid_price_range' };
  }

  return { ok: true, value: parsed };
};

export function validateProductData(formData: FormData): ValidationResult {
  // NAME
  const rawName = formData.get('name');
  if (typeof rawName !== 'string') {
    return { ok: false, error: 'invalid_form' };
  }
  const name = rawName.trim();
  if (name.length < 1 || name.length > PRODUCT_NAME_MAX_LENGTH) {
    return { ok: false, error: 'invalid_product_name_length' };
  }

  // DESCRIPTION
  const rawDescription = formData.get('description');
  const descriptionResult = validateOptionalValue(
    rawDescription,
    PRODUCT_DESCRIPTION_MAX_LENGTH,
    'invalid_product_description_length'
  );
  if (!descriptionResult.ok) {
    return descriptionResult;
  }

  // SKU
  const rawSKU = formData.get('sku');
  const skuResult = validateOptionalValue(
    rawSKU,
    PRODUCT_SKU_MAX_LENGTH,
    'invalid_product_sku_length'
  );
  if (!skuResult.ok) {
    return skuResult;
  }

  // CATEGORY
  const rawCategoryId = formData.get('categoryId');
  const categoryId =
    typeof rawCategoryId === 'string' ? rawCategoryId.trim() : '';
  if (!UUID_REGEX.test(categoryId)) {
    return { ok: false, error: 'invalid_product_category' };
  }

  // BRANDS
  const rawBrandId = formData.get('brandId');
  const trimmedBrandId =
    typeof rawBrandId === 'string' ? rawBrandId.trim() : '';
  let brandId: string | null = null;
  if (trimmedBrandId !== '' && trimmedBrandId !== NO_BRAND_VALUE) {
    if (!UUID_REGEX.test(trimmedBrandId)) {
      return { ok: false, error: 'invalid_product_brand' };
    }
    brandId = trimmedBrandId;
  }

  // UNITS
  const rawUnit = formData.get('unit');
  const unit = typeof rawUnit === 'string' ? rawUnit.trim() : '';
  if (!ALLOWED_UNITS.has(unit)) {
    return { ok: false, error: 'invalid_unit' };
  }

  // PRICE
  const priceResult = validateProductPrice(formData.get('price'));
  if (!priceResult.ok) {
    return priceResult;
  }

  // ISACTIVE
  const rawIsActive = formData.get('is_active');
  const isActive = rawIsActive === 'on' || rawIsActive === 'true';

  return {
    ok: true,
    data: {
      name,
      description: descriptionResult.value,
      sku: skuResult.value,
      categoryId: categoryId,
      brandId: brandId,
      unit: unit as ProductUnit,
      price: priceResult.value,
      isActive: isActive,
    },
  };
}
