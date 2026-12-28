import { describe, expect, it } from 'vitest';
import { DEFAULT_CATALOG_FILTERS } from '@/lib/constants/catalog';
import { buildCatalogHref } from '@/lib/helpers/buildCatalogHref';
import { buildProductSearchFilter } from '@/lib/helpers/buildProductSearchFilter';
import { parseCatalogSearchParams } from '@/lib/helpers/parseCatalogSearchParams';

const category = '00000000-0000-4000-8000-000000000001';
const brand = '00000000-0000-4000-8000-000000000002';

describe('Параметры каталога', () => {
  it('использует значения по умолчанию для повторяющихся параметров', () => {
    const result = parseCatalogSearchParams({
      q: ['бор', 'сверло'],
      category: [category, brand],
      brand: [brand, category],
      sort: ['price_asc', 'price_desc'],
      page: ['2', '3'],
    });
    expect(result).toEqual({ filters: DEFAULT_CATALOG_FILTERS, page: 1 });
  });

  it('опускает значения по умолчанию и первую страницу', () => {
    expect(buildCatalogHref()).toBe('/');
    expect(
      buildCatalogHref({ ...DEFAULT_CATALOG_FILTERS, q: '  A+B & 5%  ' })
    ).toBe('/?q=A%2BB+%26+5%25');
  });

  it('сохраняет фильтры и страницу при переходе по ссылке', () => {
    const expected = {
      filters: {
        q: 'Ключ 10',
        categoryId: category,
        brandId: brand,
        sort: 'price_desc' as const,
      },
      page: 3,
    };
    const href = buildCatalogHref(expected.filters, expected.page);
    const url = new URL(href, 'https://example.test');
    expect(
      parseCatalogSearchParams(Object.fromEntries(url.searchParams))
    ).toEqual(expected);
  });
});

describe('buildProductSearchFilter', () => {
  it('пропускает пустой запрос', () => {
    expect(buildProductSearchFilter('  ')).toBeNull();
  });

  it('ищет все слова в названии или всю строку в артикуле', () => {
    expect(buildProductSearchFilter('  ключ 10  ')).toBe(
      'and(name.ilike."%ключ%",name.ilike."%10%"),sku.ilike."%ключ 10%"'
    );
  });

  it('экранирует спецсимволы ILIKE и PostgREST в обоих полях', () => {
    const pattern = String.raw`"%A\\%\\_\\*\\\\\"%"`;
    expect(buildProductSearchFilter(String.raw`A%_*\"`)).toBe(
      `and(name.ilike.${pattern}),sku.ilike.${pattern}`
    );
  });
});
