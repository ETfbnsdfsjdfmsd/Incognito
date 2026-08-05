import { redirect } from 'next/navigation';
import { getSessionUser, supabaseAdmin, supabaseServer } from '@/lib/supabase/server';
import { Card, Badge } from '@/components/ui';
import { PLANS } from '@/lib/plans';
import { currentBillingPeriod, formatAud, formatDate } from '@/lib/utils';
import type { Profile } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin' };

interface Funnel {
  visitors: number;
  signups: number;
  activated: number;
  paying: number;
}

/**
 * The one screen that answers "are we on track for $10k". Everything here is a
 * decision input: if activation is low the product is at fault, if activation is
 * fine and paying is low the pricing or the value story is at fault.
 */
export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single<Pick<Profile, 'role'>>();

  if (profile?.role !== 'admin') redirect('/dashboard');

  const db = supabaseAdmin();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000).toISOString();

  const [
    { count: totalUsers },
    { count: newUsers },
    { data: subscriptions },
    { count: documentsThisPeriod },
    { data: costRows },
    { data: recentSignups },
    { data: pendingTestimonials },
    { data: errorLogs },
    { count: uniqueVisitors },
    { count: activatedUsers },
  ] = await Promise.all([
    db.from('profiles').select('id', { count: 'exact', head: true }),
    db.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo),
    db.from('subscriptions').select('plan, status'),
    db
      .from('usage_events')
      .select('id', { count: 'exact', head: true })
      .eq('billing_period', currentBillingPeriod()),
    db.from('usage_events').select('cost_cents').eq('billing_period', currentBillingPeriod()),
    db
      .from('profiles')
      .select('email, company_name, trade, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    db.from('testimonials').select('*').eq('approved', false).limit(5),
    db
      .from('app_logs')
      .select('event, created_at, context')
      .eq('level', 'error')
      .order('created_at', { ascending: false })
      .limit(10),
    db.from('analytics_events').select('visitor_id', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo),
    db.from('documents').select('user_id', { count: 'exact', head: true }),
  ]);

  const subs = subscriptions ?? [];
  const paying = subs.filter(
    (sub) => sub.plan !== 'trial' && (sub.status === 'active' || sub.status === 'past_due'),
  );

  // MRR from plan list prices. Annual subscribers are counted at their monthly
  // equivalent, which is the number that matters for run-rate.
  const mrr = paying.reduce((sum, sub) => {
    const plan = PLANS[sub.plan as keyof typeof PLANS];
    return sum + (plan?.monthlyPriceAud ?? 0);
  }, 0);

  const aiCostAud =
    (costRows ?? []).reduce((sum, row) => sum + (row.cost_cents ?? 0), 0) / 100;

  const funnel: Funnel = {
    visitors: uniqueVisitors ?? 0,
    signups: totalUsers ?? 0,
    activated: activatedUsers ?? 0,
    paying: paying.length,
  };

  const stats = [
    { label: 'MRR', value: formatAud(mrr), sub: `${paying.length} paying customers` },
    { label: 'Total signups', value: String(totalUsers ?? 0), sub: `${newUsers ?? 0} in last 30 days` },
    {
      label: 'Documents this month',
      value: String(documentsThisPeriod ?? 0),
      sub: `${formatAud(aiCostAud)} AI cost`,
    },
    {
      label: 'Gross margin',
      value: mrr > 0 ? `${Math.round(((mrr - aiCostAud) / mrr) * 100)}%` : '—',
      sub: 'MRR less AI cost this period',
    },
  ];

  return (
    <div className="container-page space-y-8 py-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Admin</h1>
        <p className="mt-1 text-ink-600">Everything that decides the next move.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm font-semibold text-ink-500">{stat.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-ink-900">{stat.value}</p>
            <p className="mt-1 text-xs text-ink-500">{stat.sub}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-4 font-extrabold text-ink-900">Funnel (last 30 days)</h2>
        <div className="space-y-3">
          {(
            [
              ['Visitors', funnel.visitors, funnel.visitors],
              ['Signed up', funnel.signups, funnel.visitors],
              ['Generated a document', funnel.activated, funnel.signups],
              ['Paying', funnel.paying, funnel.activated],
            ] as const
          ).map(([label, value, base]) => {
            const percent = base > 0 ? Math.round((value / base) * 100) : 0;
            return (
              <div key={label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-semibold text-ink-800">{label}</span>
                  <span className="text-ink-600">
                    {value} {label !== 'Visitors' && `(${percent}% of previous step)`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${Math.min(100, percent)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-extrabold text-ink-900">Recent signups</h2>
          <div className="space-y-2.5">
            {(recentSignups ?? []).map((signup) => (
              <div key={signup.email} className="flex items-center justify-between text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-800">{signup.email}</p>
                  <p className="text-xs text-ink-500">
                    {signup.company_name ?? 'No business name'} · {signup.trade ?? 'No trade'}
                  </p>
                </div>
                <span className="flex-none text-xs text-ink-400">
                  {formatDate(signup.created_at)}
                </span>
              </div>
            ))}
            {(recentSignups ?? []).length === 0 && (
              <p className="text-sm text-ink-500">No signups yet.</p>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-extrabold text-ink-900">Recent errors</h2>
          <div className="space-y-2.5">
            {(errorLogs ?? []).map((entry, index) => (
              <div key={`${entry.event}-${index}`} className="text-sm">
                <div className="flex items-center gap-2">
                  <Badge tone="danger">{entry.event}</Badge>
                  <span className="text-xs text-ink-400">{formatDate(entry.created_at)}</span>
                </div>
              </div>
            ))}
            {(errorLogs ?? []).length === 0 && (
              <p className="text-sm text-emerald-700">Nothing logged. Good.</p>
            )}
          </div>
        </Card>
      </div>

      {(pendingTestimonials ?? []).length > 0 && (
        <Card>
          <h2 className="mb-4 font-extrabold text-ink-900">
            Testimonials awaiting approval ({(pendingTestimonials ?? []).length})
          </h2>
          <div className="space-y-4">
            {(pendingTestimonials ?? []).map((testimonial) => (
              <div key={testimonial.id} className="rounded-lg border border-ink-200 p-4">
                <p className="text-sm italic text-ink-700">&ldquo;{testimonial.quote}&rdquo;</p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {testimonial.author_name}
                  {testimonial.company && ` · ${testimonial.company}`}
                </p>
                <p className="mt-2 text-xs text-ink-500">
                  Confirm with the customer before approving, then set{' '}
                  <code className="rounded bg-ink-100 px-1">approved = true</code> in the database.
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
