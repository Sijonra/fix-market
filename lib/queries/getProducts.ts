import { CATALOG_PAGE_SIZE } from '@/lib/constants/catalog';
import { buildProductSearchFilter } from '@/lib/helpers/buildProductSearchFilter';
import { createClient } from '@/lib/supabase/server';

export type ProductStatus = 'all' | 'active' | 'hidden';

export async function getProducts({
  q,
  status,
  page,
}: {
  q: string;
  status: ProductStatus;
  page: number;
}) {
  const supabase = await createClient();
  const search = buildProductSearchFilter(q);

  function loadPage(number: number) {
    const from = (number - 1) * CATALOG_PAGE_SIZE;
    let query = supabase
      .from('products')
      .select(
        'id, name, unit, price, is_active, category:categories(name), brand:brands(name)',
        { count: 'exact' }
      );
    if (search) query = query.or(search);
    if (status !== 'all') query = query.eq('is_active', status === 'active');
    return query
      .order('name')
      .order('id')
      .range(from, from + CATALOG_PAGE_SIZE - 1);
  }

  const [result, total, hidden] = await Promise.all([
    loadPage(page),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', false),
  ]);

  const retry =
    page > 1 &&
    (result.error?.code === 'PGRST103' ||
      (!result.error && result.data?.length === 0 && result.count));
  const products = retry ? await loadPage(1) : result;
  const error = products.error ?? total.error ?? hidden.error;
  if (error) console.error(error);

  return {
    data: products.data,
    error,
    page: retry ? 1 : page,
    count: products.count,
    total: total.count,
    hidden: hidden.count,
  };
}
