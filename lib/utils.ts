import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Размеры текста из @theme в app/globals.css должны объединяться отдельно от цветов.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-sm',
        'display-sm-mobile',
        'headline-lg',
        'headline-md',
        'title-md',
        'body-md',
        'body-sm',
        'label-lg',
        'label-sm',
        'mono-sm',
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
