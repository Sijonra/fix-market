'use client';

import { useActionState, useState } from 'react';
import { ErrorBanner } from '@/components/shared/ErrorBanner';
import { getErrorMessage, type TErrorCode } from '@/lib/errors';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PRODUCT_UNIT_LABELS,
  PRODUCT_UNITS,
  type ProductUnit,
} from '@/lib/constants/productUnits';
import { ROUTE_PRODUCTS } from '@/lib/constants/routes';
import {
  NO_BRAND_VALUE,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SKU_MAX_LENGTH,
} from '@/lib/constants/products';
import { Textarea } from '@/components/ui/textarea';
import type { IProductCategoryOption } from '@/lib/types/productTypes';

export interface SelectOption {
  id: string;
  name: string;
}

export interface ProductFormDefaults {
  name?: string;
  description?: string | null;
  sku?: string | null;
  categoryId?: string;
  brandId?: string | null;
  unit?: ProductUnit;
  price?: string | number;
  isActive?: boolean;
}

interface IProductForm {
  action: (
    previousError: TErrorCode | null,
    formData: FormData
  ) => Promise<TErrorCode>;
  categoryOptions: IProductCategoryOption[];
  brandOptions: SelectOption[];
  defaults?: ProductFormDefaults;
  submitButtonText?: string;
}

export default function ProductForm({
  action,
  categoryOptions,
  brandOptions,
  defaults,
  submitButtonText = 'Сохранить',
}: IProductForm) {
  const categoryItems = categoryOptions.map((category) => ({
    value: category.id,
    label: category.label,
  }));

  const brandItems = [
    { value: NO_BRAND_VALUE, label: 'Без бренда' },
    ...brandOptions.map((brand) => ({
      value: brand.id,
      label: brand.name,
    })),
  ];

  const unitItems = PRODUCT_UNITS.map((unit) => ({
    value: unit,
    label: PRODUCT_UNIT_LABELS[unit],
  }));

  const [error, formAction, pending] = useActionState(action, null);
  const [fields, setFields] = useState({
    name: defaults?.name ?? '',
    sku: defaults?.sku ?? '',
    description: defaults?.description ?? '',
    categoryId: defaults?.categoryId ?? '',
    brandId: defaults?.brandId ?? NO_BRAND_VALUE,
    price: String(defaults?.price ?? ''),
    unit: defaults?.unit ?? PRODUCT_UNITS[0],
    isActive: defaults?.isActive ?? true,
  });

  function changeField<K extends keyof typeof fields>(
    key: K,
    value: (typeof fields)[K]
  ) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  return (
    <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {error && (
        <div className="sm:col-span-2">
          <ErrorBanner message={getErrorMessage(error)} />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="name" className="text-label-lg">
          Название товара
        </Label>
        <Input
          id="name"
          name="name"
          value={fields.name}
          onChange={(event) => changeField('name', event.target.value)}
          placeholder="Например, Пластиковая труба"
          className="min-h-11 w-full text-base md:text-body-md"
          maxLength={PRODUCT_NAME_MAX_LENGTH}
          required
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="sku" className="text-label-lg">
          Артикул (SKU)
        </Label>
        <Input
          id="sku"
          name="sku"
          value={fields.sku}
          onChange={(event) => changeField('sku', event.target.value)}
          placeholder="Необязательно"
          className="min-h-11 w-full text-base md:text-body-md"
          maxLength={PRODUCT_SKU_MAX_LENGTH}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="description" className="text-label-lg">
          Описание
        </Label>
        <Textarea
          id="description"
          name="description"
          value={fields.description}
          onChange={(event) => changeField('description', event.target.value)}
          placeholder="Необязательно"
          className="min-h-24 text-base md:text-body-md"
          maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="categoryId" className="text-label-lg">
          Категория
        </Label>
        <Select
          name="categoryId"
          items={categoryItems}
          value={fields.categoryId}
          onValueChange={(value) => changeField('categoryId', value ?? '')}
        >
          <SelectTrigger
            id="categoryId"
            className="min-h-11 w-full text-base md:text-body-md"
          >
            <SelectValue placeholder="Выберите категорию" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Категории</SelectLabel>
              {categoryItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="brandId" className="text-label-lg">
          Бренд
        </Label>
        <Select
          name="brandId"
          items={brandItems}
          value={fields.brandId}
          onValueChange={(value) => changeField('brandId', value ?? '')}
        >
          <SelectTrigger
            id="brandId"
            className="min-h-11 w-full text-base md:text-body-md"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Бренды</SelectLabel>
              {brandItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="price" className="text-label-lg">
          Цена (₽)
        </Label>
        <Input
          id="price"
          name="price"
          type="text"
          inputMode="decimal"
          value={fields.price}
          onChange={(event) => changeField('price', event.target.value)}
          placeholder="Например, 1490.00"
          className="min-h-11 w-full text-base md:text-body-md"
          required
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="unit" className="text-label-lg">
          Единица измерения
        </Label>
        <Select
          name="unit"
          items={unitItems}
          value={fields.unit}
          onValueChange={(value) => {
            if (value) changeField('unit', value);
          }}
        >
          <SelectTrigger
            id="unit"
            className="min-h-11 w-full text-base md:text-body-md"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Единицы измерения</SelectLabel>
              {unitItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <label className="flex min-h-11 items-center gap-3 text-label-lg sm:col-span-2">
        <input
          type="checkbox"
          name="isActive"
          checked={fields.isActive}
          ref={(input) => {
            // React сбрасывает форму после ответа действия, включая ошибки валидации.
            if (input) input.defaultChecked = fields.isActive;
          }}
          onChange={(event) => changeField('isActive', event.target.checked)}
          className="size-5 accent-primary"
        />
        <span>Активен в каталоге</span>
      </label>

      <div className="flex flex-col gap-3 border-t pt-4 sm:col-span-2 sm:flex-row-reverse">
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="h-11 px-5 text-label-lg"
        >
          {pending ? 'Сохраняем…' : submitButtonText}
        </Button>
        <Button
          render={<Link href={ROUTE_PRODUCTS} />}
          nativeButton={false}
          variant="outline"
          className="h-11 px-4 text-label-lg"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
