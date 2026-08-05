import { redirect } from 'next/navigation';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { SettingsForm } from '@/components/settings-form';
import { TestimonialPrompt } from '@/components/testimonial-prompt';
import type { Profile } from '@/types/db';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const [{ data: profile }, { count }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    supabase
      .from('documents')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Settings</h1>
        <p className="mt-1 text-ink-600">
          Your business details appear on every document you generate.
        </p>
      </div>

      <SettingsForm profile={profile} />

      {/* Ask for the testimonial at the point of proven value, not at signup. */}
      {(count ?? 0) >= 3 && <TestimonialPrompt />}
    </div>
  );
}
