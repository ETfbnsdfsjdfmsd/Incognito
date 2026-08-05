'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button, Card, Input, Label, Select, Alert } from '@/components/ui';
import { TRADES, STATES } from '@/lib/ai/prompt';
import { trackClient } from '@/components/analytics-provider';
import type { Profile } from '@/types/db';

/**
 * Kept to one screen with only two required fields. Every extra field here costs
 * activation, and activation (first document generated) is the metric that
 * predicts whether someone ever pays.
 */
export function OnboardingForm({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: form.get('company_name'),
          trade: form.get('trade'),
          state: form.get('state'),
          abn: form.get('abn'),
          phone: form.get('phone'),
          onboarded: true,
        }),
      });
      if (!response.ok) throw new Error('Could not save your details.');

      trackClient('onboarding_completed', { trade: form.get('trade') });
      router.push('/dashboard/new');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.');
      setSaving(false);
    }
  }

  return (
    <Card>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="company_name">Business name</Label>
          <Input
            id="company_name"
            name="company_name"
            required
            defaultValue={profile?.company_name ?? ''}
            placeholder="Marsh Roofing Pty Ltd"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="trade">Your main trade</Label>
            <Select id="trade" name="trade" required defaultValue={profile?.trade ?? ''}>
              <option value="">Select…</option>
              {TRADES.map((trade) => (
                <option key={trade} value={trade}>
                  {trade}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="state">State</Label>
            <Select id="state" name="state" required defaultValue={profile?.state ?? ''}>
              <option value="">Select…</option>
              {STATES.map((state) => (
                <option key={state.code} value={state.code}>
                  {state.code}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="abn">ABN (optional)</Label>
            <Input id="abn" name="abn" defaultValue={profile?.abn ?? ''} placeholder="12 345 678 901" />
          </div>
          <div>
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={profile?.phone ?? ''}
              placeholder="0400 000 000"
            />
          </div>
        </div>

        {error && <Alert tone="danger">{error}</Alert>}

        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save and create my first document
        </Button>

        <p className="text-center text-xs text-ink-500">
          You can change any of this later in settings.
        </p>
      </form>
    </Card>
  );
}
