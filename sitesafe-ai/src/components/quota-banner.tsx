import Link from 'next/link';
import { AlertTriangle, Zap } from 'lucide-react';
import type { Entitlement } from '@/lib/entitlements';
import { entitlementMessage } from '@/lib/entitlements';
import { daysUntil } from '@/lib/utils';

/**
 * Sits above every dashboard page. Three jobs, in priority order: tell someone
 * whose access is blocked exactly why and what fixes it; give trial users a
 * visible clock; and stay out of the way otherwise.
 */
export function QuotaBanner({ entitlement }: { entitlement: Entitlement }) {
  const { subscription, remaining, reason, canGenerate } = entitlement;

  if (!canGenerate && reason) {
    return (
      <div className="border-b border-amber-200 bg-amber-50">
        <div className="container-page flex flex-wrap items-center gap-3 py-3">
          <AlertTriangle className="h-5 w-5 flex-none text-amber-700" />
          <p className="flex-1 text-sm font-semibold text-amber-900">
            {entitlementMessage(reason)}
          </p>
          <Link
            href={reason === 'payment_failed' ? '/dashboard/billing' : '/pricing'}
            className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-bold text-white hover:bg-ink-800"
          >
            {reason === 'payment_failed' ? 'Update payment' : 'See plans'}
          </Link>
        </div>
      </div>
    );
  }

  if (subscription.plan === 'trial') {
    const days = daysUntil(subscription.trial_ends_at);
    return (
      <div className="border-b border-brand-200 bg-brand-50">
        <div className="container-page flex flex-wrap items-center gap-3 py-3">
          <Zap className="h-5 w-5 flex-none text-brand-700" />
          <p className="flex-1 text-sm font-semibold text-brand-900">
            Free trial — {remaining} {remaining === 1 ? 'document' : 'documents'} left
            {days > 0 && `, ${days} ${days === 1 ? 'day' : 'days'} remaining`}
          </p>
          <Link
            href="/pricing"
            className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-bold text-white hover:bg-ink-800"
          >
            Choose a plan
          </Link>
        </div>
      </div>
    );
  }

  // Warn before they hit the wall, not after.
  if (Number.isFinite(remaining) && remaining <= 2) {
    return (
      <div className="border-b border-ink-200 bg-white">
        <div className="container-page flex flex-wrap items-center gap-3 py-2.5">
          <p className="flex-1 text-sm text-ink-700">
            <strong>{remaining}</strong> {remaining === 1 ? 'document' : 'documents'} left this
            month on your plan.
          </p>
          <Link href="/pricing" className="text-sm font-bold text-ink-900 underline">
            Upgrade
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
