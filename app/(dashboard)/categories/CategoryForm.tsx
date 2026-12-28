'use client';

import { useState } from 'react';
import {
  DirectoryForm,
  type IDirectoryFormProps,
} from '@/components/shared/DirectoryForm';
import { ROUTE_CATEGORIES } from '@/lib/constants/routes';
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

interface ICategoryForm extends IDirectoryFormProps {
  defaultParentId?: string | null;
  parentOptions: ParentOption[];
}

export default function CategoryForm({
  defaultParentId,
  parentOptions,
  ...props
}: ICategoryForm) {
  const [parentId, setParentId] = useState(defaultParentId ?? NO_PARENT_VALUE);
  const selectItems = [
    { value: NO_PARENT_VALUE, label: 'Без родительской категории' },
    ...parentOptions.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  return (
    <DirectoryForm
      {...props}
      href={ROUTE_CATEGORIES}
      label="Название категории"
      placeholder="Например, Смесители"
      maxLength={CATEGORY_NAME_MAX_LENGTH}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="parentId" className="text-label-lg">
          Родительская категория
        </Label>
        <Select
          name="parentId"
          items={selectItems}
          value={parentId}
          onValueChange={(value) => setParentId(value ?? NO_PARENT_VALUE)}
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
    </DirectoryForm>
  );
}
