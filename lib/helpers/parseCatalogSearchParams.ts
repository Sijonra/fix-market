import {
  type ICatalogFilters,
  CATALOG_SEARCH_MAX_LENGTH,
  DEFAULT_CATALOG_SORT,
  isCatalogSort,
  MAX_PAGE_DIGITS,
} from '@/lib/constants/catalog';
import { DIGITS_ONLY_REGEX } from './regex';

export interface ParsedCatalogSearchParams {
  filters: ICatalogFilters;
  page: number;
}

export function parseCatalogSearchParams(
  rawSearchParams: Record<string, string | string[] | undefined>
): ParsedCatalogSearchParams {
  const rawQ = rawSearchParams.q;
  const q =
    typeof rawQ === 'string'
      ? rawQ.trim().slice(0, CATALOG_SEARCH_MAX_LENGTH)
      : '';

  const rawPage = rawSearchParams.page;
  let page = 1;

  if (
    typeof rawPage === 'string' &&
    rawPage.length > 0 &&
    rawPage.length <= MAX_PAGE_DIGITS &&
    DIGITS_ONLY_REGEX.test(rawPage)
  ) {
    const parsed = Number(rawPage);
    if (Number.isSafeInteger(parsed) && parsed >= 1) {
      page = parsed;
    }
  }

  const rawSort = rawSearchParams.sort;
  const sort = isCatalogSort(rawSort) ? rawSort : DEFAULT_CATALOG_SORT;

  const filters: ICatalogFilters = {
    q,
    categoryId: null,
    brandId: null,
    locationId: null,
    sort,
  };

  return { filters, page };
}
