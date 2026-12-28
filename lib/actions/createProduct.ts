'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ROUTE_PRODUCTS } from '@/lib/constants/routes';
import type { TErrorCode } from '@/lib/errors';
import { validateProductData } from '@/lib/validation/validateProduct';

export async function createProduct(
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  const validation = validateProductData(formData);
  if (!validation.ok) {
    return validation.error;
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
      return 'duplicate_sku';
    }
    if (error.code === '23503') {
      return 'invalid_reference';
    }
    if (error.code === '23514') {
      return 'invalid_product_data';
    }

    return 'database_error';
  }

  revalidatePath(ROUTE_PRODUCTS);
  redirect(ROUTE_PRODUCTS);
}
