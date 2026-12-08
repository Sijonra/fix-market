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
  action: (formData: FormData) => void | Promise<void>;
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

  const defaultPrice =
    defaults?.price !== undefined && defaults?.price !== null
      ? String(defaults.price)
      : '';

  return (
    <form action={action} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name" className="text-base sm:text-lg">
          Название
        </Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaults?.name ?? ''}
          placeholder="Например, Пластиковая труба"
          className="h-12 text-base sm:text-lg"
          maxLength={PRODUCT_NAME_MAX_LENGTH}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="sku" className="text-base sm:text-lg">
          Артикул
        </Label>
        <Input
          id="sku"
          name="sku"
          defaultValue={defaults?.sku ?? ''}
          placeholder="Необязательно"
          className="h-12 text-base sm:text-lg"
          maxLength={PRODUCT_SKU_MAX_LENGTH}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-base sm:text-lg">
          Описание
        </Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description ?? ''}
          placeholder="Необязательно"
          className="min-h-24 text-base sm:text-lg"
          maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="categoryId" className="text-base sm:text-lg">
          Категория
        </Label>
        <Select
          name="categoryId"
          items={categoryItems}
          defaultValue={defaults?.categoryId ?? ''}
        >
          <SelectTrigger id="categoryId" className="h-12 text-base sm:text-lg">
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

      <div className="flex flex-col gap-2">
        <Label htmlFor="brandId" className="text-base sm:text-lg">
          Бренд
        </Label>
        <Select
          name="brandId"
          items={brandItems}
          defaultValue={defaults?.brandId ?? NO_BRAND_VALUE}
        >
          <SelectTrigger id="brandId" className="h-12 text-base sm:text-lg">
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

      <div className="flex flex-col gap-2">
        <Label htmlFor="price" className="text-base sm:text-lg">
          Цена
        </Label>
        <Input
          id="price"
          name="price"
          type="text"
          inputMode="decimal"
          defaultValue={defaultPrice}
          placeholder="Например, 1490.00"
          className="h-12 text-base sm:text-lg"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="unit" className="text-base sm:text-lg">
          Единица измерения
        </Label>
        <Select
          name="unit"
          items={unitItems}
          defaultValue={defaults?.unit ?? PRODUCT_UNITS[0]}
        >
          <SelectTrigger id="unit" className="h-12 text-base sm:text-lg">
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

      <label className="flex items-center gap-3 text-base sm:text-lg">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={defaults?.isActive ?? true}
          className="h-4 w-4 rounded border-input"
        />
        <span>Активен</span>
      </label>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <Button type="submit" className="h-12 px-8">
          {submitButtonText}
        </Button>
        <Button
          render={<Link href={ROUTE_PRODUCTS}></Link>}
          nativeButton={false}
          variant="outline"
          type="button"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
