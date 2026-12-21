export interface ICategoryTreeNode {
  id: string;
  parent_id: string | null;
}

export function collectCategoryAndDescendantIds(
  rootCategoryId: string | null,
  categories: readonly ICategoryTreeNode[]
): string[] {
  if (!rootCategoryId) {
    return [];
  }

  const existingIds = new Set<string>();
  const childrenByParent = new Map<string, string[]>();

  for (const node of categories) {
    existingIds.add(node.id);
    if (node.parent_id) {
      const siblings = childrenByParent.get(node.parent_id) ?? [];
      siblings.push(node.id);
      childrenByParent.set(node.parent_id, siblings);
    }
  }

  if (!existingIds.has(rootCategoryId)) {
    return [];
  }

  const visited = new Set<string>();
  const queue: string[] = [rootCategoryId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) {
      continue;
    }

    visited.add(currentId);
    const children = childrenByParent.get(currentId) ?? [];
    for (const childId of children) {
      if (!visited.has(childId)) {
        queue.push(childId);
      }
    }
  }

  return Array.from(visited);
}
