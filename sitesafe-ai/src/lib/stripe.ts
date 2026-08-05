import Stripe from 'stripe';
import { serverEnv, SITE_URL } from '@/lib/env';
import { supabaseAdmin } from '@/lib/supabase/server';

let instance: Stripe | null = null;

export function stripe() {
  instance ??= new Stripe(serverEnv().STRIPE_SECRET_KEY, {
    apiVersion: '2025-08-27.basil',
    typescript: true,
    appInfo: { name: 'SiteSafe AI', version: '1.0.0' },
  });
  return instance;
}

/**
 * Returns the Stripe customer for a user, creating one on first use. The id is
 * written back to `subscriptions` immediately so a retry can never mint a second
 * customer for the same account.
 */
export async function ensureCustomer(userId: string, email: string, name?: string | null) {
  const db = supabaseAdmin();
  const { data } = await db
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', userId)
    .single();

  if (data?.stripe_customer_id) return data.stripe_customer_id;

  const customer = await stripe().customers.create({
    email,
    name: name ?? undefined,
    metadata: { supabase_user_id: userId },
  });

  await db
    .from('subscriptions')
    .update({ stripe_customer_id: customer.id })
    .eq('user_id', userId);

  return customer.id;
}

export async function createCheckoutSession({
  userId,
  customerId,
  priceId,
  mode,
  referralCode,
}: {
  userId: string;
  customerId: string;
  priceId: string;
  mode: 'subscription' | 'payment';
  referralCode?: string | null;
}) {
  return stripe().checkout.sessions.create({
    mode,
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    // Recovering an abandoned checkout is the cheapest revenue in the funnel.
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
    client_reference_id: userId,
    metadata: { supabase_user_id: userId, referral_code: referralCode ?? '' },
    ...(mode === 'subscription'
      ? {
          subscription_data: {
            metadata: { supabase_user_id: userId },
          },
        }
      : {}),
    success_url: `${SITE_URL}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/pricing?checkout=cancelled`,
  });
}

export async function createPortalSession(customerId: string) {
  return stripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: `${SITE_URL}/dashboard/billing`,
  });
}

/** Maps a Stripe price back to our plan tier. Driven by env so a price can be
 *  swapped in the dashboard without a code change. */
export function tierForPrice(priceId: string | null | undefined) {
  if (!priceId) return null;
  const map: Record<string, 'solo' | 'crew' | 'business'> = {
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_SOLO_MONTH ?? '_']: 'solo',
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_SOLO_YEAR ?? '_']: 'solo',
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_CREW_MONTH ?? '_']: 'crew',
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_CREW_YEAR ?? '_']: 'crew',
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_BUSINESS_MONTH ?? '_']: 'business',
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_BUSINESS_YEAR ?? '_']: 'business',
  };
  return map[priceId] ?? null;
}
