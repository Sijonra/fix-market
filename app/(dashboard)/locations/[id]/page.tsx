import { UUID_REGEX } from '@/lib/helpers/regex';
import { notFound } from 'next/navigation';
import { getErrorMessage } from '@/lib/errors';
import { getLocationById } from '@/lib/queries/getLocationById';
import LocationsForm from '@/app/(dashboard)/locations/locationsForm';
import { updateLocation } from '@/lib/actions/updateLocation';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';

interface IEditLocationPage {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function EditLocationPage({
  params,
  searchParams,
}: IEditLocationPage) {
  const { id } = await params;
  const { error: errorCode } = await searchParams;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const { data: location, error: locationError } = await getLocationById(id);

  if (locationError) {
    return <ErrorFallback errorMessage="Ошибка при загрузке данных локации" />;
  }

  if (!location) {
    notFound();
  }

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  const updateLocationWithId = updateLocation.bind(null, id);

  return (
    <DirectoryFormPage
      title="Редактирование локации"
      href={ROUTE_LOCATIONS}
      errorMessage={errorMessage}
    >
      <LocationsForm
        defaultName={location.name}
        action={updateLocationWithId}
      />
    </DirectoryFormPage>
  );
}
