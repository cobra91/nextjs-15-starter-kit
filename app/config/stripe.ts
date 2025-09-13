// app/config/stripe.ts
import Stripe from 'stripe';

import { BillingProvider } from '@/interfaces/billing';
import { log } from '@/utils/logger';

// Stripe configuration
export const stripeConfig = {
  publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  apiVersion: '2025-07-30.basil' as const,
};

// Stripe instance on the server side (lazy initialization)
let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    if (!stripeConfig.secretKey) {
      throw new Error('Stripe is not configured. STRIPE_SECRET_KEY is missing.');
    }
    stripeInstance = new Stripe(stripeConfig.secretKey, {
      apiVersion: stripeConfig.apiVersion,
    });
  }
  return stripeInstance;
}

export const stripe = getStripe();

// Available payment providers
export const paymentProviders: BillingProvider[] = [
  {
    name: 'github',
    displayName: 'GitHub Sponsors',
    icon: '💖',
    description: 'Support open source development through GitHub',
  },
  {
    name: 'stripe',
    displayName: 'Stripe',
    icon: '💳',
    description: 'Secure payment by credit card',
  },
];

// Stripe billing portal configuration
export const stripePortalConfig = {
  business_profile: {
    headline: 'Manage your Chat LLM subscription',
  },
  features: {
    payment_method_update: {
      enabled: true,
    },
    subscription_cancel: {
      enabled: true,
      mode: 'at_period_end' as const,
    },
    subscription_pause: {
      enabled: false,
    },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ['price'] as const,
    },
    invoice_history: {
      enabled: true,
    },
  },
  default_return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/billing`,
};

// Validation of the configuration
export function validateStripeConfig(): boolean {
  const requiredEnvVars = ['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      log.error('STRIPE', `Missing required environment variable: ${envVar}`);
      return false;
    }
  }

  return true;
}

// Stripe utilities
export const stripeUtils = {
  /**
   * Format an amount in cents for Stripe
   */
  formatAmountForStripe(amount: number): number {
    return Math.round(amount * 100);
  },

  /**
   * Format an amount from Stripe (cents) to a normal amount
   */
  formatAmountFromStripe(amount: number): number {
    return amount / 100;
  },

  /**
   * Generate a dynamic price for Stripe
   */
  async createDynamicPrice(
    amount: number,
    currency: string = 'usd',
    interval: 'month' | 'year' = 'month',
    productName: string,
    productDescription?: string
  ): Promise<Stripe.Price> {
    return await stripe.prices.create({
      currency,
      unit_amount: stripeUtils.formatAmountForStripe(amount),
      recurring: {
        interval,
      },
      product_data: {
        name: productName,
        ...(productDescription && { metadata: { description: productDescription } }),
      },
    });
  },

  /**
   * Retrieve or create a Stripe customer
   */
  async findOrCreateCustomer(email: string, name?: string): Promise<Stripe.Customer> {
    // Search for an existing customer
    const existingCustomers = await stripe.customers.list({
      email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0];
    }

    // Create a new customer
    return await stripe.customers.create({
      email,
      name,
    });
  },
};

export default stripe;
