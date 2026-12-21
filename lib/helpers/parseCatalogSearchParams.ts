import {
  CATALOG_PARAM_NAMES,
  CATALOG_SEARCH_MAX_LENGTH,
  type ICatalogFilters,
  DEFAULT_CATALOG_SORT,
  isCatalogSort,
} from '@/lib/constants/catalog';
import { parseUuidParam } from '@/lib/helpers/parseUuidParam';

export interface IParsedCatalogSearchParams {
  filters: ICatalogFilters;
  page: number;
}

const DIGITS_ONLY_REGEX = /^\d+$/;
const MAX_PAGE_DIGITS = 6;

export function parseCatalogSearchParams(
  rawSearchParams: Record<string, string | string[] | undefined>
): IParsedCatalogSearchParams {
  const rawQ = rawSearchParams[CATALOG_PARAM_NAMES.q];
  const q =
    typeof rawQ === 'string'
      ? rawQ.trim().slice(0, CATALOG_SEARCH_MAX_LENGTH)
      : '';

  const categoryId = parseUuidParam(
    rawSearchParams[CATALOG_PARAM_NAMES.category]
  );
  const brandId = parseUuidParam(rawSearchParams[CATALOG_PARAM_NAMES.brand]);
  // TODO const locationId = parseUuidParam(
  //   rawSearchParams[CATALOG_PARAM_NAMES.location]
  // );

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
      page = parsed;
    }
  }

  const rawSort = rawSearchParams[CATALOG_PARAM_NAMES.sort];
  const sort = isCatalogSort(rawSort) ? rawSort : DEFAULT_CATALOG_SORT;

  const filters: ICatalogFilters = {
    q,
    categoryId,
    brandId,
    // TODO locationId,
    sort,
  };

  return { filters, page };
}
