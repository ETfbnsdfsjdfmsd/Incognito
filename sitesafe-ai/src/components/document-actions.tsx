'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Printer, CheckCircle2, Loader2, Share2 } from 'lucide-react';
import { Button, Card, Input, Label } from '@/components/ui';
import { trackClient } from '@/components/analytics-provider';
import type { SafetyDocument } from '@/types/db';

export function DocumentActions({ document: doc }: { document: SafetyDocument }) {
  const router = useRouter();
  const [signing, setSigning] = useState(false);
  const [showSignOff, setShowSignOff] = useState(false);
  const [copied, setCopied] = useState(false);

  async function approve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSigning(true);
    const name = String(new FormData(event.currentTarget).get('reviewer'));

    await fetch(`/api/documents/${doc.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewedByName: name }),
    });

    setSigning(false);
    setShowSignOff(false);
    router.refresh();
  }

  function share() {
    void navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    trackClient('document_shared', { documentId: doc.id });
    setTimeout(() => setCopied(false), 2000);
  }

  if (doc.status === 'failed') return null;

  return (
    <div className="no-print space-y-4">
      <Card className="flex flex-wrap items-center gap-3">
        <a
          href={`/api/documents/${doc.id}/pdf`}
          onClick={() => trackClient('document_downloaded', { documentId: doc.id })}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-[15px] font-semibold text-ink-900 hover:bg-brand-400"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </a>

        <Button variant="ghost" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print
        </Button>

        <Button variant="ghost" onClick={share}>
          <Share2 className="h-4 w-4" />
          {copied ? 'Link copied' : 'Copy link'}
        </Button>

        {!doc.reviewed_at && (
          <Button variant="secondary" onClick={() => setShowSignOff((value) => !value)}>
            <CheckCircle2 className="h-4 w-4" />
            Sign off
          </Button>
        )}
      </Card>

      {showSignOff && (
        <Card className="border-emerald-200 bg-emerald-50">
          <h3 className="font-bold text-ink-900">Sign off as reviewed</h3>
          <p className="mt-1.5 text-sm text-ink-700">
            Confirm you have read the review notes, adjusted anything that does not match your site,
            and consulted the workers who will do the work. Your name is recorded on the document.
          </p>
          <form onSubmit={approve} className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Label htmlFor="reviewer">Reviewed by</Label>
              <Input id="reviewer" name="reviewer" required placeholder="Your full name" />
            </div>
            <Button type="submit" disabled={signing}>
              {signing && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm sign-off
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
