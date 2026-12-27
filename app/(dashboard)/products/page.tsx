import ProductPagination from '@/components/shared/ProductPagination';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_MAX_LENGTH,
} from '@/lib/constants/catalog';
import { parseProductListParams } from '@/lib/helpers/parseProductListParams';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Badge } from '@/components/ui/badge';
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
  const {
    data: products,
    error: productsError,
    count,
    total,
    hidden,
    page: currentPage,
  } = await getProducts({ q, status, page });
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
    !products ||
    count === null ||
    total === null ||
    hidden === null
  ) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить список товаров" />
    );
  }

  const productsRows =
    products.length > 0 ? (
      products.map((product) => {
        const unitLabel = PRODUCT_UNIT_LABELS[product.unit];
        const priceWithUnit = formatPriceWithUnit(product.price, unitLabel);
        return (
          <TableRow key={product.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <span>{product.name}</span>
                {!product.is_active && <Badge variant="secondary">Скрыт</Badge>}
              </div>
            </TableCell>
            <TableCell>{product.category.name}</TableCell>
            <TableCell>{product.brand?.name ?? '—'}</TableCell>
            <TableCell>{priceWithUnit}</TableCell>
            <TableCell>
              <Button
                render={<Link href={productEditRoute(product.id)}></Link>}
                nativeButton={false}
                variant="outline"
                type="button"
                aria-label={`Изменить товар ${product.name}`}
              >
                Изменить
              </Button>
            </TableCell>
          </TableRow>
        );
      })
    ) : (
      <TableRow>
        <TableCell colSpan={5} className="h-24 text-center">
          {hasFilters ? 'Ничего не найдено' : 'Нет товаров'}
        </TableCell>
      </TableRow>
    );

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-headline-lg">Товары</h1>
      <p className="text-body-sm text-muted-foreground">
        Всего товаров: {total}. Скрыто: {hidden}.
      </p>
      <Button
        render={<Link href={`${ROUTE_PRODUCTS}/new`}></Link>}
        nativeButton={false}
      >
        Добавить новый товар
      </Button>
      <ErrorBanner message={errorMessage} />
      <form
        key={baseHref}
        method="get"
        action={ROUTE_PRODUCTS}
        className="flex flex-wrap gap-2"
      >
        <Input
          type="search"
          name="q"
          aria-label="Поиск по названию или артикулу"
          placeholder="Название или артикул"
          defaultValue={q}
          maxLength={CATALOG_SEARCH_MAX_LENGTH}
          className="h-11 sm:w-72"
        />
        <select
          name="status"
          aria-label="Статус товара"
          defaultValue={status}
          className="h-11 rounded-md border bg-card px-3"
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
      {hasFilters && <p>Найдено: {count}</p>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Название</TableHead>
            <TableHead>Категория</TableHead>
            <TableHead>Бренд</TableHead>
            <TableHead>Цена</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{productsRows}</TableBody>
      </Table>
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
