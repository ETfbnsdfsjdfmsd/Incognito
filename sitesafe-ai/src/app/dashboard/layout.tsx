import { redirect } from 'next/navigation';
import Link from 'next/link';
import { HardHat } from 'lucide-react';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { getEntitlement } from '@/lib/entitlements';
import { DashboardNav } from '@/components/dashboard-nav';
import { QuotaBanner } from '@/components/quota-banner';
import type { Profile } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single<Profile>();

  const entitlement = await getEntitlement(user.id);

  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <header className="sticky top-0 z-30 border-b border-ink-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-ink-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-500">
              <HardHat className="h-5 w-5 text-ink-900" />
            </span>
            <span className="text-lg tracking-tight">SiteSafe AI</span>
          </Link>
          <DashboardNav
            isAdmin={profile?.role === 'admin'}
            email={profile?.email ?? user.email ?? ''}
          />
        </div>
      </header>

      <QuotaBanner entitlement={entitlement} />

      <main className="container-page flex-1 py-8">{children}</main>
    </div>
  );
}
