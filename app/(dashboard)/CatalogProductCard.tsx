import { MapPin, MapPinOff } from 'lucide-react';
import { PRODUCT_UNIT_LABELS } from '@/lib/constants/productUnits';
import { formatPriceWithUnit } from '@/lib/helpers/formatPrice';
import type { ICatalogProductItem } from '@/lib/queries/getCatalogProducts';

interface ICatalogProductCard {
  product: ICatalogProductItem;
}

export default function CatalogProductCard({ product }: ICatalogProductCard) {
  const unitLabel = PRODUCT_UNIT_LABELS[product.unit];
  const priceLabel = formatPriceWithUnit(product.price, unitLabel);

  const details = [product.brandName, product.categoryPath]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="flex min-w-0 flex-col gap-2.5 rounded-lg border bg-card p-4 text-card-foreground [overflow-wrap:anywhere]">
      <h2 className="text-title-md">{product.name}</h2>
      {details && (
        <p className="text-body-sm text-muted-foreground">{details}</p>
      )}
      {product.locations.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {product.locations.map((loc) => (
            <li
              key={loc.id}
              className="flex max-w-full items-center gap-1.5 rounded-md bg-accent px-2.5 py-1.5 text-label-lg text-accent-foreground"
            >
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {loc.name}
            </li>
          ))}
        </ul>
      ) : (
        <span className="flex items-center gap-1.5 self-start rounded-md bg-muted px-2.5 py-1.5 text-label-sm text-muted-foreground">
          <MapPinOff className="size-4 shrink-0" aria-hidden="true" />
          Место не указано
        </span>
      )}
      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 border-t pt-2.5">
        <span className="text-title-md tabular-nums">{priceLabel}</span>
        {product.sku && (
          <span className="font-mono text-mono-sm text-muted-foreground">
            {product.sku}
          </span>
        )}
      </div>
    </li>
  );
}
