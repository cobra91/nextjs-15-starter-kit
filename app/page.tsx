'use client';

import { useTranslations } from 'next-intl';

export default function Home() {
  const heroT = useTranslations('hero');
  const featuresT = useTranslations('features');
  const pricingT = useTranslations('pricing');
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="relative py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-6 text-5xl font-bold tracking-tight text-foreground sm:text-6xl">{heroT('title')}</h1>
            <p className="mx-auto mb-8 max-w-2xl text-xl text-muted-foreground">{heroT('subtitle')}</p>
            <div className="mx-auto flex max-w-md flex-col gap-4 sm:flex-row">
              <div className="flex-1 rounded-lg border bg-card p-6 shadow-sm">
                <h3 className="mb-2 text-lg font-semibold">{pricingT('selfHosted.title')}</h3>
                <p className="text-muted-foreground">
                  {pricingT('selfHosted.description')}: <span className="font-bold text-primary">$199</span>
                </p>
              </div>
              <div className="flex-1 rounded-lg border bg-card p-6 shadow-sm">
                <h3 className="mb-2 text-lg font-semibold">{pricingT('cloudHosted.title')}</h3>
                <p className="text-muted-foreground">
                  {pricingT('cloudHosted.description')}: <span className="font-bold text-primary">$49/mois</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="group rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md">
              <h2 className="mb-3 text-xl font-semibold">{featuresT('openaiSupport.title')}</h2>
              <p className="text-muted-foreground">{featuresT('openaiSupport.description')}</p>
            </div>

            <div className="group rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md">
              <h2 className="mb-3 text-xl font-semibold">{featuresT('userTracking.title')}</h2>
              <p className="text-muted-foreground">{featuresT('userTracking.description')}</p>
            </div>

            <div className="group rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md">
              <h2 className="mb-3 text-xl font-semibold">{featuresT('adminDashboard.title')}</h2>
              <p className="text-muted-foreground">{featuresT('adminDashboard.description')}</p>
            </div>

            <div className="group rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md">
              <h2 className="mb-3 text-xl font-semibold">{featuresT('easyIntegration.title')}</h2>
              <p className="text-muted-foreground">{featuresT('easyIntegration.description')}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
