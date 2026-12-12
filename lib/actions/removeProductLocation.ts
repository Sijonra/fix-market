'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { productEditRoute, ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { createClient } from '@/lib/supabase/server';

export async function removeProductLocation(
  productId: string,
  locationId: string
) {
  if (!UUID_REGEX.test(productId)) {
    redirectToError(ROUTE_PRODUCTS, 'invalid_product_id');
  }

  const editPath = productEditRoute(productId);

  if (!UUID_REGEX.test(locationId)) {
    redirectToError(editPath, 'invalid_location_id');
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

    if (error.code === '23503') {
      redirectToError(editPath, 'product_or_location_not_found');
    }

    redirectToError(editPath, 'database_error');
  }

  if (!data || data.length === 0) {
    redirectToError(editPath, 'location_already_removed');
  }

  revalidatePath(editPath);
  redirect(editPath);
}
