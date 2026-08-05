import { redirect } from 'next/navigation';
import { getSessionUser, supabaseServer } from '@/lib/supabase/server';
import { getEntitlement, entitlementMessage } from '@/lib/entitlements';
import { DocumentForm } from '@/components/document-form';
import { Alert, ButtonLink } from '@/components/ui';
import { isEnabled } from '@/lib/flags';
import type { Profile } from '@/types/db';

export const metadata = { title: 'New document' };

export default async function NewDocumentPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const supabase = await supabaseServer();
  const [{ data: profile }, entitlement, toolboxTalks, siteInductions] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    getEntitlement(user.id),
    isEnabled('toolbox_talks', user.id),
    isEnabled('site_inductions', user.id),
  ]);

  if (!entitlement.canGenerate && entitlement.reason) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">New document</h1>
        <Alert tone="warning" title="You can't generate right now">
          {entitlementMessage(entitlement.reason)}
        </Alert>
        <ButtonLink
          href={entitlement.reason === 'payment_failed' ? '/dashboard/billing' : '/pricing'}
          size="lg"
        >
          {entitlement.reason === 'payment_failed' ? 'Update payment method' : 'See plans'}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">New document</h1>
        <p className="mt-2 text-ink-600">
          Describe the job the way you would explain it to a new apprentice. That is enough.
        </p>
      </div>

      <DocumentForm
        defaultTrade={profile?.trade ?? ''}
        defaultState={profile?.state ?? ''}
        enabledTypes={{ toolboxTalks, siteInductions }}
        remaining={entitlement.remaining}
      />
    </div>
  );
}
