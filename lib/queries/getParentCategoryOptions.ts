import { collectCategoryAndDescendantIds } from '@/lib/helpers/collectCategoryAndDescendantIds';
import { createClient } from '@/lib/supabase/server';

export async function getParentCategoryOptions(excludeId?: string) {
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from('categories')
    .select('id, name, parent_id', { count: 'exact' })
    .order('name', { ascending: true });

  if (error) {
    console.error(error);
    return { data: null, error };
  }

  if (!data || data.length !== count) {
    return {
      data: null,
      error: new Error('Список категорий загружен не полностью'),
    };
  }

  const excludedIds = new Set(
    collectCategoryAndDescendantIds(excludeId?.toLowerCase() ?? null, data)
  );
  const options = data.filter((category) => !excludedIds.has(category.id));

  return { data: options, error: null };
}
