import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { getSessionUser } from '@/lib/supabase/server';
import { track, parseUtm } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  name: z.string().min(1).max(64),
  props: z.record(z.string(), z.unknown()).optional(),
  path: z.string().max(512).optional(),
  referrer: z.string().max(1024).nullable().optional(),
  search: z.string().max(1024).optional(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const cookieStore = await cookies();
    const user = await getSessionUser();

    await track({
      name: body.name,
      visitorId: cookieStore.get('ss_vid')?.value ?? null,
      userId: user?.id ?? null,
      props: body.props ?? {},
      path: body.path ?? null,
      referrer: body.referrer ?? null,
      utm: body.search ? parseUtm(`https://x.invalid/?${body.search.replace(/^\?/, '')}`) : null,
    });

    // 204 keeps sendBeacon quiet and the payload empty.
    return new NextResponse(null, { status: 204 });
  } catch {
    // Never surface an analytics failure to the client.
    return new NextResponse(null, { status: 204 });
  }
}
