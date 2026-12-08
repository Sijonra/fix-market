import { createClient } from '@/lib/supabase/server';

export async function getProducts() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id,
      name,
      unit,
      price,
      is_active,
      category:categories (
        name
      ),
      brand:brands (
        name
      )
    `
    )
    .order('name', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    console.error(error);
  }

  return { data, error };
}
