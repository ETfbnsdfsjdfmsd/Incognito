'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { PLANS, PLAN_ORDER, annualSavingPercent, type BillingInterval } from '@/lib/plans';
import { formatAud, cn } from '@/lib/utils';
import { trackClient } from '@/components/analytics-provider';

export function PricingTable({ currentTier }: { currentTier?: string }) {
  const [interval, setInterval] = useState<BillingInterval>('month');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function checkout(tier: string) {
    setPending(tier);
    setError(null);
    trackClient('checkout_started', { tier, interval });

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, interval }),
      });

      if (response.status === 401) {
        router.push(`/signup?next=/pricing&intent=${tier}`);
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Checkout failed');
      window.location.href = data.url;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start checkout.');
      setPending(null);
    }
  }

  return (
    <div>
      <div className="mb-10 flex justify-center">
        <div className="inline-flex rounded-lg border border-ink-200 bg-ink-50 p-1">
          {(['month', 'year'] as const).map((value) => (
            <button
              key={value}
              onClick={() => setInterval(value)}
              className={cn(
                'rounded-md px-4 py-2 text-sm font-semibold transition-colors',
                interval === value ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-600',
              )}
            >
              {value === 'month' ? 'Monthly' : 'Annual'}
              {value === 'year' && (
                <span className="ml-1.5 text-xs font-bold text-emerald-700">2 months free</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {PLAN_ORDER.map((tier) => {
          const plan = PLANS[tier];
          const price = interval === 'month' ? plan.monthlyPriceAud : plan.annualPriceAud;
          const isCurrent = currentTier === tier;

          return (
            <Card
              key={tier}
              className={cn(
                'flex flex-col',
                plan.highlight && 'border-2 border-brand-500 shadow-lg lg:-mt-3 lg:mb-3',
              )}
            >
              <div className="mb-5">
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-ink-900">{plan.name}</h3>
                  {plan.highlight && <Badge tone="brand">Most popular</Badge>}
                  {isCurrent && <Badge tone="success">Current plan</Badge>}
                </div>
                <p className="text-sm text-ink-500">{plan.tagline}</p>
              </div>

              <div className="mb-5">
                <span className="text-4xl font-extrabold tracking-tight text-ink-900">
                  {formatAud(price)}
                </span>
                <span className="text-sm text-ink-500">
                  /{interval === 'month' ? 'month' : 'year'}
                </span>
                {interval === 'year' && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    Save {annualSavingPercent(plan)}% versus monthly
                  </p>
                )}
              </div>

              <ul className="mb-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-sm text-ink-700">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => checkout(tier)}
                disabled={pending !== null || isCurrent}
                variant={plan.highlight ? 'primary' : 'secondary'}
                className="w-full"
              >
                {pending === tier && <Loader2 className="h-4 w-4 animate-spin" />}
                {isCurrent ? 'Your plan' : `Choose ${plan.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      {error && (
        <p className="mt-6 text-center text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <p className="mt-8 text-center text-sm text-ink-500">
        All prices in AUD and include GST. Cancel any time from your dashboard.
      </p>
    </div>
  );
}
