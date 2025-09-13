'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ContactPage() {
  const t = useTranslations('contact');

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
              <CardTitle>{t('form.title')}</CardTitle>
              <CardDescription>{t('form.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium">{t('form.name')}</label>
                    <p className="text-muted-foreground">{t('comingSoon')}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t('form.email')}</label>
                    <p className="text-muted-foreground">{t('comingSoon')}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">{t('form.subject')}</label>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">{t('form.message')}</label>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <Button disabled>{t('form.submit')}</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('info.title')}</CardTitle>
              <CardDescription>{t('info.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{t('info.email')}</h3>
                  <p className="text-muted-foreground">support@nextjs-starter-kit.com</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('info.responseTime')}</h3>
                  <p className="text-muted-foreground">{t('info.responseTimeValue')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('info.languages')}</h3>
                  <p className="text-muted-foreground">{t('info.languagesValue')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
