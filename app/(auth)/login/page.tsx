import { CircleAlert, Wrench } from 'lucide-react';
import { LoginButton, PasswordField } from '@/app/(auth)/login/LoginControls';
import { login } from '@/app/(auth)/login/actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage } from '@/lib/errors';

interface ILoginPage {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: ILoginPage) {
  const { error } = await searchParams;
  const message = getErrorMessage(
    typeof error === 'string' ? error : undefined
  );

  return (
    <main className="grid min-h-dvh place-items-center p-4 sm:p-6">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <span className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Wrench className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-headline-lg">Fix Market</h1>
          <p className="text-body-sm text-muted-foreground">
            Каталог и учёт товаров магазина
          </p>
        </header>
        <section className="flex flex-col gap-5 rounded-lg border bg-card p-5 text-card-foreground sm:p-6">
          <div className="space-y-1">
            <h2 className="text-headline-md">Вход в систему</h2>
            <p className="text-body-sm text-muted-foreground">
              Введите рабочий email и пароль
            </p>
          </div>
          {message && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive bg-destructive/10 p-3.5 text-body-sm"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              {message}
            </div>
          )}
          <form action={login} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-label-lg">
                Email
              </Label>
              <Input
                type="email"
                id="email"
                name="email"
                autoComplete="username"
                placeholder="name@fixmarket.ru"
                className="h-11 px-3"
                required
              />
            </div>
            <PasswordField />
            <LoginButton />
          </form>
        </section>
        <p className="text-center text-body-sm text-muted-foreground">
          Нет доступа? Обратитесь к администратору магазина.
        </p>
      </div>
    </main>
  );
}
