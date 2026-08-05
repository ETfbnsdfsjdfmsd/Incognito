import { redirect } from 'next/navigation';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { Card, Badge, EmptyState } from '@/components/ui';
import { ReferralShare } from '@/components/referral-share';
import { SITE_URL } from '@/lib/env';
import { formatDate } from '@/lib/utils';
import type { Profile, Referral } from '@/types/db';

export const metadata = { title: 'Refer & earn' };

export default async function ReferralsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const [{ data: profile }, { data: referrals }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    supabase
      .from('referrals')
      .select('*')
      .eq('referrer_id', user.id)
      .order('created_at', { ascending: false })
      .returns<Referral[]>(),
  ]);

  const list = referrals ?? [];
  const earned = list.reduce((sum, referral) => sum + referral.reward_cents, 0) / 100;
  const link = `${SITE_URL}/signup?ref=${profile?.referral_code ?? ''}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Refer &amp; earn</h1>
        <p className="mt-1 text-ink-600">
          Every subbie you send over gets $20 off their first month. You get $20 credit when they
          subscribe. No cap, no expiry.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm font-semibold text-ink-500">Signed up</p>
          <p className="mt-1 text-3xl font-extrabold text-ink-900">{list.length}</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink-500">Subscribed</p>
          <p className="mt-1 text-3xl font-extrabold text-ink-900">
            {list.filter((referral) => referral.status !== 'pending').length}
          </p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink-500">Credit earned</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-700">${earned}</p>
        </Card>
      </div>

      <ReferralShare link={link} code={profile?.referral_code ?? ''} />

      <section>
        <h2 className="mb-4 text-xl font-extrabold tracking-tight text-ink-900">Your referrals</h2>
        {list.length === 0 ? (
          <EmptyState
            title="No referrals yet"
            description="Share your link in a trade group, on a job site, or with the subbie who complained about paperwork last week. It works best when you tell them what it actually did for you."
          />
        ) : (
          <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200 bg-white">
            {list.map((referral) => (
              <div key={referral.id} className="flex items-center gap-4 p-4">
                <div className="flex-1">
                  <p className="font-semibold text-ink-900">
                    Signed up {formatDate(referral.created_at)}
                  </p>
                  {referral.rewarded_at && (
                    <p className="text-sm text-emerald-700">
                      ${referral.reward_cents / 100} credited {formatDate(referral.rewarded_at)}
                    </p>
                  )}
                </div>
                <Badge
                  tone={
                    referral.status === 'rewarded'
                      ? 'success'
                      : referral.status === 'qualified'
                        ? 'brand'
                        : 'neutral'
                  }
                >
                  {referral.status === 'pending' ? 'On trial' : referral.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
