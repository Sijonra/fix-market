'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getParentCategoryOptions } from '@/lib/queries/getParentCategoryOptions';
import { validateCategoryFormData } from '@/lib/validation/validateCategory';
import { UUID_REGEX } from '@/lib/helpers/regex';
import type { TErrorCode } from '@/lib/errors';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';

export async function updateCategory(
  id: string,
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  if (!UUID_REGEX.test(id)) {
    redirectToError(ROUTE_CATEGORIES, 'invalid_category_id');
  }

  const validation = validateCategoryFormData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name, parent_id } = validation.data;

  if (parent_id) {
    const { data: parents, error } = await getParentCategoryOptions(id);
    if (error || !parents) {
      return 'category_tree_unavailable';
    }

    if (!parents.some((parent) => parent.id === parent_id.toLowerCase())) {
      return 'invalid_parent';
    }
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .update({
      name,
      parent_id,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Ошибка обновления категории в БД:', error);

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

  if (!data) {
    redirectToError(ROUTE_CATEGORIES, 'category_not_found');
  }

  revalidatePath(ROUTE_CATEGORIES);
  redirect(ROUTE_CATEGORIES);
}
