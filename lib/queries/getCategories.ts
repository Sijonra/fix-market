import { createClient } from '@/lib/supabase/server';

const PRODUCT_BATCH_SIZE = 1000;

export async function getCategories(search: string) {
  const supabase = await createClient();
  const {
    data: categories,
    count,
    error,
  } = await supabase
    .from('categories')
    .select('id, name, parent_id', { count: 'exact' })
    .order('name')
    .order('id');

  if (error || !categories || categories.length !== count) {
    return {
      data: null,
      error: error ?? new Error('Список категорий неполный'),
    };
  }

  const byId = new Map(categories.map((category) => [category.id, category]));
  const directCounts = new Map<string, number>();
  let loaded = 0;
  let expected: number | null = null;

  while (expected === null || loaded < expected) {
    const batch = await supabase
      .from('products')
      .select('category_id', { count: 'exact' })
      .order('id')
      .range(loaded, loaded + PRODUCT_BATCH_SIZE - 1);

    if (
      batch.error ||
      !batch.data ||
      batch.count === null ||
      (expected !== null && batch.count !== expected) ||
      loaded + batch.data.length > batch.count ||
      (batch.data.length === 0 && loaded < batch.count)
    ) {
      return {
        data: null,
        error: batch.error ?? new Error('Не удалось получить все товары'),
      };
    }

    expected = batch.count;
    loaded += batch.data.length;
    for (const { category_id } of batch.data) {
      directCounts.set(category_id, (directCounts.get(category_id) ?? 0) + 1);
    }
  }

  const totals = new Map<string, number>();
  for (const [id, quantity] of directCounts) {
    let current: string | null = id;
    const visited = new Set<string>();
    while (current) {
      const node = byId.get(current);
      if (!node || visited.has(current)) {
        return {
          data: null,
          error: new Error('Некорректное дерево категорий'),
        };
      }
      visited.add(current);
      totals.set(current, (totals.get(current) ?? 0) + quantity);
      current = node.parent_id;
    }
  }

  const term = search.toLocaleLowerCase('ru');
  const data = categories
    .filter(({ name }) => name.toLocaleLowerCase('ru').includes(term))
    .map(({ id, name, parent_id }) => ({
      id,
      name,
      parentName: parent_id ? byId.get(parent_id)?.name : null,
      productCount: totals.get(id) ?? 0,
    }));
  return { data, error: null };
}
