'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { TErrorCode } from '@/lib/errors';
import { validateLocationData } from '@/lib/validation/validateName';
import { ROUTE_LOCATIONS } from '../constants/routes';

export async function createLocation(
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  const validation = validateLocationData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name } = validation.data;

  const supabase = await createClient();

  const { error } = await supabase.from('locations').insert({
    name,
  });

  if (error) {
    console.error('Ошибка создания локации в БД:', error);

    if (error.code === '23505') {
      return 'duplicate_location';
    }
    if (error.code === '23514') {
      return 'invalid_name_format';
    }

    return 'database_error';
  }

  revalidatePath(ROUTE_LOCATIONS);
  redirect(ROUTE_LOCATIONS);
}
