'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { TErrorCode } from '@/lib/errors';
import { validateBrandData } from '@/lib/validation/validateName';
import { ROUTE_BRANDS } from '@/lib/constants/routes';

export async function createBrand(
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  const validation = validateBrandData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name } = validation.data;

  const supabase = await createClient();

  const { error } = await supabase.from('brands').insert({
    name,
  });

  if (error) {
    console.error('Ошибка создания бренда в БД:', error);

    if (error.code === '23505') {
      return 'duplicate_brand';
    }
    if (error.code === '23514') {
      return 'invalid_name_format';
    }

    return 'database_error';
  }

  revalidatePath(ROUTE_BRANDS);
  redirect(ROUTE_BRANDS);
}
