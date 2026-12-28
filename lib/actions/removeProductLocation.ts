'use server';

import type { TErrorCode } from '@/lib/errors';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { createClient } from '@/lib/supabase/server';

export async function removeProductLocation(
  productId: string,
  locationId: string
): Promise<TErrorCode | null> {
  if (!UUID_REGEX.test(productId)) {
    return 'invalid_product_id';
  }

  if (!UUID_REGEX.test(locationId)) {
    return 'invalid_location_id';
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('product_locations')
    .delete()
    .eq('product_id', productId)
    .eq('location_id', locationId)
    .select('id');

  if (error) {
    console.error('Ошибка отвязки локации от товара:', error);
    return 'database_error';
  }

  if (!data || data.length === 0) {
    return 'location_already_removed';
  }

  return null;
}
