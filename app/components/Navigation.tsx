'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { AuthStatus } from './AuthStatus';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navigation() {
  const t = useTranslations('navigation');

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2" aria-label={t('home')}>
            <span className="text-xl font-bold">MyApp</span>
          </Link>

          <div className="hidden items-center space-x-6 md:flex">
            <Link href="/" className="text-sm font-medium transition-colors hover:text-primary" aria-label={t('home')}>
              {t('home')}
            </Link>
            <Link href="/about" className="text-sm font-medium transition-colors hover:text-primary" aria-label={t('about')}>
              {t('about')}
            </Link>
            <Link href="/docs" className="text-sm font-medium transition-colors hover:text-primary" aria-label={t('docs')}>
              {t('docs')}
            </Link>
            <Link href="/contact" className="text-sm font-medium transition-colors hover:text-primary" aria-label={t('contact')}>
              {t('contact')}
            </Link>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <AuthStatus />
        </div>
      </div>

      {/* Mobile menu */}
      <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col space-y-2">
            <Link href="/" className="py-2 text-sm font-medium transition-colors hover:text-primary" aria-label={t('home')}>
              {t('home')}
            </Link>
            <Link href="/about" className="py-2 text-sm font-medium transition-colors hover:text-primary" aria-label={t('about')}>
              {t('about')}
            </Link>
            <Link href="/docs" className="py-2 text-sm font-medium transition-colors hover:text-primary" aria-label={t('docs')}>
              {t('docs')}
            </Link>
            <Link href="/contact" className="py-2 text-sm font-medium transition-colors hover:text-primary" aria-label={t('contact')}>
              {t('contact')}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
