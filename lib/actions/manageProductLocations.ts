'use server';

import { revalidatePath } from 'next/cache';
import {
  ROUTE_CATALOG,
  ROUTE_LOCATIONS,
  productEditRoute,
} from '@/lib/constants/routes';
import { addProductLocation } from '@/lib/actions/addProductLocation';
import { removeProductLocation } from '@/lib/actions/removeProductLocation';
import { LOCATION_SEARCH_MAX_LENGTH } from '@/lib/constants/products';
import type { TErrorCode } from '@/lib/errors';
import { UUID_REGEX } from '@/lib/helpers/regex';
import {
  getProductLocationsById,
  type IProductLocationItem,
} from '@/lib/queries/getProductLocationsById';
import { searchAvailableProductLocations } from '@/lib/queries/searchAvailableProductLocations';

export interface IProductLocationsState {
  linked: IProductLocationItem[] | null;
  available: IProductLocationItem[] | null;
  error: TErrorCode | null;
}

export async function manageProductLocations(
  productId: string,
  previous: IProductLocationsState,
  formData: FormData
): Promise<IProductLocationsState> {
  if (!UUID_REGEX.test(productId))
    return { ...previous, error: 'invalid_product_id' };

  const rawQuery = formData.get('locationQuery');
  const query =
    typeof rawQuery === 'string'
      ? rawQuery.trim().slice(0, LOCATION_SEARCH_MAX_LENGTH)
      : '';
  const add = formData.get('add');
  const remove = formData.get('remove');
  let error: TErrorCode | null = null;

  if (typeof add === 'string' && remove === null) {
    error = await addProductLocation(productId, add);
  } else if (typeof remove === 'string' && add === null) {
    error = await removeProductLocation(productId, remove);
  } else if (add !== null || remove !== null) {
    return { ...previous, error: 'invalid_form' };
  }

  if (!error && (add !== null || remove !== null)) {
    revalidatePath(productEditRoute(productId));
    revalidatePath(ROUTE_CATALOG);
    revalidatePath(ROUTE_LOCATIONS);
  }

  const [linked, available] = await Promise.all([
    getProductLocationsById(productId),
    searchAvailableProductLocations(query, productId),
  ]);

  return { linked: linked.data, available: available.data, error };
}
