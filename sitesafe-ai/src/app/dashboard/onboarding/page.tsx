import { redirect } from 'next/navigation';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { OnboardingForm } from '@/components/onboarding-form';
import type { Profile } from '@/types/db';

export const metadata = { title: 'Set up your business' };

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single<Profile>();

  if (profile?.onboarded_at) redirect('/dashboard');

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">
          Two questions, then you&apos;re in
        </h1>
        <p className="mt-2 text-ink-600">
          Your business details go on every document. Builders take documents that look like a real
          business far more seriously than ones that look like a downloaded template.
        </p>
      </div>

      <OnboardingForm profile={profile} />
    </div>
  );
}
