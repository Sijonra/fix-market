import { createClient } from '@/lib/supabase/server';
import type { IProductCategoryOption } from '@/lib/types/productTypes';

interface ICategoryNode {
  id: string;
  name: string;
  parent_id: string | null;
}

export async function getProductCategoryOptions() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, parent_id')
    .order('name', { ascending: true });

  if (error) {
    console.error(error);
    return { data: null, error };
  }

  const rows = (data ?? []) as ICategoryNode[];
  const byId = new Map<string, ICategoryNode>(rows.map((row) => [row.id, row]));

  const buildLabel = (row: ICategoryNode): string => {
    const parts: string[] = [row.name];
    const visited = new Set<string>([row.id]);
    let currentParentId = row.parent_id;

    while (currentParentId && !visited.has(currentParentId)) {
      visited.add(currentParentId);
      const parent = byId.get(currentParentId);
      if (!parent) {
        break;
      }
      parts.unshift(parent.name);
      currentParentId = parent.parent_id;
    }

    return parts.join(' › ');
  };

  const options: IProductCategoryOption[] = rows
    .map((row) => ({
      id: row.id,
      label: buildLabel(row),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'ru'));

  return { data: options, error: null };
}
