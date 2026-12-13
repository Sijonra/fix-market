export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const PRODUCT_PRICE_REGEX = /^(?:\d{1,7}|\d{1,7}\.\d{1,2})$/;

export function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_*]/g, '\\$&');
}
