import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import ProductForm from '@/app/(dashboard)/products/ProductForm';
import { getErrorMessage } from '@/lib/errors';
import { createProduct } from '@/lib/actions/createProduct';
import { getBrandOptions } from '@/lib/queries/getBrandOptions';
import { getProductCategoryOptions } from '@/lib/queries/getProductCategoryOptions';

interface INewProductPage {
  searchParams: Promise<{ error?: string }>;
}

export default async function NewProductPage({
  searchParams,
}: INewProductPage) {
  const { error: errorCode } = await searchParams;
  const errorMessage = getErrorMessage(errorCode);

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
    <div className="w-full max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">
        Новый товар
      </h1>
      <ErrorBanner message={errorMessage} />
      <div className="rounded-xl border bg-card p-5 sm:p-8">
        <ProductForm
          action={createProduct}
          categoryOptions={categories ?? []}
          brandOptions={brands ?? []}
          submitButtonText="Добавить товар"
        />
      </div>
    </div>
  );
}
