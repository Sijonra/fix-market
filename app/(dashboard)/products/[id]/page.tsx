import Link from 'next/link';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTE_PRODUCTS } from '@/lib/constants/routes';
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

interface IEditProductPage {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    error?: string | string[];
    locationQuery?: string | string[];
  }>;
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

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );
  const updateProductWithId = updateProduct.bind(null, id);

  const brandOptions = brands ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
      <Link
        href={ROUTE_PRODUCTS}
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-label-lg text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Назад к товарам
      </Link>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className="text-display-sm-mobile lg:text-display-sm">
            {product.name}
          </h1>
          {product.sku && (
            <p className="mt-1 font-mono text-mono-sm text-muted-foreground">
              {product.sku}
            </p>
          )}
        </div>
        <Button type="button" variant="destructive" className="h-11" disabled>
          <Trash2 aria-hidden="true" />
          Удалить товар
        </Button>
      </header>
      <ErrorBanner message={errorMessage} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 rounded-lg border bg-card p-4 sm:p-6">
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
    </div>
  );
}
