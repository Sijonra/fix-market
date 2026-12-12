import { notFound } from 'next/navigation';
import ProductForm from '@/app/(dashboard)/products/ProductForm';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { getErrorMessage } from '@/lib/errors';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { getBrandOptions } from '@/lib/queries/getBrandOptions';
import { getProductById } from '@/lib/queries/getProductById';
import { updateProduct } from '@/lib/actions/updateProduct';
import { getProductCategoryOptions } from '@/lib/queries/getProductCategoryOptions';
import { getProductLocationsById } from '@/lib/queries/getProductLocationsById';
import { searchAvailableProductLocations } from '@/lib/queries/searchAvailableProductLocations';
import ProductLocationsManager from '@/app/(dashboard)/products/ProductLocationsManager';
import { LOCATION_SEARCH_MAX_LENGTH } from '@/lib/constants/products';

interface IEditProductPage {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; locationQuery?: string | string[] }>;
}

export default async function EditProductPage({
  params,
  searchParams,
}: IEditProductPage) {
  const { id } = await params;
  const { error: errorCode, locationQuery: rawLocationQuery } =
    await searchParams;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const searchQuery =
    typeof rawLocationQuery === 'string' ? rawLocationQuery : '';

  const [
    productResult,
    categoriesResult,
    brandsResult,
    linkedLocationsResult,
    availableLocationsResult,
  ] = await Promise.all([
    getProductById(id),
    getProductCategoryOptions(),
    getBrandOptions(),
    getProductLocationsById(id),
    searchAvailableProductLocations(searchQuery, id),
  ]);

  const { data: product, error: productError } = productResult;
  const { data: categories, error: categoriesError } = categoriesResult;
  const { data: brands, error: brandsError } = brandsResult;
  const { data: linkedLocations, error: linkedLocationsError } =
    linkedLocationsResult;
  const { data: availableLocations, error: availableLocationsError } =
    availableLocationsResult;

  if (productError || categoriesError || brandsError) {
    return <ErrorFallback errorMessage="Ошибка при загрузке данных товара" />;
  }

  if (!product) {
    notFound();
  }

  const errorMessage = getErrorMessage(errorCode);
  const updateProductWithId = updateProduct.bind(null, id);

  const brandOptions = brands ?? [];

  return (
    <div className="w-full max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">
        Редактирование товара
      </h1>

      <ErrorBanner message={errorMessage} />
      <div className="rounded-xl border bg-card p-5 sm:p-8">
        <ProductForm
          action={updateProductWithId}
          categoryOptions={categories ?? []}
          brandOptions={brandOptions}
          submitButtonText="Сохранить изменения"
          defaults={{
            name: product.name,
            description: product.description,
            categoryId: product.category_id,
            brandId: product.brand_id,
            unit: product.unit,
            price: product.price,
            isActive: product.is_active,
            sku: product.sku,
          }}
        />
      </div>
      <ProductLocationsManager
        productId={id}
        searchQuery={searchQuery}
        linkedLocations={linkedLocations ?? []}
        availableLocations={availableLocations ?? []}
        linkedError={!!linkedLocationsError}
        searchError={!!availableLocationsError}
      />
    </div>
  );
}
