import {
  CATALOG_SEARCH_MAX_LENGTH,
  CATALOG_SEARCH_MAX_WORDS,
} from '@/lib/constants/catalog';
import { escapeIlikePattern } from '@/lib/helpers/escapeIlikePattern';

function quotedPattern(value: string) {
  const pattern = '%' + escapeIlikePattern(value) + '%';
  // PostgREST разбирает кавычки и обратные слеши до передачи шаблона в ILIKE.
  return '"' + pattern.replace(/[\\"]/g, '\\$&') + '"';
}

export function buildProductSearchFilter(rawQuery: string): string | null {
  const query = rawQuery.trim().slice(0, CATALOG_SEARCH_MAX_LENGTH);
  if (!query) return null;

  const nameConditions = query
    .split(/\s+/)
    .slice(0, CATALOG_SEARCH_MAX_WORDS)
    .map((word) => 'name.ilike.' + quotedPattern(word));

  return (
    'and(' + nameConditions.join(',') + '),sku.ilike.' + quotedPattern(query)
  );
}
