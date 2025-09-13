'use client';

import { useTranslations } from 'next-intl';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DocsPage() {
  const t = useTranslations('docs');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold">{t('title')}</h1>
          <p className="text-xl text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('gettingStarted.title')}</CardTitle>
              <CardDescription>{t('gettingStarted.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{t('gettingStarted.installation')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('gettingStarted.configuration')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('gettingStarted.firstSteps')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('api.title')}</CardTitle>
              <CardDescription>{t('api.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{t('api.authentication')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('api.endpoints')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('api.rateLimiting')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('integrations.title')}</CardTitle>
              <CardDescription>{t('integrations.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{t('integrations.openai')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('integrations.claude')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('integrations.middleware')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('troubleshooting.title')}</CardTitle>
              <CardDescription>{t('troubleshooting.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{t('troubleshooting.commonIssues')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('troubleshooting.errorCodes')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
                <div>
                  <h3 className="font-semibold">{t('troubleshooting.performance')}</h3>
                  <p className="text-muted-foreground">{t('comingSoon')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
