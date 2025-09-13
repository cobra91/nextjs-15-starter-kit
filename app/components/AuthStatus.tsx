'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';

export function AuthStatus() {
  const { data: session, status } = useSession();
  const t = useTranslations('auth.status');

  if (status === 'loading') {
    return <div className="animate-pulse">{t('loading')}</div>;
  }

  if (session) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-gray-700" aria-live="polite">
          {t('welcome')} {session.user?.name || session.user?.email}
        </span>
        <button onClick={() => signOut()} className="font-medium text-blue-600 transition-colors hover:text-blue-800" aria-label={t('signOut')}>
          {t('signOut')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link href="/auth/signin" className="font-medium text-blue-600 transition-colors hover:text-blue-800" aria-label={t('signIn')}>
        {t('signIn')}
      </Link>
      <span aria-hidden="true">|</span>
      <Link href="/auth/signup" className="font-medium text-blue-600 transition-colors hover:text-blue-800" aria-label={t('signUp')}>
        {t('signUp')}
      </Link>
    </div>
  );
}
