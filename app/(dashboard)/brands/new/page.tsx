import { getErrorMessage } from '@/lib/errors';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import BrandsForm from '@/app/(dashboard)/brands/BrandsForm';
import { createBrand } from '@/lib/actions/createBrand';

interface INewBrandPage {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function NewBrandPage({ searchParams }: INewBrandPage) {
  const { error: errorCode } = await searchParams;
  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  return (
    <DirectoryFormPage
      title="Новый бренд"
      href={ROUTE_BRANDS}
      errorMessage={errorMessage}
    >
      <BrandsForm action={createBrand} submitButtonText="Создать бренд" />
    </DirectoryFormPage>
  );
}
