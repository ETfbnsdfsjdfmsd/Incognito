import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * First-party event capture. Built in rather than bolted on because in the first
 * 60 days the only question that matters is "where is the funnel leaking", and
 * the answer needs to be one SQL query away — not behind a paid tool's dashboard
 * or a cookie banner.
 */
export const EVENTS = {
  LANDING_VIEW: 'landing_view',
  SIGNUP_STARTED: 'signup_started',
  SIGNUP_COMPLETED: 'signup_completed',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  DOCUMENT_STARTED: 'document_started',
  DOCUMENT_GENERATED: 'document_generated',
  DOCUMENT_DOWNLOADED: 'document_downloaded',
  PRICING_VIEW: 'pricing_view',
  CHECKOUT_STARTED: 'checkout_started',
  CHECKOUT_COMPLETED: 'checkout_completed',
  QUOTA_HIT: 'quota_hit',
  REFERRAL_SHARED: 'referral_shared',
  WAITLIST_JOINED: 'waitlist_joined',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export interface TrackInput {
  name: EventName | string;
  visitorId?: string | null;
  userId?: string | null;
  props?: Record<string, unknown>;
  path?: string | null;
  referrer?: string | null;
  utm?: Record<string, string> | null;
}

export async function track(input: TrackInput) {
  try {
    await supabaseAdmin().from('analytics_events').insert({
      visitor_id: input.visitorId ?? null,
      user_id: input.userId ?? null,
      name: input.name,
      props: input.props ?? {},
      path: input.path ?? null,
      referrer: input.referrer ?? null,
      utm: input.utm ?? null,
    });
  } catch {
    // Analytics must never break a user-facing request.
  }
}

export function parseUtm(url: string): Record<string, string> | null {
  try {
    const params = new URL(url).searchParams;
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const utm: Record<string, string> = {};
    for (const key of keys) {
      const value = params.get(key);
      if (value) utm[key.replace('utm_', '')] = value;
    }
    return Object.keys(utm).length > 0 ? utm : null;
  } catch {
    return null;
  }
}
