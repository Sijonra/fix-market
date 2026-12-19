import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  type ICatalogFilters,
  DEFAULT_CATALOG_FILTERS,
} from '@/lib/constants/catalog';
import { buildCatalogHref } from '@/lib/helpers/buildCatalogHref';

interface ICatalogPagination {
  currentPage: number;
  totalPages: number;
  filters?: ICatalogFilters;
}

export default function CatalogPagination({
  currentPage,
  totalPages,
  filters = DEFAULT_CATALOG_FILTERS,
}: ICatalogPagination) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const prevHref = buildCatalogHref(filters, currentPage - 1);
  const nextHref = buildCatalogHref(filters, currentPage + 1);

  return (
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
  );
}
