'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage, type TErrorCode } from '@/lib/errors';

export interface IDirectoryFormProps {
  action: (
    previousError: TErrorCode | null,
    formData: FormData
  ) => Promise<TErrorCode>;
  defaultName?: string;
  submitButtonText?: string;
}

interface IDirectoryForm extends IDirectoryFormProps {
  href: string;
  label: string;
  placeholder: string;
  maxLength: number;
  children?: React.ReactNode;
}

export function DirectoryForm({
  action,
  defaultName = '',
  submitButtonText = 'Сохранить',
  href,
  label,
  placeholder,
  maxLength,
  children,
}: IDirectoryForm) {
  const [name, setName] = useState(defaultName);
  const [error, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <ErrorBanner message={getErrorMessage(error ?? undefined)} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name" className="text-label-lg">
          {label}
        </Label>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full text-base md:text-body-md"
          maxLength={maxLength}
          required
        />
      </div>
      {children}
      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row-reverse">
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="h-11 px-5 text-label-lg"
        >
          {pending ? 'Сохраняем…' : submitButtonText}
        </Button>
        <Button
          render={<Link href={href} />}
          nativeButton={false}
          variant="outline"
          className="h-11 px-4 text-label-lg"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
