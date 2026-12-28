'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { TErrorCode } from '@/lib/errors';
import { validateCategoryFormData } from '../validation/validateCategory';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';

export async function createCategory(
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  const validation = validateCategoryFormData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name, parent_id } = validation.data;

  const supabase = await createClient();

  const { error } = await supabase.from('categories').insert({
    name,
    parent_id: parent_id,
  });

  if (error) {
    console.error('Ошибка создания категории в БД:', error);

    if (error.code === '23505') {
      return 'duplicate_category';
    }
    if (error.code === '23503') {
      return 'invalid_parent';
    }
    if (error.code === '23514') {
      return 'invalid_name_format';
    }

    return 'database_error';
  }

  revalidatePath(ROUTE_CATEGORIES);
  redirect(ROUTE_CATEGORIES);
}
