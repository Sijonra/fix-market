import Link from 'next/link';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';

interface IBrandsForm {
  action: (formData: FormData) => void | Promise<void>;
  defaultName?: string;
  submitButtonText?: string;
}

export default function BrandsForm({
  action,
  defaultName = '',
  submitButtonText = 'Сохранить',
}: IBrandsForm) {
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name" className="text-label-lg">
          Название бренда
        </Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultName}
          placeholder="Например, Grohe"
          className="h-11 w-full text-base md:text-body-md"
          maxLength={BRAND_NAME_MAX_LENGTH}
          required
        />
      </div>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row-reverse">
        <Button type="submit" className="h-11 px-5 text-label-lg">
          {submitButtonText}
        </Button>
        <Button
          render={<Link href={ROUTE_BRANDS} />}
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
