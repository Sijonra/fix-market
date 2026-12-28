'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Boxes,
  FolderTree,
  History,
  MapPin,
  Menu,
  Package,
  Search,
  Tag,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ROUTE_BRANDS,
  ROUTE_CATALOG,
  ROUTE_CATEGORIES,
  ROUTE_LOCATIONS,
  ROUTE_PRODUCTS,
} from '@/lib/constants/routes';
import { cn } from '@/lib/utils';

const directories = [
  { href: ROUTE_CATEGORIES, label: 'Категории', icon: FolderTree },
  { href: ROUTE_LOCATIONS, label: 'Локации', icon: MapPin },
  { href: ROUTE_BRANDS, label: 'Бренды', icon: Tag },
];

const sections = [
  { href: ROUTE_CATALOG, label: 'Каталог', icon: Search },
  { href: ROUTE_PRODUCTS, label: 'Товары', icon: Package },
];

const futureSections = [
  { label: 'Остатки и приёмка', icon: Boxes },
  { label: 'История движения', icon: History },
  { label: 'Пользователи', icon: Users },
];

function FutureSections() {
  return (
    <div className="border-t pt-4 text-muted-foreground">
      <p className="px-3 text-label-sm">Следующий этап</p>
      <ul className="mt-1">
        {futureSections.map(({ label, icon: Icon }) => (
          <li
            key={label}
            className="flex min-h-10 items-center gap-3 px-3 text-body-sm"
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DashboardNavigation() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/');
  const inDirectory = directories.some(({ href }) => isActive(href));
  const mobileSections = [
    ...sections,
    { href: ROUTE_LOCATIONS, label: 'Справочники', icon: FolderTree },
  ];

  return (
    <>
      <aside className="hidden border-r bg-sidebar text-sidebar-foreground lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:block">
        <div className="sticky top-0 flex max-h-dvh flex-col gap-6 overflow-y-auto p-4">
          <div className="flex items-center gap-2.5 px-2 text-title-md">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Wrench className="size-4" aria-hidden="true" />
            </span>
            Fix Market
          </div>
          <nav aria-label="Основная навигация" className="flex flex-col gap-1">
            {[...sections, ...directories].map(
              ({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center gap-3 rounded-md px-3 text-label-lg hover:bg-muted',
                    isActive(href)
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              )
            )}
          </nav>
          <FutureSections />
        </div>
      </aside>

      {directories.some(({ href }) => pathname === href) && (
        <nav
          aria-label="Справочники"
          className="grid grid-cols-3 gap-1 px-4 pt-4 lg:hidden"
        >
          {directories.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className={cn(
                'grid min-h-11 place-items-center rounded-md text-label-sm',
                pathname === href
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground'
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}

      <nav
        aria-label="Нижняя навигация"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] text-label-sm lg:hidden"
      >
        {mobileSections.map(({ href, label, icon: Icon }) => {
          const active =
            href === ROUTE_LOCATIONS ? inDirectory : isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-16 flex-col items-center justify-center gap-1',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-controls="more-menu"
          onClick={() => menu.current?.showModal()}
          className="flex min-h-16 flex-col items-center justify-center gap-1 text-muted-foreground"
        >
          <Menu className="size-5" aria-hidden="true" />
          Ещё
        </button>
      </nav>
      <dialog
        ref={menu}
        id="more-menu"
        aria-labelledby="more-title"
        className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-lg bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-card-foreground backdrop:bg-black/40"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="more-title" className="text-title-md">
            Ещё
          </h2>
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={() => menu.current?.close()}
            className="grid size-11 place-items-center rounded-md border"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <FutureSections />
      </dialog>
    </>
  );
}
