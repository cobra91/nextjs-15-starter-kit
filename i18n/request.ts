// i18n/request.ts
import { headers } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { defaultLocale, locales } from '../messages';

export default getRequestConfig(async () => {
  // Get locale from middleware header
  const headersList = await headers();
  let locale = headersList.get('x-next-intl-locale') || defaultLocale;

  // Validate locale
  if (!locales.includes(locale as any)) {
    locale = defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
