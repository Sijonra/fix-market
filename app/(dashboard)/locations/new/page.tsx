import { getErrorMessage } from '@/lib/errors';
import { createLocation } from '@/lib/actions/createLocation';
import LocationsForm from '@/app/(dashboard)/locations/locationsForm';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';

interface INewLocationPage {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function NewLocationPage({
  searchParams,
}: INewLocationPage) {
  const { error: errorCode } = await searchParams;
  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  return (
    <DirectoryFormPage
      title="Новая локация"
      href={ROUTE_LOCATIONS}
      errorMessage={errorMessage}
    >
      <LocationsForm
        action={createLocation}
        submitButtonText="Создать локацию"
      />
    </DirectoryFormPage>
  );
}
