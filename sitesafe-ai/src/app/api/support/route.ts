import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { serverEnv } from '@/lib/env';
import { getSessionUser } from '@/lib/supabase/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { log, toErrorResponse } from '@/lib/logger';

const bodySchema = z.object({
  email: z.string().email().max(254),
  message: z.string().min(5).max(4000),
  path: z.string().max(512).optional(),
});

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const escape = (value: string) => value.replace(/[&<>]/g, (char) => ESCAPES[char]);

export async function POST(request: Request) {
  try {
    await rateLimit(`support:${clientIp(request)}`, { limit: 5, windowSeconds: 3600 });

    const body = bodySchema.parse(await request.json());
    const user = await getSessionUser();

    // The message body is attacker-controlled and lands in an inbox we read in
    // an HTML client, so escape before interpolating.
    await new Resend(serverEnv().RESEND_API_KEY).emails.send({
      from: serverEnv().EMAIL_FROM,
      to: 'hello@sitesafeai.com.au',
      replyTo: body.email,
      subject: `Support: ${body.email}`,
      html: `<p><strong>From:</strong> ${escape(body.email)}</p>
<p><strong>User:</strong> ${user?.id ?? 'not logged in'}</p>
<p><strong>Page:</strong> ${escape(body.path ?? 'unknown')}</p>
<hr>
<pre style="white-space:pre-wrap;font-family:inherit">${escape(body.message)}</pre>`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    await log.error('support.send_failed', { error: String(error) });
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
