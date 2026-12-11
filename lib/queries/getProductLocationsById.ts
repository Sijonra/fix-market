import { createClient } from '@/lib/supabase/server';

export interface IProductLocationItem {
  id: string;
  name: string;
}

export async function getProductLocationsById(productId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('product_locations')
    .select(
      `
      location:locations (
        id,
        name
      )
    `
    )
    .eq('product_id', productId);

  if (error) {
    console.error('Ошибка загрузки привязанных локаций товара:', error);
    return { data: null, error };
  }

  const locations: IProductLocationItem[] = (data ?? [])
    .map((row) => row.location as IProductLocationItem | null)
    .filter((loc): loc is IProductLocationItem => Boolean(loc?.id))
    .sort(
      (a, b) => a.name.localeCompare(b.name, 'ru') || a.id.localeCompare(b.id)
    );

  return { data: locations, error: null };
}
