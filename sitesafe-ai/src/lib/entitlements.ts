import { supabaseAdmin } from '@/lib/supabase/server';
import { documentAllowance, TRIAL_DOCUMENTS } from '@/lib/plans';
import { currentBillingPeriod } from '@/lib/utils';
import { AppError } from '@/lib/logger';
import type { Subscription } from '@/types/db';

export interface Entitlement {
  subscription: Subscription;
  used: number;
  allowance: number;
  extraCredits: number;
  remaining: number;
  canGenerate: boolean;
  reason?: 'trial_expired' | 'quota_exhausted' | 'payment_failed';
}

const ACTIVE_STATUSES = new Set(['trialing', 'active', 'past_due']);

/**
 * Single source of truth for "is this user allowed to generate right now".
 * Usage is counted from `usage_events` rather than a counter column so it cannot
 * drift; the row count is cheap because of the (user_id, billing_period) index.
 */
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const db = supabaseAdmin();

  const [{ data: subscription }, { count }] = await Promise.all([
    db.from('subscriptions').select('*').eq('user_id', userId).single(),
    db
      .from('usage_events')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('billing_period', currentBillingPeriod()),
  ]);

  if (!subscription) {
    throw new AppError('No subscription found for this account.', 404, 'no_subscription');
  }

  const sub = subscription as Subscription;
  const used = count ?? 0;
  const allowance = sub.plan === 'trial' ? TRIAL_DOCUMENTS : documentAllowance(sub.plan);
  const extraCredits = sub.extra_credits;

  const trialExpired =
    sub.plan === 'trial' && sub.trial_ends_at !== null && new Date(sub.trial_ends_at) < new Date();

  const planRemaining = Number.isFinite(allowance) ? Math.max(0, allowance - used) : Infinity;
  const remaining = planRemaining + extraCredits;

  let reason: Entitlement['reason'];
  if (!ACTIVE_STATUSES.has(sub.status)) reason = 'payment_failed';
  // A purchased credit pack outlives the trial window — someone who paid us
  // money should not be locked out by a clock.
  else if (trialExpired && extraCredits === 0) reason = 'trial_expired';
  else if (remaining <= 0) reason = 'quota_exhausted';

  return {
    subscription: sub,
    used,
    allowance,
    extraCredits,
    remaining,
    canGenerate: reason === undefined,
    reason,
  };
}

export function entitlementMessage(reason: NonNullable<Entitlement['reason']>): string {
  switch (reason) {
    case 'trial_expired':
      return 'Your free trial has ended. Pick a plan to keep generating documents.';
    case 'quota_exhausted':
      return "You've used every document on your plan this month. Upgrade or grab a top-up pack to keep going.";
    case 'payment_failed':
      return 'There is a problem with your payment method. Update it in billing to restore access.';
  }
}

/**
 * Records a generation and decrements a credit pack if the plan quota is spent.
 * Called only after the document is successfully produced — a failed generation
 * must never cost the customer a document.
 */
export async function recordUsage(
  userId: string,
  documentId: string,
  costCents: number,
  entitlement: Entitlement,
) {
  const db = supabaseAdmin();

  await db.from('usage_events').insert({
    user_id: userId,
    document_id: documentId,
    billing_period: currentBillingPeriod(),
    cost_cents: costCents,
  });

  const planRemaining = Number.isFinite(entitlement.allowance)
    ? entitlement.allowance - entitlement.used
    : Infinity;

  if (planRemaining <= 0 && entitlement.extraCredits > 0) {
    await db
      .from('subscriptions')
      .update({ extra_credits: entitlement.extraCredits - 1 })
      .eq('user_id', userId);
  }
}
