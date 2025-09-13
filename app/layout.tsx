// app/layout.tsx
import './globals.css';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { headers } from 'next/headers';
import { SessionProvider } from 'next-auth/react';
import { NextIntlClientProvider } from 'next-intl';

import { Navigation } from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'MyApp - A Modern Web Application',
  description: 'A modern web application built with Next.js, TypeScript, and Tailwind CSS',
};

const inter = Inter({ subsets: ['latin'] });

/**
 * Get locale from custom middleware header
 */
async function getLocaleFromHeaders() {
  const headersList = await headers();
  return headersList.get('x-next-intl-locale') || 'en';
}

/**
 * Load messages for the detected locale
 */
async function getMessages(locale: string) {
  try {
    return (await import(`../messages/${locale}.json`)).default;
  } catch {
    console.warn(`Messages for locale "${locale}" not found, falling back to English`);
    return (await import(`../messages/en.json`)).default;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocaleFromHeaders();
  const messages = await getMessages(locale);

  return (
    <html lang={locale}>
      <body className={inter.className}>
        <SessionProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Navigation />
            {children}
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
