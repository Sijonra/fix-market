import { getParentCategoryOptions } from '@/lib/queries/getParentCategoryOptions';
import { createCategory } from '@/lib/actions/createCategory';
import { getErrorMessage } from '@/lib/errors';
import CategoryForm from '@/app/(dashboard)/categories/CategoryForm';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
import ErrorFallback from '@/components/shared/ErrorFallback';

interface INewCategoryPage {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function NewCategoryPage({
  searchParams,
}: INewCategoryPage) {
  const { error: errorCode } = await searchParams;
  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  const { data: parents, error: parentsError } =
    await getParentCategoryOptions();

  if (parentsError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить категории" />
    );
  }

  return (
    <DirectoryFormPage
      title="Новая категория"
      href={ROUTE_CATEGORIES}
      errorMessage={errorMessage}
    >
      <CategoryForm
        action={createCategory}
        parentOptions={parents ?? []}
        submitButtonText="Создать категорию"
      />
    </DirectoryFormPage>
  );
}
