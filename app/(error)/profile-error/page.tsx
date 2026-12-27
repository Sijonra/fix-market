import { LogOut, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/actions/logout';

export default function ProfileErrorPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4 sm:p-6">
      <section className="flex w-full max-w-sm flex-col items-center gap-4 rounded-lg border bg-card p-6 text-center text-card-foreground">
        <span className="grid size-12 place-items-center rounded-lg bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h1 className="text-display-sm-mobile text-balance">
            Не удалось загрузить профиль
          </h1>
          <p className="text-body-md text-pretty text-muted-foreground">
            Попробуйте войти снова. Если проблема повторяется, обратитесь к
            администратору магазина.
          </p>
        </div>
        <form action={logout} className="w-full">
          <Button
            type="submit"
            variant="outline"
            className="h-11 w-full text-label-lg"
          >
            <LogOut aria-hidden="true" />
            Выйти из аккаунта
          </Button>
        </form>
      </section>
    </main>
  );
}
