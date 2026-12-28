import { describe, expect, it } from 'vitest';
import { buildCategoryPath } from '@/lib/helpers/buildCategoryPath';
import { collectCategoryAndDescendantIds } from '@/lib/helpers/collectCategoryAndDescendantIds';

describe('Дерево категорий', () => {
  it('собирает потомков выбранной ветки и строит путь от корня', () => {
    const leaf = { id: 'leaf', name: 'Молотки', parent_id: 'branch' };
    const nodes = [
      leaf,
      { id: 'root', name: 'Инструменты', parent_id: null },
      { id: 'branch', name: 'Ручные', parent_id: 'root' },
      { id: 'sibling', name: 'Электрические', parent_id: 'root' },
      { id: 'child', name: 'Киянки', parent_id: 'leaf' },
    ];
    expect(collectCategoryAndDescendantIds('branch', nodes)).toEqual([
      'branch',
      'leaf',
      'child',
    ]);
    expect(
      buildCategoryPath(leaf, new Map(nodes.map((node) => [node.id, node])))
    ).toBe('Инструменты › Ручные › Молотки');
  });

  it('останавливается на цикле без повторов', () => {
    const first = { id: 'a', name: 'А', parent_id: 'b' };
    const second = { id: 'b', name: 'Б', parent_id: 'a' };
    expect(collectCategoryAndDescendantIds('a', [first, second])).toEqual([
      'a',
      'b',
    ]);
    expect(
      buildCategoryPath(
        first,
        new Map([
          ['a', first],
          ['b', second],
        ])
      )
    ).toBe('Б › А');
  });

  it('обрабатывает отсутствующего родителя', () => {
    const node = { id: 'a', name: 'Ключи', parent_id: 'missing' };
    expect(collectCategoryAndDescendantIds('missing', [node])).toEqual([]);
    expect(collectCategoryAndDescendantIds('a', [node])).toEqual(['a']);
    expect(buildCategoryPath(node, new Map([[node.id, node]]))).toBe('Ключи');
  });
});
