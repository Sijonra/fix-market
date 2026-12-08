import type { Database } from '@/lib/types/database';

export type ProductUnit = Database['public']['Enums']['product_unit'];

export const PRODUCT_UNIT_LABELS: Record<ProductUnit, string> = {
  pcs: 'шт',
  kg: 'кг',
  pack: 'уп',
  m: 'м',
  l: 'л',
};

export const PRODUCT_UNITS = Object.keys(PRODUCT_UNIT_LABELS) as ProductUnit[];
