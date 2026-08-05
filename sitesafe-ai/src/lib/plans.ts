import type { PlanTier } from '@/types/db';

export type BillingInterval = 'month' | 'year';

export interface Plan {
  tier: PlanTier;
  name: string;
  tagline: string;
  /** Documents included per billing period. `Infinity` for unmetered tiers. */
  monthlyDocuments: number;
  monthlyPriceAud: number;
  annualPriceAud: number;
  seats: number;
  features: string[];
  /** Stripe price IDs — created by `npm run stripe:seed` or in the dashboard. */
  priceIds: { month: string | undefined; year: string | undefined };
  highlight?: boolean;
}

/**
 * Pricing is deliberately anchored against what the market already pays: a
 * one-off SWMS template from a safety consultant runs $80–250, and platform
 * competitors sit at $30–120/month. Solo is priced under the cost of a single
 * consultant template so the first purchase is an easy yes.
 */
export const PLANS: Record<Exclude<PlanTier, 'trial'>, Plan> = {
  solo: {
    tier: 'solo',
    name: 'Solo',
    tagline: 'For sole traders and subbies',
    monthlyDocuments: 10,
    monthlyPriceAud: 39,
    annualPriceAud: 390, // two months free — front-loads cash, which matters early
    seats: 1,
    features: [
      '10 documents per month',
      'SWMS, risk assessments & toolbox talks',
      'Your logo and ABN on every document',
      'Branded PDF export',
      'Unlimited edits and re-generations',
      'Email support',
    ],
    priceIds: {
      month: process.env.NEXT_PUBLIC_STRIPE_PRICE_SOLO_MONTH,
      year: process.env.NEXT_PUBLIC_STRIPE_PRICE_SOLO_YEAR,
    },
  },
  crew: {
    tier: 'crew',
    name: 'Crew',
    tagline: 'For small builders and crews',
    monthlyDocuments: 50,
    monthlyPriceAud: 89,
    annualPriceAud: 890,
    seats: 5,
    features: [
      '50 documents per month',
      'Everything in Solo',
      'Up to 5 team members',
      'Document library with search',
      'Sign-off register for workers',
      'Priority email support',
    ],
    priceIds: {
      month: process.env.NEXT_PUBLIC_STRIPE_PRICE_CREW_MONTH,
      year: process.env.NEXT_PUBLIC_STRIPE_PRICE_CREW_YEAR,
    },
    highlight: true,
  },
  business: {
    tier: 'business',
    name: 'Business',
    tagline: 'For head contractors',
    monthlyDocuments: Number.POSITIVE_INFINITY,
    monthlyPriceAud: 199,
    annualPriceAud: 1990,
    seats: 25,
    features: [
      'Unlimited documents',
      'Everything in Crew',
      'Up to 25 team members',
      'Custom document templates',
      'Subcontractor document collection',
      'Phone and email support',
    ],
    priceIds: {
      month: process.env.NEXT_PUBLIC_STRIPE_PRICE_BUSINESS_MONTH,
      year: process.env.NEXT_PUBLIC_STRIPE_PRICE_BUSINESS_YEAR,
    },
  },
};

export const PLAN_ORDER: Array<Exclude<PlanTier, 'trial'>> = ['solo', 'crew', 'business'];

/** Free trial allowance. Enough to produce a real, usable document — the "aha" —
 *  but not enough to run a business on. */
export const TRIAL_DOCUMENTS = 3;
export const TRIAL_DAYS = 7;

/** One-off top-up pack, sold to trial users who need a document today and
 *  aren't ready to subscribe. Converts a "no" into cash. */
export const CREDIT_PACK = {
  name: '5 document pack',
  documents: 5,
  priceAud: 29,
  priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_CREDIT_PACK,
};

export function planFor(tier: PlanTier): Plan | null {
  return tier === 'trial' ? null : PLANS[tier];
}

export function documentAllowance(tier: PlanTier): number {
  return tier === 'trial' ? TRIAL_DOCUMENTS : PLANS[tier].monthlyDocuments;
}

export function priceIdFor(tier: Exclude<PlanTier, 'trial'>, interval: BillingInterval) {
  return PLANS[tier].priceIds[interval];
}

export function annualSavingPercent(plan: Plan): number {
  const full = plan.monthlyPriceAud * 12;
  return Math.round(((full - plan.annualPriceAud) / full) * 100);
}
