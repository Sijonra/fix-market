import { createClient } from '@/lib/supabase/server';
import { MAX_LOCATION_RESULTS } from '@/lib/constants/locations';
import { LOCATION_SEARCH_MAX_LENGTH } from '@/lib/constants/products';

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export async function searchAvailableProductLocations(
  query: string,
  productId: string
) {
  const supabase = await createClient();

  const { data: linkedRows, error: linkedError } = await supabase
    .from('product_locations')
    .select('location_id')
    .eq('product_id', productId);

  if (linkedError) {
    console.error(
      'Ошибка получения привязанных локаций для фильтрации:',
      linkedError
    );
    return { data: null, error: linkedError };
  }

  const linkedIds = (linkedRows ?? [])
    .map((row) => row.location_id)
    .filter((id): id is string => Boolean(id));

  const normalizedQuery =
    typeof query === 'string'
      ? query.trim().slice(0, LOCATION_SEARCH_MAX_LENGTH)
      : '';
  const escaped = escapeIlikePattern(normalizedQuery);
  const pattern = normalizedQuery ? `%${escaped}%` : '%';

  let locationsQuery = supabase
    .from('locations')
    .select('id, name')
    .ilike('name', pattern);

  if (linkedIds.length > 0) {
    const quotedIds = linkedIds.map((id) => `"${id}"`).join(',');
    locationsQuery = locationsQuery.not('id', 'in', `(${quotedIds})`);
  }

  const { data, error } = await locationsQuery
    .order('name', { ascending: true })
    .order('id', { ascending: true })
    .limit(MAX_LOCATION_RESULTS);

  if (error) {
    console.error('Ошибка поиска локаций для добавления:', error);
    return { data: null, error };
  }

  return { data, error: null };
}
