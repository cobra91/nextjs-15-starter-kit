// /config/plans.ts
// Generic pricing plans for SaaS applications
export const PRICING_PLANS = {
  free: {
    name: 'Free',
    key: 'free',
    price: 0,
    apiCalls: 1000,
    storage: 100,
    features: ['Basic features', 'Community support'],
  },
  starter: {
    name: 'Starter',
    key: 'starter',
    price: 9,
    priceId: 'price_starter',
    apiCalls: 10000,
    storage: 1000,
    features: ['Enhanced features', 'Email support', 'Analytics'],
  },
  pro: {
    name: 'Professional',
    key: 'pro',
    price: 29,
    priceId: 'price_pro',
    apiCalls: 50000,
    storage: 5000,
    features: ['All features', 'Priority support', 'Advanced analytics'],
  },
  enterprise: {
    name: 'Enterprise',
    key: 'enterprise',
    price: 99,
    priceId: 'price_enterprise',
    apiCalls: 200000,
    storage: 20000,
    features: ['All features', '24/7 support', 'Custom integrations'],
  },
} as const;

export type PlanType = keyof typeof PRICING_PLANS;
