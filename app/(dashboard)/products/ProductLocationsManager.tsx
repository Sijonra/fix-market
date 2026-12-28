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
      className="flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4 sm:p-6"
    >
      <div>
        <h2 id="product-locations-heading" className="text-headline-md">
          Локации товара
        </h2>
        <p className="mt-1 text-body-sm text-muted-foreground">
          Где товар лежит в торговом зале и на складе
        </p>

        {linkedError ? (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-body-sm text-destructive"
          >
            Не удалось загрузить привязанные локации. Попробуйте обновить
            страницу.
          </p>
        ) : linkedLocations.length > 0 ? (
          <>
            <ul className="mt-4 space-y-2">
              {linkedLocations.map((location) => {
                const removeAction = removeProductLocation.bind(
                  null,
                  productId,
                  location.id
                );

                return (
                  <li
                    key={location.id}
                    className="flex items-center justify-between gap-2 rounded-lg border bg-accent p-3 text-accent-foreground"
                  >
                    <span className="min-w-0 text-label-lg [overflow-wrap:anywhere]">
                      {location.name}
                    </span>
                    <form action={removeAction}>
                      <Button
                        type="submit"
                        variant="outline"
                        className="h-11 px-3 text-label-sm"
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
          <p className="mt-3 text-body-sm text-muted-foreground">
            Место не указано
          </p>
        )}
      </div>

      <div className="border-t pt-4">
        <form
          method="get"
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Label htmlFor="location-query" className="text-label-lg">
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
              className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-body-sm text-destructive"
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
                      className="flex items-center justify-between gap-2 rounded-lg border p-3"
                    >
                      <span className="min-w-0 text-label-lg [overflow-wrap:anywhere]">
                        {location.name}
                      </span>
                      <form action={addAction}>
                        <Button
                          type="submit"
                          className="h-11 px-3 text-label-sm"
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
            <p className="text-body-sm text-muted-foreground">
              Ничего не найдено
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
