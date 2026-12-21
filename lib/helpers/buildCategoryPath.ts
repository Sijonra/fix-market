export interface CategoryPathNode {
  id: string;
  name: string;
  parent_id: string | null;
}

export function buildCategoryPath(
  node: CategoryPathNode,
  byId: Map<string, CategoryPathNode>
): string {
  const parts: string[] = [node.name];
  const visited = new Set<string>([node.id]);
  let currentParentId = node.parent_id;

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
}
