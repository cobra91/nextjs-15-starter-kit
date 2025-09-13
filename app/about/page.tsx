'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  const t = useTranslations('about');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold">{t('title')}</h1>
          <p className="text-xl text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('mission.title')}</CardTitle>
              <CardDescription>{t('mission.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{t('mission.content')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('why.title')}</CardTitle>
              <CardDescription>{t('why.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-primary"></span>
                  <span>{t('why.features.tracking')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-primary"></span>
                  <span>{t('why.features.optimization')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-primary"></span>
                  <span>{t('why.features.integration')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-primary"></span>
                  <span>{t('why.features.alerts')}</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('team.title')}</CardTitle>
              <CardDescription>{t('team.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{t('team.content')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('contact.title')}</CardTitle>
              <CardDescription>{t('contact.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Button asChild>
                  <Link href="/contact">{t('contact.buttons.contact')}</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/docs">{t('contact.buttons.documentation')}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
