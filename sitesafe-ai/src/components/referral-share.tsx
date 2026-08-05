'use client';

import { useState } from 'react';
import { Copy, Check, MessageCircle, Mail } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { trackClient } from '@/components/analytics-provider';

/**
 * The share message is pre-written and specific. A blank "share your link"
 * button gets used far less than one that hands over something worth sending —
 * most people will not compose the pitch themselves.
 */
const MESSAGE =
  "Mate, this thing writes your SWMS for you. Describe the job in a couple of sentences and it spits out a proper one with your ABN on it. Been using it for a few weeks. $20 off your first month with my link:";

export function ReferralShare({ link, code }: { link: string; code: string }) {
  const [copied, setCopied] = useState<string | null>(null);

  function copy(value: string, label: string) {
    void navigator.clipboard.writeText(value);
    setCopied(label);
    trackClient('referral_shared', { method: label });
    setTimeout(() => setCopied(null), 2000);
  }

  const smsBody = encodeURIComponent(`${MESSAGE} ${link}`);

  return (
    <Card className="border-brand-200 bg-brand-50">
      <h2 className="font-extrabold text-ink-900">Your link</h2>

      <div className="mt-3 flex flex-wrap gap-2">
        <code className="flex-1 truncate rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-800">
          {link}
        </code>
        <Button onClick={() => copy(link, 'link')} variant="secondary">
          {copied === 'link' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied === 'link' ? 'Copied' : 'Copy'}
        </Button>
      </div>

      <p className="mt-3 text-sm text-ink-600">
        Or just tell them your code: <strong className="text-ink-900">{code}</strong>
      </p>

      <div className="mt-5 border-t border-brand-200 pt-4">
        <p className="mb-2 text-sm font-semibold text-ink-800">Ready-made message</p>
        <p className="rounded-lg border border-ink-200 bg-white p-3 text-sm leading-relaxed text-ink-700">
          {MESSAGE} {link}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" onClick={() => copy(`${MESSAGE} ${link}`, 'message')}>
            {copied === 'message' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied === 'message' ? 'Copied' : 'Copy message'}
          </Button>
          <a
            href={`sms:?&body=${smsBody}`}
            onClick={() => trackClient('referral_shared', { method: 'sms' })}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-white"
          >
            <MessageCircle className="h-4 w-4" />
            Text it
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent('This does your SWMS for you')}&body=${smsBody}`}
            onClick={() => trackClient('referral_shared', { method: 'email' })}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:bg-white"
          >
            <Mail className="h-4 w-4" />
            Email it
          </a>
        </div>
      </div>
    </Card>
  );
}
