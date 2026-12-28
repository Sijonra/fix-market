import { DirectoryList } from '@/components/shared/DirectoryList';
import { CATEGORY_NAME_MAX_LENGTH } from '@/lib/constants/categories';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
import { getErrorMessage } from '@/lib/errors';
import { getCategories } from '@/lib/queries/getCategories';

interface ICategoryPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function CategoriesPage({ searchParams }: ICategoryPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, CATEGORY_NAME_MAX_LENGTH) : '';
  const { data, error } = await getCategories(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  return (
    <DirectoryList
      title="Категории"
      entity="категорию"
      href={ROUTE_CATEGORIES}
      maxLength={CATEGORY_NAME_MAX_LENGTH}
      query={query}
      errorMessage={errorMessage}
      entries={error ? null : data}
      showParent
    />
  );
}
