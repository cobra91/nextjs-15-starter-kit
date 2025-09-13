import enMessages from './en.json';
import esMessages from './es.json';
import frMessages from './fr.json';

export const locales = ['en', 'fr', 'es'] as const;
export type Locale = (typeof locales)[number];

export const messages = {
  en: enMessages,
  fr: frMessages,
  es: esMessages,
};

export const defaultLocale: Locale = 'en';

export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
    return segments[0] as Locale;
  }

  return defaultLocale;
}

export function getPathWithoutLocale(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
    return '/' + segments.slice(1).join('/');
  }

  return pathname;
}

// Next-intl configuration
const intlConfig = {
  locales,
  defaultLocale,
  messages,
};

export default intlConfig;
