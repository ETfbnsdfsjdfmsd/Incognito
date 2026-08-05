import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseAdmin, supabaseServer } from '@/lib/supabase/server';
import { getEntitlement, entitlementMessage, recordUsage } from '@/lib/entitlements';
import { generateDocument } from '@/lib/ai/generate';
import { defaultTitle } from '@/lib/ai/prompt';
import { AppError, log, toErrorResponse } from '@/lib/logger';
import { rateLimit } from '@/lib/rate-limit';
import { track, EVENTS } from '@/lib/analytics';
import { sendEmail } from '@/lib/email/send';
import { templates } from '@/lib/email/templates';
import type { Profile } from '@/types/db';

// Generation runs 60–120s with adaptive thinking. This must exceed that or the
// platform kills the request mid-flight and the customer sees a failure for a
// document that actually generated.
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  type: z.enum(['swms', 'risk_assessment', 'toolbox_talk', 'jsa', 'site_induction']),
  jobDescription: z.string().min(20).max(4000),
  trade: z.string().max(64).nullable().optional(),
  state: z.string().max(4).nullable().optional(),
  siteAddress: z.string().max(240).nullable().optional(),
  principalContractor: z.string().max(160).nullable().optional(),
  highRiskWork: z.array(z.string().max(200)).max(19).default([]),
});

export async function POST(request: Request) {
  let documentId: string | null = null;

  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401, 'unauthenticated');

    // Generation is our single most expensive operation, so it is limited per
    // user regardless of plan — a runaway script should not be able to burn
    // through a month of AI spend in a minute.
    await rateLimit(`generate:${user.id}`, { limit: 12, windowSeconds: 300 });

    const body = bodySchema.parse(await request.json());

    const entitlement = await getEntitlement(user.id);
    if (!entitlement.canGenerate && entitlement.reason) {
      await track({ name: EVENTS.QUOTA_HIT, userId: user.id, props: { reason: entitlement.reason } });
      throw new AppError(entitlementMessage(entitlement.reason), 402, entitlement.reason);
    }

    const supabase = await supabaseServer();
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single<Profile>();

    const promptInput = {
      type: body.type,
      jobDescription: body.jobDescription,
      trade: body.trade ?? profile?.trade ?? null,
      state: body.state ?? profile?.state ?? null,
      siteAddress: body.siteAddress ?? null,
      principalContractor: body.principalContractor ?? null,
      highRiskWork: body.highRiskWork,
      companyName: profile?.company_name ?? null,
    };

    const db = supabaseAdmin();
    const { data: created, error: insertError } = await db
      .from('documents')
      .insert({
        user_id: user.id,
        type: body.type,
        status: 'generating',
        title: defaultTitle(promptInput),
        job_description: body.jobDescription,
        trade: promptInput.trade,
        state: promptInput.state,
        site_address: promptInput.siteAddress,
        principal_contractor: promptInput.principalContractor,
        high_risk_work: body.highRiskWork,
      })
      .select('id')
      .single();

    if (insertError || !created) throw new AppError('Could not start the document.', 500);
    const id: string = created.id;
    documentId = id;

    const result = await generateDocument(promptInput);

    await db
      .from('documents')
      .update({
        status: 'ready',
        content: result.content,
        model: result.model,
        input_tokens: result.inputTokens,
        output_tokens: result.outputTokens,
        generation_ms: result.durationMs,
      })
      .eq('id', id);

    await db.from('document_revisions').insert({
      document_id: id,
      version: 1,
      content: result.content,
    });

    // Only charged once the document actually exists — a failure must never
    // cost the customer an allowance.
    await recordUsage(user.id, id, result.costCents, entitlement);

    await track({
      name: EVENTS.DOCUMENT_GENERATED,
      userId: user.id,
      props: {
        type: body.type,
        trade: promptInput.trade,
        highRiskCount: body.highRiskWork.length,
        durationMs: result.durationMs,
        costCents: result.costCents,
        documentId: id,
      },
    });

    // Fire-and-forget: the customer is waiting on the redirect, and an email
    // provider outage must not turn a successful generation into an error.
    if (entitlement.used === 0 && profile?.email) {
      void sendEmail({
        to: profile.email,
        template: templates.firstDocument(defaultTitle(promptInput)),
        key: 'first_document',
        userId: user.id,
      });
    }

    return NextResponse.json({ id });
  } catch (error) {
    if (documentId) {
      await supabaseAdmin()
        .from('documents')
        .update({
          status: 'failed',
          error_message: error instanceof AppError ? error.message : 'Generation failed.',
        })
        .eq('id', documentId);
    }

    if (!(error instanceof AppError)) {
      await log.error('documents.generate_failed', { error: String(error), documentId });
    }

    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
