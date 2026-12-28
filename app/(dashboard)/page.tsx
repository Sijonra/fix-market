import Link from 'next/link';
import ProductPagination from '@/components/shared/ProductPagination';
import CatalogProductCard from '@/app/(dashboard)/CatalogProductCard';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import CatalogFilters from '@/app/(dashboard)/CatalogFilters';
import { PackageOpen, SearchX } from 'lucide-react';
import {
  CATALOG_PAGE_SIZE,
  DEFAULT_CATALOG_FILTERS,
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

  const EmptyIcon = hasActiveFilters ? SearchX : PackageOpen;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-display-sm-mobile lg:text-display-sm">
          Каталог товаров
        </h1>
        <span className="text-body-sm text-muted-foreground tabular-nums">
          Найдено: {totalCount}
        </span>
      </div>

      <CatalogFilters
        key={buildCatalogHref(filters)}
        filters={filters}
        brands={brandOptions}
        categories={categoryOptions}
        brandsFailed={Boolean(brandOptionsResult.error)}
        categoriesFailed={Boolean(categoryOptionsResult.error)}
      />

      {items.length > 0 ? (
        <>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4">
            {items.map((product) => (
              <CatalogProductCard key={product.id} product={product} />
            ))}
          </ul>
          <ProductPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            itemCount={items.length}
            baseHref={buildCatalogHref(filters)}
          />
        </>
      ) : (
        <section className="flex flex-col items-center gap-3 rounded-lg border bg-card px-4 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground">
            <EmptyIcon className="size-6" aria-hidden="true" />
          </span>
          <h2 className="text-headline-md">
            {hasActiveFilters
              ? 'Ничего не найдено'
              : 'Активных товаров пока нет'}
          </h2>
          {hasActiveFilters && (
            <>
              <p className="text-body-md text-muted-foreground">
                Проверьте название или артикул либо измените фильтры.
              </p>
              <Button
                variant="outline"
                className="h-11"
                render={<Link href={resetHref} />}
                nativeButton={false}
              >
                Сбросить фильтры
              </Button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
