import {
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
    params.set('q', cleanQ);
  }

  if (filters.sort !== DEFAULT_CATALOG_SORT) {
    params.set('sort', filters.sort);
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  const query = params.toString();
  return query ? `/?${query}` : '/';
}
