// components/LanguageSwitcher.tsx
'use client';

import { Languages } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

const getLanguages = (langT: (key: string) => string) => ({
  fr: { name: langT('french'), flag: '🇫🇷', short: 'FR' },
  en: { name: langT('english'), flag: '🇺🇸', short: 'EN' },
  es: { name: langT('spanish'), flag: '🇪🇸', short: 'ES' },
});

type Locale = 'fr' | 'en' | 'es';

export function LanguageSwitcher() {
  const t = useTranslations('ui.aria');
  const langT = useTranslations('languageSwitcher');
  const [mounted, setMounted] = useState(false);
  const [currentLocale, setCurrentLocale] = useState<Locale>('fr');

  // Wait for component to mount to avoid hydration errors
  useEffect(() => {
    setMounted(true);

    // Get current locale from cookie
    const cookieLocale = document.cookie
      .split('; ')
      .find(row => row.startsWith('locale='))
      ?.split('=')[1] as Locale;

    if (cookieLocale && ['fr', 'en', 'es'].includes(cookieLocale)) {
      setCurrentLocale(cookieLocale);
    }
  }, []);

  const switchLanguage = () => {
    // Cycle through languages: fr → en → es → fr
    const languageOrder: Locale[] = ['fr', 'en', 'es'];
    const currentIndex = languageOrder.indexOf(currentLocale);
    const nextIndex = (currentIndex + 1) % languageOrder.length;
    const newLocale = languageOrder[nextIndex];

    // Update cookie
    document.cookie = `locale=${newLocale}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=lax`;

    // Update state
    setCurrentLocale(newLocale);

    // Force reload to apply new locale
    window.location.reload();
  };

  // Don't render anything until component is mounted on client-side
  if (!mounted) {
    return null;
  }

  const languages = getLanguages(langT);
  const currentLang = languages[currentLocale];
  const languageOrder: Locale[] = ['fr', 'en', 'es'];
  const currentIndex = languageOrder.indexOf(currentLocale);
  const nextIndex = (currentIndex + 1) % languageOrder.length;
  const nextLang = languages[languageOrder[nextIndex]];

  return (
    <button
      onClick={switchLanguage}
      className="hover:bg-input-bg text-text-light-secondary dark:text-text-dark-secondary flex items-center gap-1 rounded p-2 transition-colors hover:text-primary"
      aria-label={t('switchLanguage')}
      title={`${currentLang.name} → ${nextLang.name}`}>
      <Languages size={16} />
      <span className="text-xs font-medium">{currentLang.short}</span>
    </button>
  );
}
