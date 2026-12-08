import { Button } from '@/components/ui/button';
import { getCurrentProfileData } from '@/lib/queries/getCurrentProfileData';
import { logout } from '@/lib/actions/logout';
import Link from 'next/link';
import {
  ROUTE_BRANDS,
  ROUTE_CATEGORIES,
  ROUTE_LOCATIONS,
  ROUTE_PRODUCTS,
} from '@/lib/constants/routes';

interface ILayout {
  children: React.ReactNode;
}

export default async function Layout({ children }: ILayout) {
  const { full_name, role } = await getCurrentProfileData();

  return (
    <div>
      <header>
        <nav>
          <Link href={ROUTE_CATEGORIES}>Категории</Link>
          <Link href={ROUTE_LOCATIONS}>Локации</Link>
          <Link href={ROUTE_BRANDS}>Бренды</Link>
          <Link href={ROUTE_PRODUCTS}>Товары</Link>
        </nav>
        <div>{full_name}</div>
        <div>Роль: {role}</div>
        <form action={logout}>
          <Button type="submit">Выйти</Button>
        </form>
      </header>
      <main>{children}</main>
    </div>
  );
}
