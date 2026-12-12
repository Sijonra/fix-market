import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addProductLocation } from '@/lib/actions/addProductLocation';
import { removeProductLocation } from '@/lib/actions/removeProductLocation';
import { MAX_LOCATION_RESULTS } from '@/lib/constants/locations';
import { LOCATION_SEARCH_MAX_LENGTH } from '@/lib/constants/products';
import type { IProductLocationItem } from '@/lib/queries/getProductLocationsById';

interface IProductLocationsManager {
  productId: string;
  searchQuery: string;
  linkedLocations: IProductLocationItem[];
  availableLocations: IProductLocationItem[];
  linkedError?: boolean;
  searchError?: boolean;
}

export default function ProductLocationsManager({
  productId,
  searchQuery,
  linkedLocations,
  availableLocations,
  linkedError = false,
  searchError = false,
}: IProductLocationsManager) {
  const isCappedByLimit = availableLocations.length === MAX_LOCATION_RESULTS;

  return (
    <section
      aria-labelledby="product-locations-heading"
      className="mt-8 flex flex-col gap-6 rounded-xl border bg-card p-5 sm:p-8"
    >
      <div>
        <h2
          id="product-locations-heading"
          className="text-xl font-semibold tracking-tight sm:text-2xl"
        >
          Локации товара
        </h2>

        {linkedError ? (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:text-base"
          >
            Не удалось загрузить привязанные локации. Попробуйте обновить
            страницу.
          </p>
        ) : linkedLocations.length > 0 ? (
          <>
            <ul className="mt-4 divide-y rounded-lg border">
              {linkedLocations.map((location) => {
                const removeAction = removeProductLocation.bind(
                  null,
                  productId,
                  location.id
                );

                return (
                  <li
                    key={location.id}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <span className="text-base">{location.name}</span>
                    <form action={removeAction}>
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        aria-label={`Убрать локацию «${location.name}»`}
                      >
                        Убрать
                      </Button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Место не указано
          </p>
        )}
      </div>

      <div className="border-t pt-6">
        <form
          method="get"
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="location-query" className="text-base">
              Поиск локаций для добавления
            </Label>
            <Input
              id="location-query"
              name="locationQuery"
              type="search"
              maxLength={LOCATION_SEARCH_MAX_LENGTH}
              defaultValue={searchQuery}
              placeholder="Например, Склад №1"
              className="h-11 text-base"
            />
          </div>
          <Button type="submit" variant="secondary" className="h-11 px-6">
            Найти
          </Button>
        </form>

        <div className="mt-4">
          {searchError ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:text-base"
            >
              Не удалось выполнить поиск локаций. Попробуйте ещё раз.
            </p>
          ) : availableLocations.length > 0 ? (
            <>
              {isCappedByLimit && (
                <p className="mb-2 text-xs text-muted-foreground sm:text-sm">
                  Показаны первые {MAX_LOCATION_RESULTS}, уточните запрос.
                </p>
              )}
              <ul className="divide-y rounded-lg border">
                {availableLocations.map((location) => {
                  const addAction = addProductLocation.bind(
                    null,
                    productId,
                    location.id
                  );

                  return (
                    <li
                      key={location.id}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <span className="text-base">{location.name}</span>
                      <form action={addAction}>
                        <Button
                          type="submit"
                          size="sm"
                          aria-label={`Добавить локацию «${location.name}»`}
                        >
                          Добавить
                        </Button>
                      </form>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted-foreground sm:text-base">
              Ничего не найдено
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
