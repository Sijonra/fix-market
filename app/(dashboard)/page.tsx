import Link from 'next/link';
import CatalogPagination from '@/app/(dashboard)/CatalogPagination';
import CatalogProductCard from '@/app/(dashboard)/CatalogProductCard';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PAGE_SIZE,
  CATALOG_PARAM_NAMES,
  CATALOG_SEARCH_MAX_LENGTH,
  CATALOG_SORT_LABELS,
  CATALOG_SORT_VALUES,
  DEFAULT_CATALOG_FILTERS,
  DEFAULT_CATALOG_SORT,
} from '@/lib/constants/catalog';
import { buildCatalogHref } from '@/lib/helpers/buildCatalogHref';
import { parseCatalogSearchParams } from '@/lib/helpers/parseCatalogSearchParams';
import { getBrandOptions } from '@/lib/queries/getBrandOptions';
import { getCatalogProducts } from '@/lib/queries/getCatalogProducts';
import { getProductCategoryOptions } from '@/lib/queries/getProductCategoryOptions';

interface ICatalogDashboardPage {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CatalogDashboardPage({
  searchParams,
}: ICatalogDashboardPage) {
  const resolvedSearchParams = await searchParams;
  const { filters, page } = parseCatalogSearchParams(resolvedSearchParams);

  const [catalogResult, brandOptionsResult, categoryOptionsResult] =
    await Promise.all([
      getCatalogProducts({ filters, page }),
      getBrandOptions(),
      getProductCategoryOptions(),
    ]);

  const { data: products, count, page: currentPage, error } = catalogResult;

  if (error) {
    return (
      <ErrorFallback errorMessage="Ошибка при загрузке каталога товаров" />
    );
  }

  if (brandOptionsResult.error) {
    console.error('Ошибка загрузки брендов:', brandOptionsResult.error);
  }

  if (categoryOptionsResult.error) {
    console.error('Ошибка загрузки категорий:', categoryOptionsResult.error);
  }

  const brandOptions = brandOptionsResult.data ?? [];
  const categoryOptions = categoryOptionsResult.data ?? [];

  const items = products ?? [];
  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / CATALOG_PAGE_SIZE));

  const hasActiveFilters = Boolean(
    filters.q || filters.categoryId || filters.brandId
  );
  const resetHref = buildCatalogHref(DEFAULT_CATALOG_FILTERS, 1);

  return (
    <div className="w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
          Каталог товаров
        </h1>
        <span className="text-sm text-muted-foreground tabular-nums">
          Найдено: {totalCount}
        </span>
      </div>

      <form method="get" className="mb-4 flex flex-col gap-3">
        {filters.sort !== DEFAULT_CATALOG_SORT && (
          <input
            type="hidden"
            name={CATALOG_PARAM_NAMES.sort}
            value={filters.sort}
          />
        )}

        <div className="flex flex-col gap-1">
          <label
            htmlFor="catalog-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Поиск по названию
          </label>
          <Input
            id="catalog-search"
            name={CATALOG_PARAM_NAMES.q}
            type="search"
            defaultValue={filters.q}
            maxLength={CATALOG_SEARCH_MAX_LENGTH}
            placeholder="Например, смеситель haiba"
            className="h-11 text-base"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="catalog-brand"
              className="text-xs font-medium text-muted-foreground"
            >
              Бренд
            </label>
            <select
              id="catalog-brand"
              name={CATALOG_PARAM_NAMES.brand}
              defaultValue={filters.brandId ?? ''}
              className="min-h-11 rounded-md border bg-background px-3 text-base"
            >
              <option value="">Все</option>
              {brandOptions.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
            {brandOptionsResult.error && (
              <p className="text-xs text-destructive">
                Не удалось загрузить список брендов
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="catalog-category"
              className="text-xs font-medium text-muted-foreground"
            >
              Категория
            </label>
            <select
              id="catalog-category"
              name={CATALOG_PARAM_NAMES.category}
              defaultValue={filters.categoryId ?? ''}
              className="min-h-11 rounded-md border bg-background px-3 text-base"
            >
              <option value="">Все</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
            {categoryOptionsResult.error && (
              <p className="text-xs text-destructive">
                Не удалось загрузить список категорий
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" className="h-11 w-full px-6 sm:w-auto">
            Применить
          </Button>
        </div>
      </form>

      <div
        role="group"
        aria-label="Сортировка каталога"
        className="mb-6 flex flex-wrap gap-2"
      >
        {CATALOG_SORT_VALUES.map((option) => {
          const isActive = filters.sort === option;
          const href = buildCatalogHref({ ...filters, sort: option }, 1);

          return (
            <Button
              key={option}
              variant={isActive ? 'default' : 'outline'}
              className="min-h-11 px-3.5 text-sm sm:min-h-9"
              render={
                <Link
                  href={href}
                  aria-current={isActive ? 'true' : undefined}
                />
              }
              nativeButton={false}
            >
              {CATALOG_SORT_LABELS[option]}
            </Button>
          );
        })}
      </div>

      {items.length > 0 ? (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((product) => (
              <CatalogProductCard key={product.id} product={product} />
            ))}
          </ul>

          <CatalogPagination
            currentPage={currentPage}
            totalPages={totalPages}
            filters={filters}
          />
        </>
      ) : (
        <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
          <p>
            {hasActiveFilters
              ? 'По выбранным условиям ничего не найдено'
              : 'Активных товаров пока нет'}
          </p>
          {hasActiveFilters && (
            <div className="mt-4">
              <Button
                variant="outline"
                render={<Link href={resetHref} />}
                nativeButton={false}
              >
                Сбросить фильтры
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
