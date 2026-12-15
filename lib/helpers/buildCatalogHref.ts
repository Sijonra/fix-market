export function buildCatalogHref(options: {
  q?: string;
  page?: number;
}): string {
  const params = new URLSearchParams();
  const cleanQ = options.q?.trim() ?? '';

  if (cleanQ) {
    params.set('q', cleanQ);
  }

  if (options.page && options.page > 1) {
    params.set('page', String(options.page));
  }

  const query = params.toString();
  return query ? `/?${query}` : '/';
}
