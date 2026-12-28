import { UUID_REGEX } from '@/lib/helpers/regex';
import { getCategoryById } from '@/lib/queries/getCategoryById';
import { getParentCategoryOptions } from '@/lib/queries/getParentCategoryOptions';
import { notFound } from 'next/navigation';
import { getErrorMessage } from '@/lib/errors';
import CategoryForm from '@/app/(dashboard)/categories/CategoryForm';
import { updateCategory } from '@/lib/actions/updateCategory';
import { DirectoryFormPage } from '@/components/shared/DirectoryFormPage';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
import ErrorFallback from '@/components/shared/ErrorFallback';

interface IEditCategoriesPage {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function EditCategoryPage({
  params,
  searchParams,
}: IEditCategoriesPage) {
  const { id } = await params;
  const { error: errorCode } = await searchParams;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const [categoryResult, parentsResult] = await Promise.all([
    getCategoryById(id),
    getParentCategoryOptions(id),
  ]);

  const { data: category, error: categoryError } = categoryResult;
  const { data: parents, error: parentsError } = parentsResult;

  if (categoryError || parentsError) {
    return (
      <ErrorFallback errorMessage="Ошибка при загрузке данных категории" />
    );
  }

  if (!category) {
    notFound();
  }

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  const updateCategoryWithId = updateCategory.bind(null, id);

  return (
    <DirectoryFormPage
      title="Редактирование категории"
      href={ROUTE_CATEGORIES}
      errorMessage={errorMessage}
    >
      <CategoryForm
        action={updateCategoryWithId}
        defaultName={category.name}
        defaultParentId={category.parent_id}
        parentOptions={parents ?? []}
        submitButtonText="Сохранить изменения"
      />
    </DirectoryFormPage>
  );
}
