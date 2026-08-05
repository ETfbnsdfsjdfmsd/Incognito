import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe, tierForPrice } from '@/lib/stripe';
import { serverEnv } from '@/lib/env';
import { supabaseAdmin } from '@/lib/supabase/server';
import { log } from '@/lib/logger';
import { sendEmail } from '@/lib/email/send';
import { templates } from '@/lib/email/templates';
import { PLANS, CREDIT_PACK } from '@/lib/plans';
import { track, EVENTS } from '@/lib/analytics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Credit granted to both sides of a referral, in cents. */
const REFERRAL_REWARD_CENTS = 2000;

async function userIdForCustomer(customerId: string): Promise<string | null> {
  const { data } = await supabaseAdmin()
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();
  return data?.user_id ?? null;
}

async function syncSubscription(subscription: Stripe.Subscription) {
  const db = supabaseAdmin();
  const customerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;

  const userId =
    subscription.metadata?.supabase_user_id ?? (await userIdForCustomer(customerId));
  if (!userId) {
    await log.warn('stripe.subscription_without_user', { customerId, id: subscription.id });
    return null;
  }

  const item = subscription.items.data[0];
  const priceId = item?.price.id ?? null;
  const tier = tierForPrice(priceId);

  await db
    .from('subscriptions')
    .update({
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      plan: tier ?? 'trial',
      status: subscription.status as never,
      cancel_at_period_end: subscription.cancel_at_period_end,
      current_period_end: item?.current_period_end
        ? new Date(item.current_period_end * 1000).toISOString()
        : null,
    })
    .eq('user_id', userId);

  return { userId, tier };
}

/**
 * Pays out a referral once the referred user actually becomes a paying
 * customer. Deliberately not on signup: rewarding at signup creates an
 * incentive to create fake accounts, and rewards nothing of value.
 */
async function settleReferral(userId: string) {
  const db = supabaseAdmin();

  const { data: referral } = await db
    .from('referrals')
    .select('*')
    .eq('referred_id', userId)
    .eq('status', 'pending')
    .maybeSingle();

  if (!referral) return;

  await db
    .from('referrals')
    .update({
      status: 'rewarded',
      reward_cents: REFERRAL_REWARD_CENTS,
      qualified_at: new Date().toISOString(),
      rewarded_at: new Date().toISOString(),
    })
    .eq('id', referral.id);

  // Credit is applied as a Stripe customer balance adjustment so it comes off
  // the referrer's next invoice automatically, with no manual step for us.
  const { data: referrerSub } = await db
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', referral.referrer_id)
    .maybeSingle();

  if (referrerSub?.stripe_customer_id) {
    try {
      await stripe().customers.createBalanceTransaction(referrerSub.stripe_customer_id, {
        amount: -REFERRAL_REWARD_CENTS,
        currency: 'aud',
        description: 'Referral reward',
      });
    } catch (error) {
      await log.error('stripe.referral_credit_failed', {
        userId: referral.referrer_id,
        error: String(error),
      });
    }
  }

  const { data: referrer } = await db
    .from('profiles')
    .select('email, full_name')
    .eq('id', referral.referrer_id)
    .maybeSingle();

  const { data: referred } = await db
    .from('profiles')
    .select('full_name')
    .eq('id', userId)
    .maybeSingle();

  if (referrer?.email) {
    void sendEmail({
      to: referrer.email,
      template: templates.referralRewarded(
        referred?.full_name ?? 'Someone you referred',
        REFERRAL_REWARD_CENTS / 100,
      ),
      key: `referral_rewarded_${referral.id}`,
      userId: referral.referrer_id,
      transactional: true,
    });
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'Missing signature' }, { status: 400 });

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(payload, signature, serverEnv().STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    // A signature failure means the request did not come from Stripe. Never
    // parse or act on the body in that case.
    await log.warn('stripe.invalid_signature', { error: String(error) });
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const db = supabaseAdmin();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata?.supabase_user_id ?? session.client_reference_id;
        if (!userId) break;

        if (session.mode === 'payment') {
          // One-off credit pack. Read the current value and add to it rather
          // than setting, so repeat purchases stack.
          const { data: current } = await db
            .from('subscriptions')
            .select('extra_credits')
            .eq('user_id', userId)
            .single();

          await db
            .from('subscriptions')
            .update({ extra_credits: (current?.extra_credits ?? 0) + CREDIT_PACK.documents })
            .eq('user_id', userId);
        }

        await track({
          name: EVENTS.CHECKOUT_COMPLETED,
          userId,
          props: { mode: session.mode, amount: session.amount_total },
        });
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const result = await syncSubscription(event.data.object);
        if (!result?.userId) break;

        if (event.type === 'customer.subscription.created' && result.tier) {
          await settleReferral(result.userId);

          const { data: profile } = await db
            .from('profiles')
            .select('email')
            .eq('id', result.userId)
            .maybeSingle();

          if (profile?.email) {
            void sendEmail({
              to: profile.email,
              template: templates.subscriptionStarted(PLANS[result.tier].name),
              key: 'subscription_started',
              userId: result.userId,
              transactional: true,
            });
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer.id;
        const userId = await userIdForCustomer(customerId);
        if (!userId) break;

        await db
          .from('subscriptions')
          .update({ plan: 'trial', status: 'canceled', stripe_subscription_id: null })
          .eq('user_id', userId);

        await track({ name: 'subscription_cancelled', userId });
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId =
          typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
        if (!customerId) break;

        const userId = await userIdForCustomer(customerId);
        if (!userId) break;

        await db.from('subscriptions').update({ status: 'past_due' }).eq('user_id', userId);

        const { data: profile } = await db
          .from('profiles')
          .select('email')
          .eq('id', userId)
          .maybeSingle();

        if (profile?.email) {
          void sendEmail({
            to: profile.email,
            // Keyed by invoice so a second failure on a later invoice still
            // sends, but a webhook retry for the same one does not.
            key: `payment_failed_${invoice.id}`,
            template: templates.paymentFailed(),
            userId,
            transactional: true,
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const customerId =
          typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
        if (!customerId) break;

        const userId = await userIdForCustomer(customerId);
        if (userId) {
          await db.from('subscriptions').update({ status: 'active' }).eq('user_id', userId);
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    await log.error('stripe.webhook_handler_failed', {
      eventType: event.type,
      error: String(error),
    });
    // Return 500 so Stripe retries rather than dropping the event.
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }
}
