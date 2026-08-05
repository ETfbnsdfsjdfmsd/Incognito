import { NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { toErrorResponse } from '@/lib/logger';
import { track, EVENTS, parseUtm } from '@/lib/analytics';

const bodySchema = z.object({
  email: z.string().email().max(254),
  source: z.string().max(64).default('unknown'),
  trade: z.string().max(64).optional(),
});

export async function POST(request: Request) {
  try {
    await rateLimit(`waitlist:${clientIp(request)}`, { limit: 5, windowSeconds: 3600 });

    const body = bodySchema.parse(await request.json());
    const cookieStore = await cookies();

    // Someone submitting twice is a person, not an error — upsert and move on.
    await supabaseAdmin()
      .from('waitlist')
      .upsert(
        {
          email: body.email,
          source: body.source,
          trade: body.trade ?? null,
          utm: parseUtm(request.headers.get('referer') ?? 'https://x.invalid'),
        },
        { onConflict: 'email', ignoreDuplicates: true },
      );

    await track({
      name: EVENTS.WAITLIST_JOINED,
      visitorId: cookieStore.get('ss_vid')?.value ?? null,
      props: { source: body.source },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
