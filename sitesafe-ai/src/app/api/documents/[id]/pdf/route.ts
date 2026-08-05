import { NextResponse } from 'next/server';
import { createElement } from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { DocumentPdf } from '@/lib/pdf/document-pdf';
import { AppError, log, toErrorResponse } from '@/lib/logger';
import { slugify } from '@/lib/utils';
import { track } from '@/lib/analytics';
import type { Profile, SafetyDocument } from '@/types/db';

// @react-pdf needs the Node runtime; it does not run on the edge.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError('You need to be logged in.', 401);

    const { id } = await params;
    const supabase = await supabaseServer();

    const [{ data: document }, { data: profile }] = await Promise.all([
      supabase.from('documents').select('*').eq('id', id).maybeSingle<SafetyDocument>(),
      supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    ]);

    // RLS scopes the query to the caller, so a miss is either "does not exist"
    // or "not yours" — both answer the same way.
    if (!document) throw new AppError('Document not found.', 404);
    if (!document.content) throw new AppError('This document has not finished generating.', 409);

    // `renderToBuffer` is typed against @react-pdf's own DocumentProps, which
    // does not describe a wrapper component's props. The element is valid.
    const element = createElement(DocumentPdf, { document, profile }) as Parameters<
      typeof renderToBuffer
    >[0];
    const buffer = await renderToBuffer(element);

    await track({ name: 'document_downloaded', userId: user.id, props: { documentId: id } });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${slugify(document.title)}.pdf"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    if (!(error instanceof AppError)) {
      await log.error('pdf.render_failed', { error: String(error) });
    }
    const { body, status } = toErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
