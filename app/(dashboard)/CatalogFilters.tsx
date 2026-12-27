'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CATALOG_PARAM_NAMES,
  CATALOG_SEARCH_MAX_LENGTH,
  CATALOG_SORT_LABELS,
  CATALOG_SORT_VALUES,
  type ICatalogFilters,
} from '@/lib/constants/catalog';
import { cn } from '@/lib/utils';

interface ICatalogFiltersProps {
  filters: ICatalogFilters;
  brands: { id: string; name: string }[];
  categories: { id: string; label: string }[];
  brandsFailed: boolean;
  categoriesFailed: boolean;
}

const selectClass =
  'min-h-11 w-full min-w-0 rounded-md border bg-card px-3 text-base md:text-body-md focus-visible:outline-2 focus-visible:outline-ring';

export default function CatalogFilters({
  filters,
  brands,
  categories,
  brandsFailed,
  categoriesFailed,
}: ICatalogFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const [brandId, setBrandId] = useState(filters.brandId ?? '');
  const [categoryId, setCategoryId] = useState(filters.categoryId ?? '');
  const activeCount = Number(Boolean(brandId)) + Number(Boolean(categoryId));

  return (
    <form method="get" className="mb-5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            name={CATALOG_PARAM_NAMES.q}
            aria-label="Поиск по названию или артикулу"
            placeholder="Название или артикул"
            defaultValue={filters.q}
            maxLength={CATALOG_SEARCH_MAX_LENGTH}
            className="h-12 bg-card pl-10"
          />
        </div>
        <Button type="submit" className="h-12 px-4 text-label-lg">
          Найти
        </Button>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11 self-start md:hidden"
        aria-expanded={expanded}
        aria-controls="catalog-filters"
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal aria-hidden="true" />
        Фильтры{activeCount > 0 && ` (${activeCount})`}
      </Button>
      <div
        id="catalog-filters"
        className={cn(
          'grid-cols-1 gap-3 rounded-lg border bg-card p-3 md:grid md:grid-cols-3 md:p-4',
          expanded ? 'grid' : 'hidden'
        )}
      >
        <label className="flex min-w-0 flex-col gap-1.5 text-label-sm text-muted-foreground">
          Бренд
          <select
            name={CATALOG_PARAM_NAMES.brand}
            value={brandId}
            onChange={(event) => setBrandId(event.target.value)}
            className={cn(selectClass, 'text-foreground')}
          >
            <option value="">Все бренды</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          {brandsFailed && (
            <span className="text-destructive">
              Не удалось загрузить список брендов
            </span>
          )}
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-label-sm text-muted-foreground">
          Категория
          <select
            name={CATALOG_PARAM_NAMES.category}
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={cn(selectClass, 'text-foreground')}
          >
            <option value="">Все категории</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          {categoriesFailed && (
            <span className="text-destructive">
              Не удалось загрузить список категорий
            </span>
          )}
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-label-sm text-muted-foreground">
          Сортировка
          <select
            name={CATALOG_PARAM_NAMES.sort}
            defaultValue={filters.sort}
            className={cn(selectClass, 'text-foreground')}
          >
            {CATALOG_SORT_VALUES.map((sort) => (
              <option key={sort} value={sort}>
                {CATALOG_SORT_LABELS[sort]}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" className="h-11 md:hidden">
          Применить
        </Button>
      </div>
    </form>
  );
}
