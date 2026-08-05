import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { AppError, toErrorResponse } from '@/lib/logger';

const bodySchema = z.object({
  quote: z.string().min(10).max(600),
  author_name: z.string().min(2).max(120),
  company: z.string().max(160).nullish(),
  rating: z.number().int().min(1).max(5),
});

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401);

    const body = bodySchema.parse(await request.json());
    const supabase = await supabaseServer();

    // Inserted unapproved. Nothing reaches the marketing site until a human has
    // read it and confirmed with the customer that we can publish it.
    const { error } = await supabase.from('testimonials').insert({
      user_id: user.id,
      quote: body.quote,
      author_name: body.author_name,
      company: body.company ?? null,
      rating: body.rating,
      approved: false,
    });

    if (error) throw new AppError('Could not save that.', 500);

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
