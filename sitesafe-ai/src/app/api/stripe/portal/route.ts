import { NextResponse } from 'next/server';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { createPortalSession } from '@/lib/stripe';
import { AppError, toErrorResponse } from '@/lib/logger';

export async function POST() {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401);

    const supabase = await supabaseServer();
    const { data } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (!data?.stripe_customer_id) {
      throw new AppError('You do not have a billing account yet. Choose a plan first.', 400);
    }

    const session = await createPortalSession(data.stripe_customer_id);
    return NextResponse.json({ url: session.url });
  } catch (error) {
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
