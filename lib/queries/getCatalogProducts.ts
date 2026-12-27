import {
  type ICatalogFilters,
  CATALOG_MAX_PAGE,
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_MAX_LENGTH,
  CATALOG_SEARCH_MAX_WORDS,
  CATALOG_SORT_ORDERS,
  DEFAULT_CATALOG_FILTERS,
  DEFAULT_CATALOG_SORT,
  isCatalogSort,
} from '@/lib/constants/catalog';
import type { ProductUnit } from '@/lib/constants/productUnits';
import { buildCategoryPath } from '@/lib/helpers/buildCategoryPath';
import { collectCategoryAndDescendantIds } from '@/lib/helpers/collectCategoryAndDescendantIds';
import { escapeIlikePattern } from '@/lib/helpers/escapeIlikePattern';
import { createClient } from '@/lib/supabase/server';
import type { PostgrestError } from '@supabase/supabase-js';

export interface ICatalogProductLocation {
  id: string;
  name: string;
}

export interface ICatalogProductItem {
  id: string;
  name: string;
  unit: ProductUnit;
  price: number;
  sku: string | null;
  brandName: string | null;
  categoryPath: string | null;
  locations: ICatalogProductLocation[];
}

export interface IGetCatalogProductsParams {
  filters?: ICatalogFilters;
  page?: number;
}

export interface IGetCatalogProductsResult {
  data: ICatalogProductItem[] | null;
  count: number | null;
  page: number;
  error: PostgrestError | null;
}

function normalizePage(rawPage: number | undefined): number {
  if (
    typeof rawPage !== 'number' ||
    !Number.isInteger(rawPage) ||
    rawPage < 1
  ) {
    return 1;
  }

  return Math.min(rawPage, CATALOG_MAX_PAGE);
}

function extractSearchWords(rawQ: string): string[] {
  const cleanQ = rawQ.trim().slice(0, CATALOG_SEARCH_MAX_LENGTH);
  if (!cleanQ) {
    return [];
  }

  return cleanQ.split(/\s+/).filter(Boolean).slice(0, CATALOG_SEARCH_MAX_WORDS);
}

export async function getCatalogProducts(
  params: IGetCatalogProductsParams = {}
): Promise<IGetCatalogProductsResult> {
  const supabase = await createClient();
  const filters = params.filters ?? DEFAULT_CATALOG_FILTERS;
  const words = extractSearchWords(filters.q);
  const sort = isCatalogSort(filters.sort)
    ? filters.sort
    : DEFAULT_CATALOG_SORT;

  const initialPage = normalizePage(params.page);
  let actualPage = initialPage;

  const categoriesResult = await supabase
    .from('categories')
    .select('id, name, parent_id');

  if (categoriesResult.error) {
    console.error(
      'Ошибка загрузки категорий для каталога:',
      categoriesResult.error
    );
    return {
      data: null,
      count: null,
      page: actualPage,
      error: categoriesResult.error,
    };
  }

  const categoryNodes = categoriesResult.data ?? [];
  const categoryById = new Map(categoryNodes.map((node) => [node.id, node]));
  const categoryFilterIds = collectCategoryAndDescendantIds(
    filters.categoryId,
    categoryNodes
  );

  if (filters.categoryId && categoryFilterIds.length === 0) {
    return {
      data: [],
      count: 0,
      page: initialPage,
      error: null,
    };
  }

  const buildProductsQuery = (targetPage: number) => {
    const from = (targetPage - 1) * CATALOG_PAGE_SIZE;
    const to = from + CATALOG_PAGE_SIZE - 1;

    let query = supabase
      .from('products')
      .select(
        `
        id,
        name,
        unit,
        price,
        sku,
        category_id,
        brand:brands (
          name
        ),
        product_locations (
          location:locations (
            id,
            name
          )
        )
      `,
        { count: 'exact' }
      )
      .eq('is_active', true);

    if (filters.brandId) {
      query = query.eq('brand_id', filters.brandId);
    }

    if (categoryFilterIds.length > 0) {
      query = query.in('category_id', categoryFilterIds);
    }

    for (const word of words) {
      const escaped = escapeIlikePattern(word);
      query = query.ilike('name', `%${escaped}%`);
    }

    for (const rule of CATALOG_SORT_ORDERS[sort]) {
      query = query.order(rule.column, { ascending: rule.ascending });
    }

    return query.range(from, to);
  };

  let productsResult = await buildProductsQuery(initialPage);

  if (productsResult.error?.code === 'PGRST103' && initialPage > 1) {
    actualPage = 1;
    productsResult = await buildProductsQuery(1);
  }

  if (productsResult.error) {
    console.error('Ошибка загрузки товаров каталога:', productsResult.error);
    return {
      data: null,
      count: null,
      page: actualPage,
      error: productsResult.error,
    };
  }

  const rows = productsResult.data ?? [];

  const items: ICatalogProductItem[] = rows.map((row) => {
    const categoryNode = row.category_id
      ? categoryById.get(row.category_id)
      : undefined;

    const locations: ICatalogProductLocation[] = row.product_locations
      .map((link) => link.location)
      .filter((loc): loc is ICatalogProductLocation => Boolean(loc?.id))
      .sort(
        (a, b) => a.name.localeCompare(b.name, 'ru') || a.id.localeCompare(b.id)
      );

    return {
      id: row.id,
      name: row.name,
      unit: row.unit,
      price: row.price,
      sku: row.sku,
      brandName: row.brand?.name ?? null,
      categoryPath: categoryNode
        ? buildCategoryPath(categoryNode, categoryById)
        : null,
      locations,
    };
  });

  return {
    data: items,
    count: productsResult.count ?? items.length,
    page: actualPage,
    error: null,
  };
}
