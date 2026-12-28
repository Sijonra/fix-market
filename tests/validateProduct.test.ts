import { describe, expect, it } from 'vitest';
import { validateProductData } from '@/lib/validation/validateProduct';

function validatePrice(price: string) {
  const form = new FormData();
  form.set('name', 'Молоток');
  form.set('categoryId', '00000000-0000-4000-8000-000000000001');
  form.set('brandId', 'none');
  form.set('unit', 'pcs');
  form.set('price', price);
  return validateProductData(form);
}

describe('validateProductData', () => {
  it.each([
    ['0', 0],
    ['1000000', 1_000_000],
    [' 12,50 ', 12.5],
    ['12.50', 12.5],
  ])('принимает цену "%s"', (input, price) => {
    expect(validatePrice(input)).toMatchObject({ ok: true, data: { price } });
  });

  it('отклоняет цену на копейку выше максимума', () => {
    expect(validatePrice('1000000.01')).toEqual({
      ok: false,
      error: 'invalid_price_range',
    });
  });

  it.each(['', '   '])('требует цену при вводе "%s"', (input) => {
    expect(validatePrice(input)).toEqual({
      ok: false,
      error: 'price_required',
    });
  });

  it.each(['-1', '1.234', '1e3', '12 руб.'])(
    'отклоняет формат "%s"',
    (input) => {
      expect(validatePrice(input)).toEqual({
        ok: false,
        error: 'invalid_price_format',
      });
    }
  );
});
