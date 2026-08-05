import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { AppError, toErrorResponse } from '@/lib/logger';
import { sendEmail } from '@/lib/email/send';
import { templates } from '@/lib/email/templates';

const bodySchema = z.object({
  full_name: z.string().max(120).nullish(),
  company_name: z.string().max(160).nullish(),
  abn: z.string().max(20).nullish(),
  phone: z.string().max(24).nullish(),
  trade: z.string().max(64).nullish(),
  state: z.string().max(4).nullish(),
  marketing_opt_in: z.boolean().optional(),
  onboarded: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401);

    const body = bodySchema.parse(await request.json());
    const { onboarded, ...fields } = body;

    // Strip undefined so a partial form submit cannot blank out fields it did
    // not include.
    const update: Record<string, unknown> = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );
    if (onboarded) update.onboarded_at = new Date().toISOString();

    const supabase = await supabaseServer();
    const { data, error } = await supabase
      .from('profiles')
      .update(update)
      .eq('id', user.id)
      .select('email, full_name')
      .single();

    if (error) throw new AppError('Could not save your details.', 500);

    if (onboarded && data?.email) {
      void sendEmail({
        to: data.email,
        template: templates.welcome(data.full_name),
        key: 'welcome',
        userId: user.id,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
