'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Check } from 'lucide-react';
import { Button, Card, Input, Label, Select, Alert } from '@/components/ui';
import { TRADES, STATES } from '@/lib/ai/prompt';
import type { Profile } from '@/types/db';

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.get('full_name'),
          company_name: form.get('company_name'),
          abn: form.get('abn'),
          phone: form.get('phone'),
          trade: form.get('trade'),
          state: form.get('state'),
          marketing_opt_in: form.get('marketing_opt_in') === 'on',
        }),
      });
      if (!response.ok) throw new Error('Could not save.');
      setSaved(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="full_name">Your name</Label>
            <Input id="full_name" name="full_name" defaultValue={profile?.full_name ?? ''} />
          </div>
          <div>
            <Label htmlFor="company_name">Business name</Label>
            <Input
              id="company_name"
              name="company_name"
              defaultValue={profile?.company_name ?? ''}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="abn">ABN</Label>
            <Input id="abn" name="abn" defaultValue={profile?.abn ?? ''} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" defaultValue={profile?.phone ?? ''} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="trade">Main trade</Label>
            <Select id="trade" name="trade" defaultValue={profile?.trade ?? ''}>
              <option value="">Not set</option>
              {TRADES.map((trade) => (
                <option key={trade} value={trade}>
                  {trade}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="state">State</Label>
            <Select id="state" name="state" defaultValue={profile?.state ?? ''}>
              <option value="">Not set</option>
              {STATES.map((state) => (
                <option key={state.code} value={state.code}>
                  {state.code}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-lg border border-ink-200 p-3">
          <input
            type="checkbox"
            name="marketing_opt_in"
            defaultChecked={profile?.marketing_opt_in ?? true}
            className="mt-0.5 h-4 w-4 accent-brand-500"
          />
          <span className="text-sm text-ink-700">
            Send me product updates and WHS guides. Billing and account emails are sent regardless.
          </span>
        </label>

        {error && <Alert tone="danger">{error}</Alert>}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <Check className="h-4 w-4" />
              Saved
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}
