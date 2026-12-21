const rubPriceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(price: number | string): string {
  const numericPrice = typeof price === 'number' ? price : Number(price);
  return rubPriceFormatter.format(numericPrice);
}

export function formatPriceWithUnit(
  price: number | string,
  unitLabel: string
): string {
  return `${formatPrice(price)} / ${unitLabel}`;
}
