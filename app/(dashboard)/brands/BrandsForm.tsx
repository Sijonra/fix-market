import {
  DirectoryForm,
  type IDirectoryFormProps,
} from '@/components/shared/DirectoryForm';
import { ROUTE_BRANDS } from '@/lib/constants/routes';
import { BRAND_NAME_MAX_LENGTH } from '@/lib/constants/brands';

export default function BrandsForm(props: IDirectoryFormProps) {
  return (
    <DirectoryForm
      {...props}
      href={ROUTE_BRANDS}
      label="Название бренда"
      placeholder="Например, Grohe"
      maxLength={BRAND_NAME_MAX_LENGTH}
    />
  );
}
