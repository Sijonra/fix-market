import Link from 'next/link';
import CatalogProductCard from '@/app/(dashboard)/CatalogProductCard';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_MAX_LENGTH,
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
  const { q, page } = parseCatalogSearchParams(resolvedSearchParams);

  const {
    data: products,
    count,
    page: currentPage,
    error,
  } = await getCatalogProducts({
    q,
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
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const prevHref = buildCatalogHref({ q, page: currentPage - 1 });
  const nextHref = buildCatalogHref({ q, page: currentPage + 1 });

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
        className="mb-6 flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <label htmlFor="catalog-search" className="sr-only">
          Поиск товаров по названию
        </label>
        <Input
          id="catalog-search"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={CATALOG_SEARCH_MAX_LENGTH}
          placeholder="Например, смеситель haiba"
          className="h-11 flex-1 text-base"
        />
        <Button type="submit" className="h-11 px-6">
          Найти
        </Button>
      </form>

      {items.length > 0 ? (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((product) => (
              <CatalogProductCard key={product.id} product={product} />
            ))}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Навигация по страницам каталога"
              className="mt-6 flex items-center justify-between gap-3"
            >
              {hasPrev ? (
                <Button
                  variant="outline"
                  render={<Link href={prevHref} />}
                  nativeButton={false}
                >
                  Назад
                </Button>
              ) : (
                <Button variant="outline" disabled aria-disabled="true">
                  Назад
                </Button>
              )}

              <span className="text-sm text-muted-foreground tabular-nums">
                Страница {currentPage} из {totalPages}
              </span>

              {hasNext ? (
                <Button
                  variant="outline"
                  render={<Link href={nextHref} />}
                  nativeButton={false}
                >
                  Вперёд
                </Button>
              ) : (
                <Button variant="outline" disabled aria-disabled="true">
                  Вперёд
                </Button>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
          {q
            ? `По запросу «${q}» ничего не найдено`
            : 'Активных товаров пока нет'}
        </div>
      )}
    </div>
  );
}
