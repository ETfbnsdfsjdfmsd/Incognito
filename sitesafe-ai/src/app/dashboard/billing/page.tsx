import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/supabase/server';
import { getEntitlement } from '@/lib/entitlements';
import { Card, Badge } from '@/components/ui';
import { PricingTable } from '@/components/pricing-table';
import { BillingActions } from '@/components/billing-actions';
import { formatDate } from '@/lib/utils';
import { CREDIT_PACK, planFor } from '@/lib/plans';
import { formatAud } from '@/lib/utils';

export const metadata = { title: 'Billing' };

export default async function BillingPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const entitlement = await getEntitlement(user.id);
  const { subscription } = entitlement;
  const plan = planFor(subscription.plan);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Billing</h1>
        <p className="mt-1 text-ink-600">Manage your plan, payment method and invoices.</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <h2 className="text-xl font-extrabold capitalize text-ink-900">
                {plan?.name ?? 'Free trial'}
              </h2>
              <Badge
                tone={
                  subscription.status === 'active'
                    ? 'success'
                    : subscription.status === 'trialing'
                      ? 'brand'
                      : 'danger'
                }
              >
                {subscription.status}
              </Badge>
            </div>

            {plan ? (
              <p className="text-sm text-ink-600">
                {formatAud(plan.monthlyPriceAud)}/month ·{' '}
                {Number.isFinite(plan.monthlyDocuments)
                  ? `${plan.monthlyDocuments} documents`
                  : 'Unlimited documents'}
              </p>
            ) : (
              <p className="text-sm text-ink-600">
                {subscription.trial_ends_at
                  ? `Trial ends ${formatDate(subscription.trial_ends_at)}`
                  : 'Free trial'}
              </p>
            )}

            {subscription.current_period_end && (
              <p className="mt-1 text-sm text-ink-500">
                {subscription.cancel_at_period_end ? 'Access ends' : 'Renews'}{' '}
                {formatDate(subscription.current_period_end)}
              </p>
            )}

            {subscription.extra_credits > 0 && (
              <p className="mt-2 text-sm font-semibold text-emerald-700">
                + {subscription.extra_credits} top-up documents (never expire)
              </p>
            )}
          </div>

          <div className="text-right">
            <p className="text-sm text-ink-500">Used this period</p>
            <p className="text-3xl font-extrabold text-ink-900">
              {entitlement.used}
              <span className="text-base font-semibold text-ink-400">
                {' '}
                / {Number.isFinite(entitlement.allowance) ? entitlement.allowance : '∞'}
              </span>
            </p>
          </div>
        </div>

        <BillingActions
          hasStripeCustomer={Boolean(subscription.stripe_customer_id)}
          creditPack={CREDIT_PACK}
        />
      </Card>

      <section>
        <h2 className="mb-5 text-xl font-extrabold tracking-tight text-ink-900">
          {plan ? 'Change plan' : 'Choose a plan'}
        </h2>
        <PricingTable currentTier={subscription.plan} />
      </section>
    </div>
  );
}
