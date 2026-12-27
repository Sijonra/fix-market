import { DirectorySearch } from '@/components/shared/DirectorySearch';
import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getErrorMessage } from '@/lib/errors';
import { getBrands } from '@/lib/queries/getBrands';
import Link from 'next/link';

interface IBrandsPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function BrandsPage({ searchParams }: IBrandsPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, BRAND_NAME_MAX_LENGTH) : '';
  const { data: brands, error: brandError } = await getBrands(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  if (brandError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить список брендов" />
    );
  }

  const brandsRows =
    brands?.length !== 0 && brands !== null ? (
      brands.map((brand) => {
        return (
          <TableRow key={brand.id}>
            <TableCell>{brand.name}</TableCell>
            <TableCell>{brand.productCount}</TableCell>
            <TableCell>
              <Button
                render={<Link href={`/brands/${brand.id}`}></Link>}
                nativeButton={false}
                variant="outline"
                type="button"
                aria-label={`Изменить бренд ${brand.name}`}
              >
                Изменить
              </Button>
            </TableCell>
          </TableRow>
        );
      })
    ) : (
      <TableRow>
        <TableCell colSpan={3} className="h-24 text-center">
          {query ? 'Ничего не найдено' : 'Нет брендов'}
        </TableCell>
      </TableRow>
    );

  return (
    <div>
      <Button render={<Link href={'/brands/new'}></Link>} nativeButton={false}>
        Добавить новый бренд
      </Button>
      <ErrorBanner message={errorMessage} />
      <DirectorySearch
        query={query}
        href={ROUTE_BRANDS}
        maxLength={BRAND_NAME_MAX_LENGTH}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Название</TableHead>
            <TableHead>Товаров</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{brandsRows}</TableBody>
      </Table>
    </div>
  );
}
