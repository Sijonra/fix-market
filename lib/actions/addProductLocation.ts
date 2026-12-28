'use server';

import type { TErrorCode } from '@/lib/errors';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { createClient } from '@/lib/supabase/server';

export async function addProductLocation(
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

  const { error } = await supabase.from('product_locations').insert({
    product_id: productId,
    location_id: locationId,
  });

  if (error) {
    console.error('Ошибка привязки локации к товару:', error);

    if (error.code === '23505') {
      return 'location_already_added';
    }
    if (error.code === '23503') {
      return 'product_or_location_not_found';
    }

    return 'database_error';
  }

  return null;
}
