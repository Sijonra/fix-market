import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import ProductForm from '@/app/(dashboard)/products/ProductForm';
import { getErrorMessage } from '@/lib/errors';
import { createProduct } from '@/lib/actions/createProduct';
import { getBrandOptions } from '@/lib/queries/getBrandOptions';
import { getProductCategoryOptions } from '@/lib/queries/getProductCategoryOptions';

interface INewProductPage {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function NewProductPage({
  searchParams,
}: INewProductPage) {
  const { error: errorCode } = await searchParams;
  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  const [
    { data: categories, error: categoriesError },
    { data: brands, error: brandsError },
  ] = await Promise.all([getProductCategoryOptions(), getBrandOptions()]);

  if (categoriesError || brandsError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить данные для формы товара" />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-7">
      <Link
        href={ROUTE_PRODUCTS}
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-label-lg text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Назад к товарам
      </Link>
      <h1 className="mb-5 text-display-sm-mobile lg:text-display-sm">
        Новый товар
      </h1>
      <ErrorBanner message={errorMessage} />
      <div className="rounded-lg border bg-card p-4 sm:p-6">
        <ProductForm
          action={createProduct}
          categoryOptions={categories ?? []}
          brandOptions={brands ?? []}
          submitButtonText="Создать товар"
        />
      </div>
    </div>
  );
}
