import { PRODUCT_UNIT_LABELS } from '@/lib/constants/productUnits';
import { formatPriceWithUnit } from '@/lib/helpers/formatPrice';
import type { ICatalogProductItem } from '@/lib/queries/getCatalogProducts';

interface ICatalogProductCard {
  product: ICatalogProductItem;
}

export default function CatalogProductCard({ product }: ICatalogProductCard) {
  const unitLabel = PRODUCT_UNIT_LABELS[product.unit];
  const priceLabel = formatPriceWithUnit(product.price, unitLabel);

  return (
    <li className="flex flex-col gap-2.5 rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-snug sm:text-lg">
            {product.name}
          </h2>
          {product.brandName && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {product.brandName}
            </p>
          )}
        </div>

        <p className="shrink-0 text-base font-semibold tabular-nums sm:text-lg">
          {priceLabel}
        </p>
      </div>

      {product.categoryPath && (
        <p className="text-xs text-muted-foreground sm:text-sm">
          {product.categoryPath}
        </p>
      )}

      <div className="pt-0.5">
        {product.locations.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {product.locations.map((loc) => (
              <li
                key={loc.id}
                className="rounded-md bg-muted px-2 py-0.5 text-xs sm:text-sm"
              >
                {loc.name}
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-xs text-muted-foreground sm:text-sm">
            Место не указано
          </span>
        )}
      </div>
    </li>
  );
}
