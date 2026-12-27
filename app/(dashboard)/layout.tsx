import { LogOut, Wrench } from 'lucide-react';
import { DashboardNavigation } from '@/app/(dashboard)/DashboardNavigation';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/actions/logout';
import { getCurrentProfileData } from '@/lib/queries/getCurrentProfileData';

interface ILayout {
  children: React.ReactNode;
}

export default async function Layout({ children }: ILayout) {
  const { full_name, role } = await getCurrentProfileData();

  return (
    <div className="min-h-dvh lg:grid lg:grid-rows-[auto_1fr] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-10 flex min-h-14 items-center gap-2 border-b bg-card px-3 py-1 lg:col-start-2 lg:px-6">
        <div className="flex shrink-0 items-center gap-2 text-title-md lg:hidden">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
            <Wrench className="size-4" aria-hidden="true" />
          </span>
          Fix Market
        </div>
        <div className="ml-auto min-w-0 text-right lg:flex lg:items-center lg:gap-3">
          <p className="truncate text-label-lg" title={full_name}>
            {full_name}
          </p>
          <p className="text-label-sm text-muted-foreground lg:rounded-md lg:bg-muted lg:px-2.5 lg:py-1">
            {role === 'admin' ? 'Администратор' : 'Продавец'}
          </p>
        </div>
        <form action={logout}>
          <Button
            type="submit"
            variant="outline"
            aria-label="Выйти"
            className="size-11 lg:h-9 lg:w-auto"
          >
            <LogOut aria-hidden="true" />
            <span className="hidden lg:inline">Выйти</span>
          </Button>
        </form>
      </header>
      <DashboardNavigation />
      <main className="min-w-0 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:col-start-2 lg:pb-6">
        {children}
      </main>
    </div>
  );
}
