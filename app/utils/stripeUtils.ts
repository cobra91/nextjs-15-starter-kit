import Stripe from 'stripe';

export const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('Stripe not configured');
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-07-30.basil',
  });
};

export const createOrGetCustomer = async (stripe: Stripe, email: string, userId: string, name?: string) => {
  const existing = await stripe.customers.list({ email, limit: 1 });
  return existing.data[0] || (await stripe.customers.create({ email, name, metadata: { userId } }));
};
