import Link from 'next/link';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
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
  CATEGORY_NAME_MAX_LENGTH,
  NO_PARENT_VALUE,
} from '@/lib/constants/categories';

interface ParentOption {
  id: string;
  name: string;
}

interface ICategoryForm {
  action: (formData: FormData) => void | Promise<void>;
  defaultName?: string;
  defaultParentId?: string | null;
  parentOptions: ParentOption[];
  submitButtonText?: string;
}

export default function CategoryForm({
  action,
  defaultName = '',
  defaultParentId = null,
  parentOptions,
  submitButtonText = 'Сохранить',
}: ICategoryForm) {
  const selectItems = [
    { value: NO_PARENT_VALUE, label: 'Без родительской категории' },
    ...parentOptions.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  const selectDefaultValue = defaultParentId ?? NO_PARENT_VALUE;

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name" className="text-label-lg">
          Название категории
        </Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultName}
          placeholder="Например, Смесители"
          className="h-11 w-full text-base md:text-body-md"
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="parentId" className="text-label-lg">
          Родительская категория
        </Label>
        <Select
          name="parentId"
          items={selectItems}
          defaultValue={selectDefaultValue}
        >
          <SelectTrigger
            id="parentId"
            className="min-h-11 w-full text-base md:text-body-md"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Категории</SelectLabel>
              {selectItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row-reverse">
        <Button type="submit" className="h-11 px-5 text-label-lg">
          {submitButtonText}
        </Button>
        <Button
          render={<Link href={ROUTE_CATEGORIES} />}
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
