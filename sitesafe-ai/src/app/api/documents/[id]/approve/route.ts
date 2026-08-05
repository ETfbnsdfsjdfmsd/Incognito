import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { toErrorResponse, AppError } from '@/lib/logger';
import { track } from '@/lib/analytics';

const bodySchema = z.object({ reviewedByName: z.string().min(2).max(120) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401);

    const { id } = await params;
    const { reviewedByName } = bodySchema.parse(await request.json());

    // Uses the request-scoped client, so RLS guarantees a user can only approve
    // their own document even if the id is guessed.
    const supabase = await supabaseServer();
    const { data, error } = await supabase
      .from('documents')
      .update({
        status: 'approved',
        reviewed_by_name: reviewedByName,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();

    if (error || !data) throw new AppError('Document not found.', 404);

    await track({ name: 'document_approved', userId: user.id, props: { documentId: id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
