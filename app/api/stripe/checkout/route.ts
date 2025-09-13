// app/api/stripe/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';

import { PRICING_PLANS } from '@/config/plans';
import { getSessionWithDebugBypass } from '@/utils/authServerUtils';
import { handleError } from '@/utils/errorHandler';
import { log } from '@/utils/logger';
import { createOrGetCustomer, getStripe } from '@/utils/stripeUtils';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionWithDebugBypass(request);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planType, successUrl, cancelUrl } = await request.json();

    // Check if the plan exists
    const plan = PRICING_PLANS[planType as keyof typeof PRICING_PLANS];
    if (!plan) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Validate user email
    if (!session.user.email) {
      return NextResponse.json({ error: 'User email is required' }, { status: 400 });
    }

    // Create or retrieve the Stripe customer
    const stripe = getStripe();
    const customer = await createOrGetCustomer(stripe, session.user.email, session.user.id, session.user.name || undefined);

    // Create the checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${plan.name} Plan`,
              description: `${plan.apiCalls.toLocaleString()} API calls/month, ${plan.storage.toLocaleString()}MB storage`,
              metadata: {
                planType: planType,
              },
            },
            unit_amount: plan.price * 100, // Price in cents
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: session.user.id,
        planType: planType,
      },
      subscription_data: {
        metadata: {
          service: 'api',
          planType,
          userId: session.user.id,
        },
      },
    });

    return NextResponse.json({
      success: true,
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    log.debug('STRIPE-CHECKOUT', 'Stripe checkout error:', error);
    return handleError(error, 'STRIPE_CHECKOUT');
  }
}
