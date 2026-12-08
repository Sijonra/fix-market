'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { ROUTE_PRODUCTS } from '@/lib/constants/routes';
import { validateProductData } from '@/lib/validation/validateProduct';

export async function createProduct(formData: FormData) {
  const validation = validateProductData(formData);
  if (!validation.ok) {
    redirectToError(`${ROUTE_PRODUCTS}/new`, validation.error);
  }

  const { name, description, sku, categoryId, brandId, unit, price, isActive } =
    validation.data;

  const supabase = await createClient();

  const { error } = await supabase.from('products').insert({
    name,
    description,
    sku,
    category_id: categoryId,
    brand_id: brandId,
    unit,
    price,
    is_active: isActive,
  });

  if (error) {
    console.error('Ошибка создания товара в БД:', error);

    if (error.code === '23505') {
      redirectToError(`${ROUTE_PRODUCTS}/new`, 'duplicate_sku');
    }
    if (error.code === '23503') {
      redirectToError(`${ROUTE_PRODUCTS}/new`, 'invalid_reference');
    }
    if (error.code === '23514') {
      redirectToError(`${ROUTE_PRODUCTS}/new`, 'invalid_product_data');
    }

    redirectToError(`${ROUTE_PRODUCTS}/new`, 'database_error');
  }

  revalidatePath(ROUTE_PRODUCTS);
  redirect(ROUTE_PRODUCTS);
}
