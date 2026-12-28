import { Plus, SearchX } from 'lucide-react';
import Link from 'next/link';
import { DirectorySearch } from '@/components/shared/DirectorySearch';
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

interface IDirectoryEntry {
  id: string;
  name: string;
  productCount: number;
  parentName?: string | null;
}

interface IDirectoryList {
  title: string;
  entity: string;
  href: string;
  maxLength: number;
  query: string;
  errorMessage: string | null;
  entries: IDirectoryEntry[] | null;
  showParent?: boolean;
}

export function DirectoryList({
  title,
  entity,
  href,
  maxLength,
  query,
  errorMessage,
  entries,
  showParent = false,
}: IDirectoryList) {
  if (!entries) {
    const retryHref = query
      ? href + '?' + new URLSearchParams({ q: query })
      : href;
    return (
      <div className="space-y-4 p-4 sm:p-6">
        <ErrorFallback errorMessage="Не удалось загрузить список. Попробуйте ещё раз." />
        <Button
          className="h-11"
          render={<Link href={retryHref} />}
          nativeButton={false}
        >
          Повторить
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-display-sm-mobile lg:text-display-sm">{title}</h1>
        <Button
          className="h-11"
          render={<Link href={href + '/new'} />}
          nativeButton={false}
          aria-label={'Добавить ' + entity}
        >
          <Plus aria-hidden="true" />
          Добавить<span className="hidden sm:inline">{entity}</span>
        </Button>
      </header>
      <ErrorBanner message={errorMessage} />
      <DirectorySearch
        key={query}
        query={query}
        href={href}
        maxLength={maxLength}
      />
      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center">
          <SearchX
            className="size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="text-headline-md">
            {query ? 'Ничего не найдено' : 'Записей пока нет'}
          </h2>
        </div>
      ) : (
        <>
          <ul className="space-y-2.5 lg:hidden">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3.5"
              >
                <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                  <h2 className="text-title-md">{entry.name}</h2>
                  {showParent && entry.parentName && (
                    <p className="text-body-sm text-muted-foreground">
                      Родитель: {entry.parentName}
                    </p>
                  )}
                  <p className="text-body-sm text-muted-foreground tabular-nums">
                    Товаров: {entry.productCount}
                  </p>
                </div>
                <EditButton href={href} entity={entity} entry={entry} />
              </li>
            ))}
          </ul>
          <div className="hidden overflow-hidden rounded-lg border bg-card lg:block">
            <Table className="table-fixed">
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="px-4">Название</TableHead>
                  {showParent && (
                    <TableHead className="px-4">
                      Родительская категория
                    </TableHead>
                  )}
                  <TableHead className="w-28 px-4">Товаров</TableHead>
                  <TableHead className="w-36 px-4 text-right">
                    Действия
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id} className="[overflow-wrap:anywhere]">
                    <TableCell className="px-4 py-3 text-label-lg whitespace-normal">
                      {entry.name}
                    </TableCell>
                    {showParent && (
                      <TableCell className="px-4 whitespace-normal text-muted-foreground">
                        {entry.parentName ?? '—'}
                      </TableCell>
                    )}
                    <TableCell className="px-4 tabular-nums">
                      {entry.productCount}
                    </TableCell>
                    <TableCell className="px-4 text-right">
                      <EditButton href={href} entity={entity} entry={entry} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}

function EditButton({
  href,
  entity,
  entry,
}: {
  href: string;
  entity: string;
  entry: IDirectoryEntry;
}) {
  return (
    <Button
      render={<Link href={href + '/' + entry.id} />}
      nativeButton={false}
      variant="outline"
      aria-label={'Изменить ' + entity + ' ' + entry.name}
      className="h-11 shrink-0 text-label-sm lg:h-9"
    >
      Изменить
    </Button>
  );
}
