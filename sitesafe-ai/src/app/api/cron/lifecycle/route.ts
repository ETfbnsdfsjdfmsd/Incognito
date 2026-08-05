import { NextResponse } from 'next/server';
import { serverEnv } from '@/lib/env';
import { supabaseAdmin } from '@/lib/supabase/server';
import { sendEmail } from '@/lib/email/send';
import { templates } from '@/lib/email/templates';
import { log } from '@/lib/logger';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Daily lifecycle email pass. Runs on a Vercel cron (see vercel.json).
 *
 * Every send goes through `sendEmail`, which is idempotent on
 * (user_id, template) — so a cron that fires twice, or a retry after a partial
 * failure, cannot email the same person the same thing again.
 */
export async function GET(request: Request) {
  const auth = request.headers.get('authorization');
  if (auth !== `Bearer ${serverEnv().CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = supabaseAdmin();
  const now = Date.now();
  const results = { trialEnding: 0, trialExpired: 0, abandoned: 0, winBack: 0 };

  try {
    // 1. Trials ending in the next two days.
    const twoDaysOut = new Date(now + 2 * 86_400_000).toISOString();
    const { data: ending } = await db
      .from('subscriptions')
      .select('user_id, trial_ends_at, profiles(email, full_name)')
      .eq('plan', 'trial')
      .gt('trial_ends_at', new Date(now).toISOString())
      .lt('trial_ends_at', twoDaysOut);

    for (const row of ending ?? []) {
      const profile = row.profiles as unknown as { email: string } | null;
      if (!profile?.email || !row.trial_ends_at) continue;
      const days = Math.max(
        1,
        Math.ceil((new Date(row.trial_ends_at).getTime() - now) / 86_400_000),
      );
      const result = await sendEmail({
        to: profile.email,
        template: templates.trialEndingSoon(days),
        key: 'trial_ending',
        userId: row.user_id,
      });
      if ('sent' in result) results.trialEnding += 1;
    }

    // 2. Trials that ended in the last day.
    const yesterday = new Date(now - 86_400_000).toISOString();
    const { data: expired } = await db
      .from('subscriptions')
      .select('user_id, profiles(email)')
      .eq('plan', 'trial')
      .gt('trial_ends_at', yesterday)
      .lt('trial_ends_at', new Date(now).toISOString());

    for (const row of expired ?? []) {
      const profile = row.profiles as unknown as { email: string } | null;
      if (!profile?.email) continue;
      const result = await sendEmail({
        to: profile.email,
        template: templates.trialExpired(),
        key: 'trial_expired',
        userId: row.user_id,
      });
      if ('sent' in result) results.trialExpired += 1;
    }

    // 3. Signed up 24–48h ago and never generated anything. The highest-value
    //    email in the sequence: they had intent and something stopped them.
    const { data: stalled } = await db
      .from('profiles')
      .select('id, email')
      .lt('created_at', new Date(now - 86_400_000).toISOString())
      .gt('created_at', new Date(now - 2 * 86_400_000).toISOString());

    for (const profile of stalled ?? []) {
      const { count } = await db
        .from('documents')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      if ((count ?? 0) > 0) continue;

      const result = await sendEmail({
        to: profile.email,
        template: templates.abandonedCheckout(),
        key: 'activation_nudge',
        userId: profile.id,
      });
      if ('sent' in result) results.abandoned += 1;
    }

    // 4. Cancelled 30+ days ago.
    const thirtyDaysAgo = new Date(now - 30 * 86_400_000).toISOString();
    const { data: churned } = await db
      .from('subscriptions')
      .select('user_id, profiles(email)')
      .eq('status', 'canceled')
      .lt('updated_at', thirtyDaysAgo);

    for (const row of churned ?? []) {
      const profile = row.profiles as unknown as { email: string } | null;
      if (!profile?.email) continue;
      const result = await sendEmail({
        to: profile.email,
        template: templates.winBack(),
        key: 'win_back',
        userId: row.user_id,
      });
      if ('sent' in result) results.winBack += 1;
    }

    await log.info('cron.lifecycle_complete', results);
    return NextResponse.json({ ok: true, ...results });
  } catch (error) {
    await log.error('cron.lifecycle_failed', { error: String(error), ...results });
    return NextResponse.json({ error: 'Cron failed' }, { status: 500 });
  }
}
