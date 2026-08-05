import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FileText, Plus } from 'lucide-react';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { Badge, ButtonLink, EmptyState } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { SafetyDocument } from '@/types/db';

export const metadata = { title: 'Document library' };

const TYPE_LABEL: Record<string, string> = {
  swms: 'SWMS',
  risk_assessment: 'Risk assessment',
  toolbox_talk: 'Toolbox talk',
  jsa: 'JSA',
  site_induction: 'Site induction',
};

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const { q } = await searchParams;
  const supabase = await supabaseServer();

  let query = supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .neq('status', 'archived')
    .order('created_at', { ascending: false })
    .limit(200);

  if (q) query = query.ilike('title', `%${q}%`);

  const { data: documents } = await query.returns<SafetyDocument[]>();
  const list = documents ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Document library</h1>
          <p className="mt-1 text-ink-600">
            Everything you have generated. Yours to download, forever.
          </p>
        </div>
        <ButtonLink href="/dashboard/new">
          <Plus className="h-4 w-4" />
          New document
        </ButtonLink>
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by title…"
          className="h-11 flex-1 rounded-lg border border-ink-300 px-3.5 text-[15px]"
        />
        <button className="h-11 rounded-lg bg-ink-900 px-5 text-sm font-bold text-white">
          Search
        </button>
      </form>

      {list.length === 0 ? (
        <EmptyState
          title={q ? 'No matches' : 'Nothing here yet'}
          description={
            q
              ? 'Try a different search term, or clear the search to see everything.'
              : 'Generate your first document and it will show up here.'
          }
          action={
            <ButtonLink href="/dashboard/new">
              <Plus className="h-4 w-4" />
              New document
            </ButtonLink>
          }
        />
      ) : (
        <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200 bg-white">
          {list.map((doc) => (
            <Link
              key={doc.id}
              href={`/dashboard/documents/${doc.id}`}
              className="flex items-center gap-4 p-4 hover:bg-ink-50"
            >
              <FileText className="h-5 w-5 flex-none text-ink-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink-900">{doc.title}</p>
                <p className="mt-0.5 text-sm text-ink-500">
                  {TYPE_LABEL[doc.type] ?? doc.type} · {formatDate(doc.created_at)}
                  {doc.state && ` · ${doc.state}`}
                </p>
              </div>
              <Badge
                tone={
                  doc.status === 'approved'
                    ? 'success'
                    : doc.status === 'failed'
                      ? 'danger'
                      : doc.status === 'ready'
                        ? 'brand'
                        : 'neutral'
                }
              >
                {doc.status === 'approved' ? 'Signed off' : doc.status}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
