// lib/i18n-utils.ts

import { useRouter } from 'next/router';
import { useLocale } from 'next-intl';

/**
 * Add locale parameter to URL if not default locale
 */
export function localizeUrl(path: string, locale: string): string {
  if (locale === 'en') return path;

  const url = new URL(path, 'http://localhost');
  url.searchParams.set('lang', locale);

  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Hook for localized navigation
 */
export function useLocalizedRouter() {
  const router = useRouter();
  const locale = useLocale();

  const push = (href: string) => {
    router.push(localizeUrl(href, locale));
  };

  return { push, locale };
}
