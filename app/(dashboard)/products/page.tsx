import ProductPagination from '@/components/shared/ProductPagination';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_MAX_LENGTH,
} from '@/lib/constants/catalog';
import { parseProductListParams } from '@/lib/helpers/parseProductListParams';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Plus, SearchX } from 'lucide-react';
import { getProductCategoryOptions } from '@/lib/queries/getProductCategoryOptions';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PRODUCT_UNIT_LABELS } from '@/lib/constants/productUnits';
import { productEditRoute, ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { getErrorMessage } from '@/lib/errors';
import { formatPriceWithUnit } from '@/lib/helpers/formatPrice';
import { getProducts } from '@/lib/queries/getProducts';
import Link from 'next/link';

interface IProductsPage {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: IProductsPage) {
  const params = await searchParams;
  const { q, page } = parseProductListParams(params);
  const status =
    params.status === 'active' || params.status === 'hidden'
      ? params.status
      : 'all';
  const [result, categories] = await Promise.all([
    getProducts({ q, status, page }),
    getProductCategoryOptions(),
  ]);
  const {
    data: products,
    error: productsError,
    count,
    total,
    hidden,
    page: currentPage,
  } = result;
  const errorMessage = getErrorMessage(
    typeof params.error === 'string' ? params.error : undefined
  );
  const hasFilters = Boolean(q || status !== 'all');
  const search = new URLSearchParams();
  if (q) search.set('q', q);
  if (status !== 'all') search.set('status', status);
  const baseHref = search.size
    ? ROUTE_PRODUCTS + '?' + search.toString()
    : ROUTE_PRODUCTS;

  if (
    productsError ||
    categories.error ||
    !categories.data ||
    !products ||
    count === null ||
    total === null ||
    hidden === null
  ) {
    if (page > 1) search.set('page', String(page));
    return (
      <div className="space-y-4 p-4 sm:p-6">
        <ErrorFallback errorMessage="Не удалось загрузить список товаров. Попробуйте ещё раз." />
        <Button
          className="h-11"
          render={<Link href={ROUTE_PRODUCTS + '?' + search.toString()} />}
          nativeButton={false}
        >
          Повторить
        </Button>
      </div>
    );
  }

  const categoryPaths = new Map(
    categories.data.map(({ id, label }) => [id, label])
  );
  const rows = products.map((product) => ({
    ...product,
    categoryPath: categoryPaths.get(product.category_id) ?? '—',
    priceLabel: formatPriceWithUnit(
      product.price,
      PRODUCT_UNIT_LABELS[product.unit]
    ),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-5 sm:px-6 sm:py-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-display-sm-mobile lg:text-display-sm">Товары</h1>
          <p className="text-body-sm text-muted-foreground">
            Всего товаров: {total}. Скрыто: {hidden}.
          </p>
        </div>
        <Button
          className="h-11"
          render={<Link href={ROUTE_PRODUCTS + '/new'} />}
          nativeButton={false}
        >
          <Plus aria-hidden="true" />
          Добавить<span className="hidden sm:inline">товар</span>
        </Button>
      </header>
      <ErrorBanner message={errorMessage} />
      <form
        key={baseHref}
        method="get"
        action={ROUTE_PRODUCTS}
        className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 sm:p-4"
      >
        <Input
          type="search"
          name="q"
          aria-label="Поиск по названию или артикулу"
          placeholder="Название или артикул"
          defaultValue={q}
          maxLength={CATALOG_SEARCH_MAX_LENGTH}
          className="h-11 sm:min-w-48 sm:flex-1"
        />
        <select
          name="status"
          aria-label="Статус товара"
          defaultValue={status}
          className="h-11 min-w-0 flex-1 rounded-md border bg-card px-3 sm:flex-none"
        >
          <option value="all">Все</option>
          <option value="active">Активные</option>
          <option value="hidden">Скрытые</option>
        </select>
        <Button type="submit" className="h-11">
          Найти
        </Button>
        {hasFilters && (
          <Link
            href={ROUTE_PRODUCTS}
            className="flex min-h-11 items-center text-primary"
          >
            Сбросить фильтры
          </Link>
        )}
      </form>
      {hasFilters && (
        <p className="text-body-sm text-muted-foreground">Найдено: {count}</p>
      )}
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center">
          <SearchX
            className="size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="text-headline-md">
            {hasFilters ? 'Ничего не найдено' : 'Нет товаров'}
          </h2>
        </div>
      ) : (
        <>
          <ul className="space-y-2.5 lg:hidden">
            {rows.map((product) => (
              <li
                key={product.id}
                className="space-y-2 rounded-lg border bg-card p-3.5 [overflow-wrap:anywhere]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <h2 className="text-title-md">{product.name}</h2>
                    <p className="text-body-sm text-muted-foreground">
                      {product.categoryPath}
                    </p>
                    <ProductDetails
                      brand={product.brand?.name}
                      sku={product.sku}
                    />
                  </div>
                  <ProductStatus active={product.is_active} />
                </div>
                <div className="flex items-center justify-between gap-2 border-t pt-2">
                  <span className="text-title-md tabular-nums">
                    {product.priceLabel}
                  </span>
                  <EditButton id={product.id} name={product.name} />
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-hidden rounded-lg border bg-card lg:block">
            <Table className="table-fixed">
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="w-[26%]">Название / Артикул</TableHead>
                  <TableHead className="w-[20%]">Категория</TableHead>
                  <TableHead>Бренд</TableHead>
                  <TableHead className="w-[16%]">Цена</TableHead>
                  <TableHead className="w-24">Статус</TableHead>
                  <TableHead className="w-28">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((product) => (
                  <TableRow
                    key={product.id}
                    className="[overflow-wrap:anywhere]"
                  >
                    <TableCell className="py-3 whitespace-normal">
                      <p className="text-label-lg">{product.name}</p>
                      <ProductDetails sku={product.sku} />
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      {product.categoryPath}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      {product.brand?.name ?? '—'}
                    </TableCell>
                    <TableCell className="whitespace-normal tabular-nums">
                      {product.priceLabel}
                    </TableCell>
                    <TableCell>
                      <ProductStatus active={product.is_active} />
                    </TableCell>
                    <TableCell>
                      <EditButton id={product.id} name={product.name} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
      {products.length > 0 && (
        <ProductPagination
          currentPage={currentPage}
          totalPages={Math.ceil(count / CATALOG_PAGE_SIZE)}
          totalCount={count}
          itemCount={products.length}
          baseHref={baseHref}
        />
      )}
    </div>
  );
}

function ProductDetails({
  brand,
  sku,
}: {
  brand?: string;
  sku: string | null;
}) {
  if (!brand && !sku) return null;
  return (
    <p className="text-body-sm text-muted-foreground">
      {brand}
      {brand && sku && ' · '}
      {sku && <span className="font-mono text-mono-sm">{sku}</span>}
    </p>
  );
}

function ProductStatus({ active }: { active: boolean }) {
  return (
    <span
      className={
        active
          ? 'shrink-0 rounded-sm bg-green-100 px-2 py-1 text-label-sm text-green-900'
          : 'shrink-0 rounded-sm bg-muted px-2 py-1 text-label-sm text-muted-foreground'
      }
    >
      {active ? 'Активен' : 'Скрыт'}
    </span>
  );
}

function EditButton({ id, name }: { id: string; name: string }) {
  return (
    <Button
      render={<Link href={productEditRoute(id)} />}
      nativeButton={false}
      variant="outline"
      aria-label={'Изменить товар ' + name}
      className="h-11 shrink-0 text-label-sm"
    >
      Изменить
    </Button>
  );
}
