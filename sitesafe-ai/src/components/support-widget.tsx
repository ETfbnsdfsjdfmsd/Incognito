'use client';

import { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { Button, Textarea, Input } from '@/components/ui';
import { trackClient } from '@/components/analytics-provider';

/**
 * A self-hosted contact widget rather than Intercom or Crisp. At this stage
 * support volume is a handful of messages a day, all answered by one person —
 * paying $80/month for a shared inbox we do not need would be the wrong trade.
 * Messages land as email, which is where they get answered anyway.
 */
export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          message: form.get('message'),
          path: window.location.pathname,
        }),
      });
      if (!response.ok) throw new Error('Failed');
      setSent(true);
      trackClient('support_message_sent');
    } catch {
      setError('That did not send. Email hello@sitesafeai.com.au and I will get straight back.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 print:hidden">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-ink-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-ink-100 bg-ink-900 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">Need a hand?</p>
              <p className="text-xs text-ink-300">Usually answered within a couple of hours</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close support" className="p-1">
              <X className="h-4 w-4" />
            </button>
          </div>

          {sent ? (
            <div className="p-5 text-sm text-ink-700">
              <p className="font-semibold text-ink-900">Got it.</p>
              <p className="mt-1">I&apos;ll reply to your email shortly.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3 p-4">
              <Input name="email" type="email" required placeholder="Your email" />
              <Textarea
                name="message"
                required
                rows={4}
                placeholder="What's going on? Paste the job description if a document came out wrong."
              />
              {error && <p className="text-xs text-red-700">{error}</p>}
              <Button type="submit" disabled={sending} className="w-full" size="sm">
                <Send className="h-4 w-4" />
                {sending ? 'Sending…' : 'Send'}
              </Button>
            </form>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((value) => !value)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-900 text-white shadow-lg transition-transform hover:scale-105"
        aria-label={open ? 'Close support' : 'Open support'}
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </div>
  );
}
