'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function PasswordField() {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="password" className="text-label-lg">
        Пароль
      </Label>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Введите пароль"
          className="h-11 pr-11 pl-3"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <Button
          type="button"
          variant="ghost"
          className="absolute top-0 right-0 size-11 text-muted-foreground"
          aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
          aria-controls="password"
          onClick={() => setVisible(!visible)}
        >
          <Icon aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="mt-1 h-11 text-label-lg"
      disabled={pending}
      aria-busy={pending}
    >
      {pending && (
        <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
      )}
      {pending ? 'Вход…' : 'Войти'}
    </Button>
  );
}
