import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, FileText, Gift, ArrowRight } from 'lucide-react';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { getEntitlement } from '@/lib/entitlements';
import { Card, ButtonLink, Badge, EmptyState } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { Profile, SafetyDocument } from '@/types/db';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const [{ data: profile }, { data: documents }, entitlement] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    supabase
      .from('documents')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)
      .returns<SafetyDocument[]>(),
    getEntitlement(user.id),
  ]);

  // Someone who has not set up their business details produces documents with no
  // branding on them, which is the single biggest reason a builder pushes one
  // back. Get them through onboarding before anything else.
  if (profile && !profile.onboarded_at) redirect('/dashboard/onboarding');

  const firstName = profile?.full_name?.split(' ')[0];
  const recent = documents ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">
            {firstName ? `G'day, ${firstName}` : 'Your dashboard'}
          </h1>
          <p className="mt-1 text-ink-600">
            {recent.length === 0
              ? 'Let’s get your first document out.'
              : `${entitlement.used} generated this period.`}
          </p>
        </div>
        <ButtonLink href="/dashboard/new" size="lg">
          <Plus className="h-5 w-5" />
          New document
        </ButtonLink>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm font-semibold text-ink-500">Documents remaining</p>
          <p className="mt-1 text-3xl font-extrabold text-ink-900">
            {Number.isFinite(entitlement.remaining) ? entitlement.remaining : '∞'}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {entitlement.subscription.plan === 'trial'
              ? 'On your free trial'
              : `${entitlement.used} of ${Number.isFinite(entitlement.allowance) ? entitlement.allowance : '∞'} used`}
          </p>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-ink-500">Current plan</p>
          <p className="mt-1 text-3xl font-extrabold capitalize text-ink-900">
            {entitlement.subscription.plan}
          </p>
          <Link href="/dashboard/billing" className="mt-1 inline-block text-xs text-ink-600 underline">
            Manage billing
          </Link>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-ink-500">Refer a mate</p>
          <p className="mt-1 text-3xl font-extrabold text-ink-900">$20</p>
          <Link
            href="/dashboard/referrals"
            className="mt-1 inline-block text-xs text-ink-600 underline"
          >
            Credit each, both ways
          </Link>
        </Card>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight text-ink-900">Recent documents</h2>
          {recent.length > 0 && (
            <Link
              href="/dashboard/documents"
              className="flex items-center gap-1 text-sm font-semibold text-ink-700 hover:text-ink-900"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Describe a job you're quoting or starting this week. Two or three sentences is genuinely enough — the detail is our job."
            action={
              <ButtonLink href="/dashboard/new" size="lg">
                <Plus className="h-5 w-5" />
                Create your first document
              </ButtonLink>
            }
          />
        ) : (
          <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200 bg-white">
            {recent.map((doc) => (
              <Link
                key={doc.id}
                href={`/dashboard/documents/${doc.id}`}
                className="flex items-center gap-4 p-4 hover:bg-ink-50"
              >
                <FileText className="h-5 w-5 flex-none text-ink-400" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink-900">{doc.title}</p>
                  <p className="text-sm text-ink-500">{formatDate(doc.created_at)}</p>
                </div>
                <Badge
                  tone={
                    doc.status === 'approved'
                      ? 'success'
                      : doc.status === 'failed'
                        ? 'danger'
                        : 'neutral'
                  }
                >
                  {doc.status}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>

      {recent.length >= 2 && (
        <Card className="border-brand-200 bg-brand-50">
          <div className="flex flex-wrap items-center gap-4">
            <Gift className="h-8 w-8 flex-none text-brand-700" />
            <div className="flex-1">
              <h3 className="font-bold text-ink-900">Know someone who hates paperwork too?</h3>
              <p className="mt-1 text-sm text-ink-700">
                They get $20 off their first month, you get $20 credit when they subscribe. No cap.
              </p>
            </div>
            <ButtonLink href="/dashboard/referrals" variant="secondary">
              Get my link
            </ButtonLink>
          </div>
        </Card>
      )}
    </div>
  );
}
