'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { UUID_REGEX } from '@/lib/helpers/regex';
import type { TErrorCode } from '@/lib/errors';
import { redirectToError } from '@/lib/helpers/redirectToError';
import { validateLocationData } from '@/lib/validation/validateName';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';

export async function updateLocation(
  id: string,
  _previousError: TErrorCode | null,
  formData: FormData
): Promise<TErrorCode> {
  if (!UUID_REGEX.test(id)) {
    redirectToError(ROUTE_LOCATIONS, 'invalid_location_id');
  }

  const validation = validateLocationData(formData);
  if (!validation.ok) {
    return validation.error;
  }

  const { name } = validation.data;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('locations')
    .update({
      name,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Ошибка обновления локации в БД:', error);

    if (error.code === '23505') {
      return 'duplicate_location';
    }

    if (error.code === '23514') {
      return 'invalid_name_format';
    }

    return 'database_error';
  }

  if (!data) {
    redirectToError(ROUTE_LOCATIONS, 'location_not_found');
  }

  revalidatePath(ROUTE_LOCATIONS);
  redirect(ROUTE_LOCATIONS);
}
