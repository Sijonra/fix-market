import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function DirectorySearch({
  query,
  href,
  maxLength,
}: {
  query: string;
  href: string;
  maxLength: number;
}) {
  return (
    <form
      method="get"
      action={href}
      className="my-4 flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 sm:p-4"
    >
      <Input
        type="search"
        name="q"
        aria-label="Поиск по названию"
        placeholder="Поиск по названию"
        defaultValue={query}
        maxLength={maxLength}
        className="h-11 min-w-0 flex-1 sm:max-w-md"
      />
      <Button type="submit" className="h-11">
        Найти
      </Button>
      {query && (
        <Link href={href} className="flex min-h-11 items-center text-primary">
          Сбросить поиск
        </Link>
      )}
    </form>
  );
}
