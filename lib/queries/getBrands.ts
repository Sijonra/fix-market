import { escapeIlikePattern } from '@/lib/helpers/escapeIlikePattern';
import { createClient } from '@/lib/supabase/server';

export async function getBrands(search: string) {
  const supabase = await createClient();
  let query = supabase
    .from('brands')
    .select('id, name, products(count)', { count: 'exact' })
    .order('name')
    .order('id');

  if (search)
    query = query.ilike('name', '%' + escapeIlikePattern(search) + '%');

  const { data, error, count } = await query;
  if (error || !data || data.length !== count) {
    return { data: null, error: error ?? new Error('Список записей неполный') };
  }

  return {
    data: data.map(({ id, name, products }) => ({
      id,
      name,
      productCount: products[0]?.count ?? 0,
    })),
    error: null,
  };
}
