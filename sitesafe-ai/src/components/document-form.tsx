'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { Button, Input, Label, Select, Textarea, Card, Alert } from '@/components/ui';
import { HIGH_RISK_WORK, TRADES, STATES } from '@/lib/ai/prompt';
import { trackClient } from '@/components/analytics-provider';
import { cn } from '@/lib/utils';
import type { DocType } from '@/types/db';

const EXAMPLES: Record<string, string> = {
  Roofing:
    'Replacing the tile roof on a two-storey house in Penrith. Scaffold going up Monday, old tiles going down a chute into a skip in the driveway. Three of us on site.',
  Electrical:
    'Rough-in and fit-off for a first-floor extension. Running new circuits back to the existing board, board upgrade at the end. Ceiling access via a platform ladder.',
  Plumbing:
    'Replacing a sewer line in the back yard. Trench about 1.8m deep, excavator on site, connecting into the existing council main at the boundary.',
};

/** Progress copy shown while the model works. Generation takes 60–120 seconds
 *  and a bare spinner over that long reads as broken. */
const STAGES = [
  'Reading the job…',
  'Breaking the work into steps…',
  'Identifying hazards for each step…',
  'Selecting controls down the hierarchy…',
  'Checking against WHS requirements…',
  'Writing it up…',
];

export function DocumentForm({
  defaultTrade,
  defaultState,
  enabledTypes,
  remaining,
}: {
  defaultTrade: string;
  defaultState: string;
  enabledTypes: { toolboxTalks: boolean; siteInductions: boolean };
  remaining: number;
}) {
  const router = useRouter();
  const [type, setType] = useState<DocType>('swms');
  const [trade, setTrade] = useState(defaultTrade);
  const [jobDescription, setJobDescription] = useState('');
  const [highRisk, setHighRisk] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const docTypes: Array<{ value: DocType; label: string; hint: string }> = [
    { value: 'swms', label: 'SWMS', hint: 'Required for high risk construction work' },
    { value: 'risk_assessment', label: 'Risk assessment', hint: 'Broader site hazard review' },
    { value: 'jsa', label: 'JSA', hint: 'Job safety analysis' },
    ...(enabledTypes.toolboxTalks
      ? [{ value: 'toolbox_talk' as DocType, label: 'Toolbox talk', hint: 'Short pre-start briefing' }]
      : []),
    ...(enabledTypes.siteInductions
      ? [{ value: 'site_induction' as DocType, label: 'Site induction', hint: 'For workers arriving on site' }]
      : []),
  ];

  function toggleHighRisk(item: string) {
    setHighRisk((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setStage(0);
    trackClient('document_started', { type, trade, highRiskCount: highRisk.length });

    const ticker = setInterval(
      () => setStage((current) => Math.min(current + 1, STAGES.length - 1)),
      12_000,
    );

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          jobDescription,
          trade: trade || null,
          state: form.get('state') || null,
          siteAddress: form.get('site_address') || null,
          principalContractor: form.get('principal_contractor') || null,
          highRiskWork: highRisk,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Generation failed.');

      trackClient('document_generated', { type, documentId: data.id });
      router.push(`/dashboard/documents/${data.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.');
      setLoading(false);
    } finally {
      clearInterval(ticker);
    }
  }

  if (loading) {
    return (
      <Card className="py-14 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-500" />
        <p className="mt-5 text-lg font-bold text-ink-900">{STAGES[stage]}</p>
        <p className="mt-2 text-sm text-ink-600">
          This usually takes about ninety seconds. Leave the tab open.
        </p>
        <div className="mx-auto mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-ink-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-1000"
            style={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
          />
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <Label>Document type</Label>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {docTypes.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setType(option.value)}
              className={cn(
                'rounded-lg border p-3 text-left transition-colors',
                type === option.value
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-ink-200 hover:border-ink-300',
              )}
            >
              <span className="block font-bold text-ink-900">{option.label}</span>
              <span className="mt-0.5 block text-xs text-ink-600">{option.hint}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <Label htmlFor="job_description">What's the job?</Label>
        <Textarea
          id="job_description"
          required
          minLength={20}
          rows={5}
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder={
            EXAMPLES[trade] ??
            'e.g. Replacing the tile roof on a two-storey house in Penrith. Scaffold going up Monday, old tiles going down a chute into a skip in the driveway.'
          }
        />
        <p className="mt-2 text-xs text-ink-500">
          Where it is, what you're doing, what plant or access is involved. Two or three sentences.
        </p>
        {EXAMPLES[trade] && jobDescription.length === 0 && (
          <button
            type="button"
            onClick={() => setJobDescription(EXAMPLES[trade])}
            className="mt-2 text-xs font-semibold text-brand-700 underline"
          >
            Use the {trade.toLowerCase()} example
          </button>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="trade">Trade</Label>
            <Select
              id="trade"
              name="trade"
              value={trade}
              onChange={(event) => setTrade(event.target.value)}
            >
              <option value="">Select a trade</option>
              {TRADES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="state">State or territory</Label>
            <Select id="state" name="state" defaultValue={defaultState}>
              <option value="">Not specified</option>
              {STATES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.code} — {option.regulator}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="site_address">Site address (optional)</Label>
            <Input id="site_address" name="site_address" placeholder="12 Example St, Penrith" />
          </div>
          <div>
            <Label htmlFor="principal_contractor">Principal contractor (optional)</Label>
            <Input id="principal_contractor" name="principal_contractor" placeholder="ABC Builders" />
          </div>
        </div>
      </Card>

      <Card>
        <Label>High risk construction work</Label>
        <p className="mb-3 text-xs text-ink-600">
          Tick everything that applies. Each one gets addressed explicitly — a SWMS that omits an
          identified category is non-compliant on its face.
        </p>
        <div className="grid max-h-64 gap-1.5 overflow-y-auto rounded-lg border border-ink-200 p-3 sm:grid-cols-2">
          {HIGH_RISK_WORK.map((item) => (
            <label
              key={item}
              className="flex cursor-pointer items-start gap-2 rounded p-1.5 text-sm hover:bg-ink-50"
            >
              <input
                type="checkbox"
                checked={highRisk.includes(item)}
                onChange={() => toggleHighRisk(item)}
                className="mt-0.5 h-4 w-4 flex-none accent-brand-500"
              />
              <span className="leading-snug text-ink-700">{item}</span>
            </label>
          ))}
        </div>
        {type === 'swms' && highRisk.length === 0 && (
          <p className="mt-2 text-xs text-amber-700">
            Nothing ticked. A SWMS is only legally required when high risk construction work is
            involved — if none applies, a risk assessment may be the better fit.
          </p>
        )}
      </Card>

      {error && <Alert tone="danger">{error}</Alert>}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={jobDescription.trim().length < 20}>
          <Sparkles className="h-5 w-5" />
          Generate document
        </Button>
        <p className="text-sm text-ink-500">
          {Number.isFinite(remaining) ? `${remaining} remaining` : 'Unlimited'} · uses one document
        </p>
      </div>
    </form>
  );
}
