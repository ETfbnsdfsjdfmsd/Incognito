import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { DocumentView } from '@/components/document-view';
import { DocumentActions } from '@/components/document-actions';
import { Alert } from '@/components/ui';
import type { Profile, SafetyDocument } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const supabase = await supabaseServer();

  const [{ data: document }, { data: profile }] = await Promise.all([
    supabase.from('documents').select('*').eq('id', id).maybeSingle<SafetyDocument>(),
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
  ]);

  // RLS already restricts this query to the caller's rows; a miss means either
  // no such document or someone else's, and both should look identical.
  if (!document) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/documents"
        className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to library
      </Link>

      {document.status === 'failed' && (
        <Alert tone="danger" title="This document did not generate">
          {document.error_message ??
            'Something went wrong. This did not count against your allowance — try again from the new document page.'}
        </Alert>
      )}

      {document.status === 'ready' && !document.reviewed_at && (
        <Alert tone="warning" title="Not signed off yet">
          Read the review notes at the bottom, adjust anything that does not match your site, then
          sign it off. A SWMS is only valid once a competent person has reviewed and approved it.
        </Alert>
      )}

      <DocumentActions document={document} />

      {document.content && <DocumentView document={document} profile={profile} />}
    </div>
  );
}
