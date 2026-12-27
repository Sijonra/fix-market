import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  type ICatalogFilters,
  CATALOG_PAGE_SIZE,
} from '@/lib/constants/catalog';
import { buildCatalogHref } from '@/lib/helpers/buildCatalogHref';

interface ICatalogPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemCount: number;
  filters: ICatalogFilters;
}

export default function CatalogPagination({
  currentPage,
  totalPages,
  totalCount,
  itemCount,
  filters,
}: ICatalogPagination) {
  const firstItem = (currentPage - 1) * CATALOG_PAGE_SIZE + 1;
  const lastItem = firstItem + itemCount - 1;
  const firstPage = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
  const pages = Array.from(
    { length: Math.min(totalPages, 3) },
    (_, index) => firstPage + index
  );

  return (
    <nav
      aria-label="Навигация по страницам каталога"
      className="mt-5 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="hidden text-body-sm text-muted-foreground tabular-nums md:block">
        Показано {firstItem}–{lastItem} из {totalCount}
      </span>
      {totalPages > 1 && (
        <div className="flex w-full items-center justify-between gap-1.5 md:w-auto">
          <PageButton
            page={currentPage - 1}
            filters={filters}
            disabled={currentPage === 1}
          >
            Назад
          </PageButton>
          <span className="text-body-sm text-muted-foreground tabular-nums md:hidden">
            Стр. {currentPage} из {totalPages}
          </span>
          <div className="hidden gap-1.5 md:flex">
            {pages.map((page) => (
              <PageButton
                key={page}
                page={page}
                filters={filters}
                current={page === currentPage}
              >
                {page}
              </PageButton>
            ))}
          </div>
          <PageButton
            page={currentPage + 1}
            filters={filters}
            disabled={currentPage === totalPages}
          >
            Вперёд
          </PageButton>
        </div>
      )}
    </nav>
  );
}

interface IPageButton {
  page: number;
  filters: ICatalogFilters;
  disabled?: boolean;
  current?: boolean;
  children: React.ReactNode;
}

function PageButton({
  page,
  filters,
  disabled,
  current,
  children,
}: IPageButton) {
  const className = 'h-11 min-w-11 px-3 text-label-lg tabular-nums';

  if (disabled) {
    return (
      <Button variant="outline" className={className} disabled>
        {children}
      </Button>
    );
  }

  return (
    <Button
      variant={current ? 'default' : 'outline'}
      className={className}
      render={
        <Link
          href={buildCatalogHref(filters, page)}
          aria-current={current ? 'page' : undefined}
        />
      }
      nativeButton={false}
    >
      {children}
    </Button>
  );
}
