'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { UUID_REGEX } from '@/lib/helpers/regex';
import type { TErrorCode } from '@/lib/errors';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { validateBrandData } from '@/lib/validation/validateName';
import { ROUTE_BRANDS } from '@/lib/constants/routes';

export async function updateBrand(
  id: string,
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  if (!UUID_REGEX.test(id)) {
    redirectToError(ROUTE_BRANDS, 'invalid_brand_id');
  }

  const validation = validateBrandData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name } = validation.data;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('brands')
    .update({
      name,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Ошибка обновления бренда в БД:', error);

    if (error.code === '23505') {
      return 'duplicate_brand';
    }

    if (error.code === '23514') {
      return 'invalid_name_format';
    }

    return 'database_error';
  }

  if (!data) {
    redirectToError(ROUTE_BRANDS, 'brand_not_found');
  }

  revalidatePath(ROUTE_BRANDS);
  redirect(ROUTE_BRANDS);
}
