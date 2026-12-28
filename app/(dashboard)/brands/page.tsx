import { DirectoryList } from '@/components/shared/DirectoryList';
import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import { getErrorMessage } from '@/lib/errors';
import { getBrands } from '@/lib/queries/getBrands';

interface IBrandsPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function BrandsPage({ searchParams }: IBrandsPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, BRAND_NAME_MAX_LENGTH) : '';
  const { data, error } = await getBrands(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  return (
    <DirectoryList
      title="Бренды"
      entity="бренд"
      href={ROUTE_BRANDS}
      maxLength={BRAND_NAME_MAX_LENGTH}
      query={query}
      errorMessage={errorMessage}
      entries={error ? null : data}
    />
  );
}
