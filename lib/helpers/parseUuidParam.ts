import { UUID_REGEX } from '@/lib/helpers/regex';

export function parseUuidParam(
  rawValue: string | string[] | undefined
): string | null {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const trimmed = rawValue.trim();
  if (!trimmed || !UUID_REGEX.test(trimmed)) {
    return null;
  }

  return trimmed;
}
