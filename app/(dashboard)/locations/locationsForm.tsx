import {
  DirectoryForm,
  type IDirectoryFormProps,
} from '@/components/shared/DirectoryForm';
import { ROUTE_LOCATIONS } from '@/lib/constants/routes';
import { LOCATION_NAME_MAX_LENGTH } from '@/lib/constants/locations';

export default function LocationsForm(props: IDirectoryFormProps) {
  return (
    <DirectoryForm
      {...props}
      href={ROUTE_LOCATIONS}
      label="Название локации"
      placeholder="Например, Стеллаж 3, секция B"
      maxLength={LOCATION_NAME_MAX_LENGTH}
    />
  );
}
