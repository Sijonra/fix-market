export const CATALOG_PAGE_SIZE = 20;
export const CATALOG_SEARCH_MAX_LENGTH = 100;
export const CATALOG_SEARCH_MAX_WORDS = 8;
export const MAX_PAGE_DIGITS = 6;
export const CATALOG_MAX_PAGE = 10000;
export const CATALOG_SORT_VALUES = ['name', 'price_asc', 'price_desc'] as const;
export type CatalogSort = (typeof CATALOG_SORT_VALUES)[number];

export const DEFAULT_CATALOG_SORT: CatalogSort = 'name';

const CATALOG_SORT_SET = new Set<string>(CATALOG_SORT_VALUES);

export function isCatalogSort(value: unknown): value is CatalogSort {
  return typeof value === 'string' && CATALOG_SORT_SET.has(value);
}

export interface ICatalogFilters {
  q: string;
  categoryId: string | null;
  brandId: string | null;
  // TODO locationId: string | null;
  sort: CatalogSort;
}

export const DEFAULT_CATALOG_FILTERS: ICatalogFilters = {
  q: '',
  categoryId: null,
  brandId: null,
  // TODO locationId: null,
  sort: DEFAULT_CATALOG_SORT,
};

export const CATALOG_SORT_LABELS: Record<CatalogSort, string> = {
  name: 'По названию',
  price_asc: 'Цена по возрастанию',
  price_desc: 'Цена по убыванию',
};

export interface ICatalogOrderRule {
  column: 'name' | 'price' | 'id';
  ascending: boolean;
}

export const CATALOG_SORT_ORDERS: Record<
  CatalogSort,
  readonly ICatalogOrderRule[]
> = {
  name: [
    { column: 'name', ascending: true },
    { column: 'id', ascending: true },
  ],
  price_asc: [
    { column: 'price', ascending: true },
    { column: 'name', ascending: true },
    { column: 'id', ascending: true },
  ],
  price_desc: [
    { column: 'price', ascending: false },
    { column: 'name', ascending: true },
    { column: 'id', ascending: true },
  ],
};

export const CATALOG_PARAM_NAMES = {
  q: 'q',
  category: 'category',
  brand: 'brand',
  // TODO location: 'location',
  sort: 'sort',
  page: 'page',
} as const;
