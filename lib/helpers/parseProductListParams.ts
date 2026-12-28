import {
  CATALOG_PARAM_NAMES,
  CATALOG_MAX_PAGE,
  CATALOG_SEARCH_MAX_LENGTH,
  MAX_PAGE_DIGITS,
} from '@/lib/constants/catalog';
import { DIGITS_ONLY_REGEX } from '@/lib/helpers/regex';

export function parseProductListParams(
  rawSearchParams: Record<string, string | string[] | undefined>
) {
  const rawQ = rawSearchParams[CATALOG_PARAM_NAMES.q];
  const q =
    typeof rawQ === 'string'
      ? rawQ.trim().slice(0, CATALOG_SEARCH_MAX_LENGTH)
      : '';

  const rawPage = rawSearchParams[CATALOG_PARAM_NAMES.page];
  let page = 1;

  if (
    typeof rawPage === 'string' &&
    rawPage.length > 0 &&
    rawPage.length <= MAX_PAGE_DIGITS &&
    DIGITS_ONLY_REGEX.test(rawPage)
  ) {
    const parsed = Number(rawPage);
    if (Number.isSafeInteger(parsed) && parsed >= 1) {
      page = Math.min(parsed, CATALOG_MAX_PAGE);
    }
  }

  return { q, page };
}
