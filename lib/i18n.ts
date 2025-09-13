// lib/i18n.ts
import { headers } from 'next/headers';

import { defaultLocale, Locale } from '../messages';

/**
 * Get current locale in Server Components
 */
export async function getCurrentLocale(): Promise<Locale> {
  const headersList = await headers();
  return (headersList.get('x-next-intl-locale') as Locale) || defaultLocale;
}

/**
 * Get current locale in Client Components
 */
export function getCurrentLocaleClient(): Locale {
  if (typeof window !== 'undefined') {
    return (
      (document.cookie
        .split('; ')
        .find(row => row.startsWith('locale='))
        ?.split('=')[1] as Locale) || defaultLocale
    );
  }
  return defaultLocale;
}
