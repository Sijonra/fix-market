import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ErrorBanner } from '@/components/shared/ErrorBanner';

interface IDirectoryFormPage {
  title: string;
  href: string;
  errorMessage: string | null;
  children: React.ReactNode;
}

export function DirectoryFormPage({
  title,
  href,
  errorMessage,
  children,
}: IDirectoryFormPage) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-5 sm:px-6 sm:py-7">
      <Link
        href={href}
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-label-lg text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Назад к списку
      </Link>
      <section className="rounded-lg border bg-card p-4 text-card-foreground sm:p-6">
        <h1 className="mb-5 text-headline-md">{title}</h1>
        <ErrorBanner message={errorMessage} />
        {children}
      </section>
    </div>
  );
}
