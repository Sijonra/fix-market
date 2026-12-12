'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { productEditRoute, ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { createClient } from '@/lib/supabase/server';

export async function addProductLocation(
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

  const { error } = await supabase.from('product_locations').insert({
    product_id: productId,
    location_id: locationId,
  });

  if (error) {
    console.error('Ошибка привязки локации к товару:', error);

    if (error.code === '23505') {
      redirectToError(editPath, 'location_already_added');
    }
    if (error.code === '23503') {
      redirectToError(editPath, 'product_or_location_not_found');
    }

    redirectToError(editPath, 'database_error');
  }

  revalidatePath(editPath);
  redirect(editPath);
}
