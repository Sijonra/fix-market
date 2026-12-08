'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { UUID_REGEX } from '@/lib/helpers/regex';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { productEditRoute, ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { validateProductData } from '@/lib/validation/validateProduct';

export async function updateProduct(id: string, formData: FormData) {
  if (!UUID_REGEX.test(id)) {
    redirectToError(ROUTE_PRODUCTS, 'invalid_product_id');
  }

  const editPath = productEditRoute(id);

  const validation = validateProductData(formData);
  if (!validation.ok) {
    redirectToError(editPath, validation.error);
  }

  const { name, description, sku, categoryId, brandId, unit, price, isActive } =
    validation.data;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .update({
      name,
      description,
      sku,
      category_id: categoryId,
      brand_id: brandId,
      unit,
      price,
      is_active: isActive,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Ошибка обновления товара в БД:', error);

    if (error.code === '23505') {
      redirectToError(editPath, 'duplicate_sku');
    }
    if (error.code === '23503') {
      redirectToError(editPath, 'invalid_reference');
    }
    if (error.code === '23514') {
      redirectToError(editPath, 'invalid_product_data');
    }

    redirectToError(editPath, 'database_error');
  }

  if (!data) {
    redirectToError(ROUTE_PRODUCTS, 'product_not_found');
  }

  revalidatePath(ROUTE_PRODUCTS);
  redirect(ROUTE_PRODUCTS);
}
