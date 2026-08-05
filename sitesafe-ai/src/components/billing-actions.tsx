'use client';

import { useState } from 'react';
import { Loader2, ExternalLink, Package } from 'lucide-react';
import { Button } from '@/components/ui';
import { formatAud } from '@/lib/utils';
import { trackClient } from '@/components/analytics-provider';

export function BillingActions({
  hasStripeCustomer,
  creditPack,
}: {
  hasStripeCustomer: boolean;
  creditPack: { name: string; priceAud: number; documents: number };
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function openPortal() {
    setPending('portal');
    setError(null);
    try {
      const response = await fetch('/api/stripe/portal', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.location.href = data.url;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open the billing portal.');
      setPending(null);
    }
  }

  async function buyCredits() {
    setPending('credits');
    setError(null);
    trackClient('checkout_started', { tier: 'credit_pack' });
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: 'credit_pack', interval: 'month' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.location.href = data.url;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start checkout.');
      setPending(null);
    }
  }

  return (
    <div className="mt-6 border-t border-ink-100 pt-5">
      <div className="flex flex-wrap gap-3">
        {hasStripeCustomer && (
          <Button variant="ghost" onClick={openPortal} disabled={pending !== null}>
            {pending === 'portal' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ExternalLink className="h-4 w-4" />
            )}
            Payment method &amp; invoices
          </Button>
        )}

        <Button variant="ghost" onClick={buyCredits} disabled={pending !== null}>
          {pending === 'credits' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Package className="h-4 w-4" />
          )}
          Buy {creditPack.name} — {formatAud(creditPack.priceAud)}
        </Button>
      </div>

      <p className="mt-3 text-xs text-ink-500">
        Top-up documents never expire and are used only after your monthly allowance runs out.
      </p>

      {error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
