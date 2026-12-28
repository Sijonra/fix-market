import { DirectoryList } from '@/components/shared/DirectoryList';
import { LOCATION_NAME_MAX_LENGTH } from '@/lib/constants/locations';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';
import { getErrorMessage } from '@/lib/errors';
import { getLocations } from '@/lib/queries/getLocations';

interface ILocationsPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function LocationsPage({ searchParams }: ILocationsPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, LOCATION_NAME_MAX_LENGTH) : '';
  const { data, error } = await getLocations(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  return (
    <DirectoryList
      title="Локации"
      entity="локацию"
      href={ROUTE_LOCATIONS}
      maxLength={LOCATION_NAME_MAX_LENGTH}
      query={query}
      errorMessage={errorMessage}
      entries={error ? null : data}
    />
  );
}
