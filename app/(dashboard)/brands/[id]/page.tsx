import { UUID_REGEX } from '@/lib/helpers/regex';
import { notFound } from 'next/navigation';
import { getErrorMessage } from '@/lib/errors';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import { getBrandById } from '@/lib/queries/getBrandById';
import BrandsForm from '@/app/(dashboard)/brands/BrandsForm';
import { updateBrand } from '@/lib/actions/updateBrand';

interface IEditBrandPage {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function EditBrandPage({
  params,
  searchParams,
}: IEditBrandPage) {
  const { id } = await params;
  const { error: errorCode } = await searchParams;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const { data: brand, error: brandError } = await getBrandById(id);

  if (brandError) {
    return <ErrorFallback errorMessage="Ошибка при загрузке данных бренда" />;
  }

  if (!brand) {
    notFound();
  }

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  const updateBrandWithId = updateBrand.bind(null, id);

  return (
    <DirectoryFormPage
      title="Редактирование бренда"
      href={ROUTE_BRANDS}
      errorMessage={errorMessage}
    >
      <BrandsForm defaultName={brand.name} action={updateBrandWithId} />
    </DirectoryFormPage>
  );
}
