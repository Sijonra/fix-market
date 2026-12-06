import { createClient } from '@/lib/supabase/server';

export async function getProductById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id,
      name,
      description,
      category_id,
      brand_id,
      unit,
      price,
      sku,
      is_active
    `
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(error);
  }

  return { data, error };
}
