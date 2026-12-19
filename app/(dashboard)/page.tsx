import Link from 'next/link';
import CatalogPagination from '@/app/(dashboard)/CatalogPagination';
import CatalogProductCard from '@/app/(dashboard)/CatalogProductCard';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_MAX_LENGTH,
  CATALOG_SORT_LABELS,
  CATALOG_SORT_VALUES,
  DEFAULT_CATALOG_SORT,
} from '@/lib/constants/catalog';
import { buildCatalogHref } from '@/lib/helpers/buildCatalogHref';
import { parseCatalogSearchParams } from '@/lib/helpers/parseCatalogSearchParams';
import { getCatalogProducts } from '@/lib/queries/getCatalogProducts';

interface ICatalogDashboardPage {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CatalogDashboardPage({
  searchParams,
}: ICatalogDashboardPage) {
  const resolvedSearchParams = await searchParams;
  const { filters, page } = parseCatalogSearchParams(resolvedSearchParams);

  const {
    data: products,
    count,
    page: currentPage,
    error,
  } = await getCatalogProducts({
    filters,
    page,
  });

  if (error) {
    return (
      <ErrorFallback errorMessage="Ошибка при загрузке каталога товаров" />
    );
  }

  const items = products ?? [];
  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / CATALOG_PAGE_SIZE));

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

      <form
        method="get"
        className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        {filters.sort !== DEFAULT_CATALOG_SORT && (
          <input type="hidden" name="sort" value={filters.sort} />
        )}
        <label htmlFor="catalog-search" className="sr-only">
          Поиск товаров по названию
        </label>
        <Input
          id="catalog-search"
          name="q"
          type="search"
          defaultValue={filters.q}
          maxLength={CATALOG_SEARCH_MAX_LENGTH}
          placeholder="Например, смеситель haiba"
          className="h-11 flex-1 text-base"
        />
        <Button type="submit" className="h-11 px-6">
          Найти
        </Button>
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
              render={<Link href={href} aria-pressed={isActive} />}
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
          {filters.q
            ? `По запросу «${filters.q}» ничего не найдено`
            : 'Активных товаров пока нет'}
        </div>
      )}
    </div>
  );
}
