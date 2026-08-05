import { NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { createCheckoutSession, ensureCustomer } from '@/lib/stripe';
import { priceIdFor, CREDIT_PACK } from '@/lib/plans';
import { AppError, log, toErrorResponse } from '@/lib/logger';
import { rateLimit } from '@/lib/rate-limit';
import { track, EVENTS } from '@/lib/analytics';
import type { Profile } from '@/types/db';

const bodySchema = z.object({
  tier: z.enum(['solo', 'crew', 'business', 'credit_pack']),
  interval: z.enum(['month', 'year']).default('month'),
});

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    // The pricing page checks for this status to bounce a logged-out visitor
    // into signup while remembering which plan they wanted.
    if (!user) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });

    await rateLimit(`checkout:${user.id}`, { limit: 10, windowSeconds: 300 });

    const { tier, interval } = bodySchema.parse(await request.json());

    const supabase = await supabaseServer();
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single<Profile>();

    const priceId =
      tier === 'credit_pack' ? CREDIT_PACK.priceId : priceIdFor(tier, interval);

    if (!priceId) {
      await log.error('stripe.missing_price_id', { userId: user.id, tier, interval });
      throw new AppError(
        'That plan is not available right now. Please contact support.',
        500,
        'price_not_configured',
      );
    }

    const customerId = await ensureCustomer(
      user.id,
      profile?.email ?? user.email!,
      profile?.full_name,
    );

    const cookieStore = await cookies();
    const session = await createCheckoutSession({
      userId: user.id,
      customerId,
      priceId,
      mode: tier === 'credit_pack' ? 'payment' : 'subscription',
      referralCode: cookieStore.get('ss_ref')?.value ?? null,
    });

    await track({
      name: EVENTS.CHECKOUT_STARTED,
      userId: user.id,
      props: { tier, interval },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (!(error instanceof AppError)) {
      await log.error('stripe.checkout_failed', { error: String(error) });
    }
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
