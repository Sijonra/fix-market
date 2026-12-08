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
import { getProducts } from '@/lib/queries/getProducts';
import Link from 'next/link';

interface IProductsPage {
  searchParams: Promise<{ error?: string }>;
}

export default async function ProductsPage({ searchParams }: IProductsPage) {
  const { error: errorCode } = await searchParams;
  const { data: products, error: productsError } = await getProducts();

  const errorMessage = getErrorMessage(errorCode);

  if (productsError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить список товаров" />
    );
  }

  const priceFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const productsRows =
    products?.length !== 0 && products !== null ? (
      products.map((product) => {
        const formattedPrice = priceFormatter.format(Number(product.price));
        const unitLabel = PRODUCT_UNIT_LABELS[product.unit];
        const priceWithUnit = `${formattedPrice} / ${unitLabel}`;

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
          Нет товаров
        </TableCell>
      </TableRow>
    );

  return (
    <div>
      <Button
        render={<Link href={`${ROUTE_PRODUCTS}/new`}></Link>}
        nativeButton={false}
      >
        Добавить новый товар
      </Button>
      <ErrorBanner message={errorMessage} />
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
    </div>
  );
}
