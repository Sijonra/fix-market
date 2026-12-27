import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CATALOG_PAGE_SIZE } from '@/lib/constants/catalog';

interface IProductPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemCount: number;
  baseHref: string;
}

export default function ProductPagination({
  currentPage,
  totalPages,
  totalCount,
  itemCount,
  baseHref,
}: IProductPagination) {
  const firstItem = (currentPage - 1) * CATALOG_PAGE_SIZE + 1;
  const lastItem = firstItem + itemCount - 1;
  const firstPage = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
  const pages = Array.from(
    { length: Math.min(totalPages, 3) },
    (_, index) => firstPage + index
  );

  return (
    <nav
      aria-label="Навигация по страницам товаров"
      className="mt-5 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="hidden text-body-sm text-muted-foreground tabular-nums md:block">
        Показано {firstItem}–{lastItem} из {totalCount}
      </span>
      {totalPages > 1 && (
        <div className="flex w-full items-center justify-between gap-1.5 md:w-auto">
          <PageButton
            page={currentPage - 1}
            baseHref={baseHref}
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
                baseHref={baseHref}
                current={page === currentPage}
              >
                {page}
              </PageButton>
            ))}
          </div>
          <PageButton
            page={currentPage + 1}
            baseHref={baseHref}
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
  baseHref: string;
  disabled?: boolean;
  current?: boolean;
  children: React.ReactNode;
}

function PageButton({
  page,
  baseHref,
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

  const separator = baseHref.includes('?') ? '&' : '?';
  const href = page === 1 ? baseHref : baseHref + separator + 'page=' + page;

  return (
    <Button
      variant={current ? 'default' : 'outline'}
      className={className}
      render={<Link href={href} aria-current={current ? 'page' : undefined} />}
      nativeButton={false}
    >
      {children}
    </Button>
  );
}
