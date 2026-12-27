import { DirectorySearch } from '@/components/shared/DirectorySearch';
import { CATEGORY_NAME_MAX_LENGTH } from '@/lib/constants/categories';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import ErrorFallback from '@/components/shared/ErrorFallback';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getErrorMessage } from '@/lib/errors';
import { getCategories } from '@/lib/queries/getCategories';
import Link from 'next/link';

interface ICategoryPage {
  searchParams: Promise<{ error?: string | string[]; q?: string | string[] }>;
}

export default async function CategoriesPage({ searchParams }: ICategoryPage) {
  const { error: errorCode, q } = await searchParams;
  const query =
    typeof q === 'string' ? q.trim().slice(0, CATEGORY_NAME_MAX_LENGTH) : '';
  const { data: categories, error: categoriesError } =
    await getCategories(query);

  const errorMessage = getErrorMessage(
    typeof errorCode === 'string' ? errorCode : undefined
  );

  if (categoriesError) {
    return (
      <ErrorFallback errorMessage="Ошибка при попытке получить категории" />
    );
  }

  const categoriesRows = categories?.length ? (
    categories.map((category) => {
      return (
        <TableRow key={category.id}>
          <TableCell>{category.name}</TableCell>
          <TableCell>{category.parentName ?? '---'}</TableCell>
          <TableCell>{category.productCount}</TableCell>
          <TableCell>
            <Button
              render={<Link href={`/categories/${category.id}`}></Link>}
              nativeButton={false}
              variant="outline"
              type="button"
              aria-label={`Изменить категорию ${category.name}`}
            >
              Изменить
            </Button>
          </TableCell>
        </TableRow>
      );
    })
  ) : (
    <TableRow>
      <TableCell colSpan={4} className="h-24 text-center">
        {query ? 'Ничего не найдено' : 'Нет категорий'}
      </TableCell>
    </TableRow>
  );

  return (
    <div>
      <Button
        render={<Link href={'/categories/new'}></Link>}
        nativeButton={false}
      >
        Добавить новую категорию
      </Button>
      <ErrorBanner message={errorMessage} />
      <DirectorySearch
        query={query}
        href={ROUTE_CATEGORIES}
        maxLength={CATEGORY_NAME_MAX_LENGTH}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Название</TableHead>
            <TableHead>Родитель</TableHead>
            <TableHead>Товаров</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{categoriesRows}</TableBody>
      </Table>
    </div>
  );
}
