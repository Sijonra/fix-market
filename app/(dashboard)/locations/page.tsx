import { DirectorySearch } from '@/components/shared/DirectorySearch';
import { LOCATION_NAME_MAX_LENGTH } from '@/lib/constants/locations';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';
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
import { getLocations } from '@/lib/queries/getLocations';
import Link from 'next/link';

interface ILocationsPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function LocationsPage({ searchParams }: ILocationsPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, LOCATION_NAME_MAX_LENGTH) : '';
  const { data: locations, error: locationsError } = await getLocations(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  if (locationsError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить список локаций" />
    );
  }

  const locationsRows =
    locations?.length !== 0 && locations !== null ? (
      locations.map((location) => {
        return (
          <TableRow key={location.id}>
            <TableCell>{location.name}</TableCell>
            <TableCell>{location.productCount}</TableCell>
            <TableCell>
              <Button
                render={<Link href={`/locations/${location.id}`}></Link>}
                nativeButton={false}
                variant="outline"
                type="button"
                aria-label={`Изменить локацию ${location.name}`}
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
          {query ? 'Ничего не найдено' : 'Нет локаций'}
        </TableCell>
      </TableRow>
    );

  return (
    <div>
      <Button
        render={<Link href={'/locations/new'}></Link>}
        nativeButton={false}
      >
        Добавить новую локацию
      </Button>
      <ErrorBanner message={errorMessage} />
      <DirectorySearch
        query={query}
        href={ROUTE_LOCATIONS}
        maxLength={LOCATION_NAME_MAX_LENGTH}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Название</TableHead>
            <TableHead>Товаров</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{locationsRows}</TableBody>
      </Table>
    </div>
  );
}
