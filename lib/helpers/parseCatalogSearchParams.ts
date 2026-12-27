import {
  CATALOG_PARAM_NAMES,
  type ICatalogFilters,
  DEFAULT_CATALOG_SORT,
  isCatalogSort,
} from '@/lib/constants/catalog';
import { parseProductListParams } from '@/lib/helpers/parseProductListParams';
import { parseUuidParam } from '@/lib/helpers/parseUuidParam';

export interface IParsedCatalogSearchParams {
  filters: ICatalogFilters;
  page: number;
}

export function parseCatalogSearchParams(
  rawSearchParams: Record<string, string | string[] | undefined>
): IParsedCatalogSearchParams {
  const { q, page } = parseProductListParams(rawSearchParams);
  const categoryId = parseUuidParam(
    rawSearchParams[CATALOG_PARAM_NAMES.category]
  );
  const brandId = parseUuidParam(rawSearchParams[CATALOG_PARAM_NAMES.brand]);
  // TODO const locationId = parseUuidParam(
  //   rawSearchParams[CATALOG_PARAM_NAMES.location]
  // );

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
