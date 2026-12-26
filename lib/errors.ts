import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';
import { LOCATION_NAME_MAX_LENGTH } from '@/lib/constants/locations';
import { CATEGORY_NAME_MAX_LENGTH } from './constants/categories';
import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SKU_MAX_LENGTH,
} from './constants/products';

export const ERROR_MESSAGES = {
  // common
  invalid_name_format: 'Проверьте формат названия.',
  database_error: 'Не удалось сохранить данные. Попробуйте позже.',
  invalid_form: 'Заполните все обязательные поля формы.',

  // auth
  invalid_credentials: 'Неверный email или пароль.',
  missing_fields: 'Пожалуйста, заполните все поля.',

  // categories
  category_tree_unavailable:
    'Не удалось проверить дерево категорий. Попробуйте сохранить изменения позже.',
  invalid_name_length: `Название должно содержать от 1 до ${CATEGORY_NAME_MAX_LENGTH} символов.`,
  invalid_parent: 'Выбрана некорректная родительская категория.',
  duplicate_category:
    'Категория с таким названием уже существует в этом разделе.',
  invalid_category_id: 'Некорректная ссылка или категория не найдена.',
  category_not_found:
    'Выбранная категория больше не существует. Пожалуйста, выберите другую и попробуйте снова',

  // locations
  invalid_location_name_length: `Название локации должно содержать от 1 до ${LOCATION_NAME_MAX_LENGTH} символов.`,
  invalid_location_id: 'Некорректная ссылка или локация не найдена.',
  location_not_found:
    'Выбранная локация больше не существует. Пожалуйста, выберите другую и попробуйте снова',
  duplicate_location:
    'Локация с таким названием уже существует в этом разделе.',
  location_already_added: 'Такая локация уже добавлена',
  product_or_location_not_found: 'Не удалось найти товар или локацию',
  location_already_removed: 'Локация уже удалена',

  // brands
  invalid_brand_name_length: `Название бренда должно содержать от 1 до ${BRAND_NAME_MAX_LENGTH} символов.`,
  invalid_brand_id: 'Некорректная ссылка или бренд не найден.',
  brand_not_found:
    'Выбранный бренд больше не существует. Пожалуйста, выберите другой и попробуйте снова',
  duplicate_brand: 'Бренд с таким названием уже существует в этом разделе.',

  // products
  invalid_product_name_length: `Название товара должно содержать от 1 до ${PRODUCT_NAME_MAX_LENGTH} символов`,
  invalid_product_description_length: `Описание товара должно содержать от 1 до ${PRODUCT_DESCRIPTION_MAX_LENGTH} символов`,
  invalid_unit: 'Некорректная единица измерения',
  price_required: 'Укажите цену',
  invalid_price_format: 'Введите корректную цену',
  invalid_price_range: 'Недопустимая цена',
  invalid_product_sku_length: `Артикул должен содержать от 1 до ${PRODUCT_SKU_MAX_LENGTH} символов`,
  invalid_product_category: 'Выбрана неверная категория',
  invalid_product_brand: 'Выбран неверный бренд',
  duplicate_sku: 'Такой артикул уже существует',
  invalid_reference:
    'Не удалось сохранить товар. Проверьте выбранную категорию и бренд.',
  invalid_product_data: 'Неверные данные',
  invalid_product_id: 'Некорректная ссылка или товар не найден',
  product_not_found: 'Товар не найден',
} as const;

export type TErrorCode = keyof typeof ERROR_MESSAGES;

export function getErrorMessage(code?: string): string | null {
  if (!code) return null;

  if (Object.hasOwn(ERROR_MESSAGES, code)) {
    return ERROR_MESSAGES[code as TErrorCode];
  }

  return 'Произошла неизвестная ошибка.';
}
