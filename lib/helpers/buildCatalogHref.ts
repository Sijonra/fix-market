import {
  CATALOG_PARAM_NAMES,
  type ICatalogFilters,
  DEFAULT_CATALOG_FILTERS,
  DEFAULT_CATALOG_SORT,
} from '@/lib/constants/catalog';

export function buildCatalogHref(
  filters: ICatalogFilters = DEFAULT_CATALOG_FILTERS,
  page = 1
): string {
  const params = new URLSearchParams();
  const cleanQ = filters.q.trim();

  if (cleanQ) {
    params.set(CATALOG_PARAM_NAMES.q, cleanQ);
  }

  if (filters.categoryId) {
    params.set(CATALOG_PARAM_NAMES.category, filters.categoryId);
  }

  if (filters.brandId) {
    params.set(CATALOG_PARAM_NAMES.brand, filters.brandId);
  }

  // if (filters.locationId) {
  //   params.set(CATALOG_PARAM_NAMES.location, filters.locationId);
  // }

  if (filters.sort !== DEFAULT_CATALOG_SORT) {
    params.set(CATALOG_PARAM_NAMES.sort, filters.sort);
  }

  if (page > 1) {
    params.set(CATALOG_PARAM_NAMES.page, String(page));
  }

  const query = params.toString();
  return query ? `/?${query}` : '/';
}
