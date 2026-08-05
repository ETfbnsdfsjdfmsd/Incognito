'use client';

import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { trackClient } from '@/components/analytics-provider';

/**
 * Email capture for visitors who are not ready to sign up. Cheap to run and the
 * only way to get a second shot at traffic we already paid for.
 */
export function WaitlistForm({ source }: { source: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    const email = new FormData(event.currentTarget).get('email');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source }),
      });
      if (!response.ok) throw new Error();
      setStatus('done');
      trackClient('waitlist_joined', { source });
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <p className="text-sm font-semibold text-brand-400">
        Sent. Check your inbox in the next minute.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row">
      <Input
        name="email"
        type="email"
        required
        placeholder="you@yourtrade.com.au"
        aria-label="Email address"
        className="flex-1 border-ink-600 bg-ink-800 text-white placeholder:text-ink-400"
      />
      <Button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending…' : 'Send it'}
      </Button>
      {status === 'error' && (
        <p className="text-sm text-red-400">That did not work. Try again in a moment.</p>
      )}
    </form>
  );
}
