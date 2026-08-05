'use client';

import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { Button, Card, Input, Label, Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';

/**
 * Social proof is the hardest asset to get early and the one that moves
 * conversion most. Asking here — after three documents, from inside the product
 * — costs nothing and catches people at the moment they have just got value.
 * Submissions are unpublished until an admin approves them.
 */
export function TestimonialPrompt() {
  const [rating, setRating] = useState(5);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    const form = new FormData(event.currentTarget);

    await fetch('/api/testimonial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quote: form.get('quote'),
        author_name: form.get('author_name'),
        company: form.get('company'),
        rating,
      }),
    });

    setSending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <Card className="border-emerald-200 bg-emerald-50">
        <p className="font-bold text-ink-900">Thanks — genuinely.</p>
        <p className="mt-1 text-sm text-ink-700">
          Word from someone actually on the tools is worth more than anything we can write ourselves.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="font-extrabold text-ink-900">Has this saved you time?</h2>
      <p className="mt-1 text-sm text-ink-600">
        If so, a line about it helps other tradies decide whether to bother. We&apos;ll ask before
        publishing anything.
      </p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <div>
          <Label>Rating</Label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`${value} stars`}
              >
                <Star
                  className={cn(
                    'h-7 w-7',
                    value <= rating ? 'fill-brand-500 text-brand-500' : 'text-ink-300',
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="quote">In your words</Label>
          <Textarea
            id="quote"
            name="quote"
            required
            rows={3}
            placeholder="Used to take me a couple of hours per SWMS. Now it's done before I've finished my coffee."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="author_name">Your name</Label>
            <Input id="author_name" name="author_name" required />
          </div>
          <div>
            <Label htmlFor="company">Business</Label>
            <Input id="company" name="company" />
          </div>
        </div>

        <Button type="submit" disabled={sending}>
          {sending && <Loader2 className="h-4 w-4 animate-spin" />}
          Send it
        </Button>
      </form>
    </Card>
  );
}
