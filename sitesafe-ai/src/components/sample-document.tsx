import { cn } from '@/lib/utils';
import type { DocumentContent } from '@/types/db';

/**
 * A real, representative output shown on the landing page. Buyers of compliance
 * software do not believe claims about quality — they believe the artefact. This
 * is the single most persuasive thing on the site, so it is the actual shape and
 * depth of a generated document, not a prettied-up illustration.
 */
const SAMPLE: Pick<DocumentContent, 'activities' | 'reviewNotes'> = {
  activities: [
    {
      step: 'Erect and inspect scaffold to the roof perimeter',
      hazards: [
        'Fall from the working platform during erection',
        'Scaffold overturning on soft or uneven ground',
        'Components dropped onto the yard below',
      ],
      initialRisk: 'High',
      controls: [
        'Scaffold erected by a worker holding a basic scaffolding high risk work licence',
        'Sole boards used on soft ground and base plates levelled before lifts commence',
        'Handover certificate completed and scafftag hung green before any trade accesses it',
        'Exclusion zone at ground level with mesh fencing for the duration of erection',
      ],
      hierarchy: ['Engineering', 'Administrative'],
      residualRisk: 'Low',
      responsible: 'Licensed scaffolder',
    },
    {
      step: 'Remove existing roof sheeting and load to chute',
      hazards: [
        'Fall through fragile or corroded sheeting',
        'Sheets catching wind during removal and transfer',
        'Sharp edges and exposed fixings causing lacerations',
      ],
      initialRisk: 'Extreme',
      controls: [
        'Corroded and fragile areas identified at pre-start and marked with spray paint before access',
        'Crawl boards placed over any area identified as fragile; no walking on unsupported sheets',
        'Work ceases when wind exceeds the speed nominated at pre-start; sheets restrained during transfer',
        'Cut-resistant gloves worn for all sheet handling and offcuts placed directly into the chute',
      ],
      hierarchy: ['Elimination', 'Engineering', 'Administrative', 'PPE'],
      residualRisk: 'Medium',
      responsible: 'Site supervisor',
    },
  ],
  reviewNotes: [
    'Confirm the wind speed threshold at which your crew stops work and record it at pre-start.',
    'Confirm whether the existing sheeting predates 1990 — if so, treat as asbestos-containing until tested.',
    'Insert the site emergency contact and the nearest hospital before issuing this document.',
  ],
};

const RISK_TONE: Record<string, string> = {
  Low: 'bg-emerald-100 text-emerald-800',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-orange-100 text-orange-800',
  Extreme: 'bg-red-100 text-red-800',
};

export function SampleDocument({ compact = false }: { compact?: boolean }) {
  const activities = compact ? SAMPLE.activities.slice(0, 1) : SAMPLE.activities;

  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-ink-200 bg-ink-50 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-ink-900">SWMS — Roof Sheeting Replacement</p>
          <p className="text-xs text-ink-500">Sample output · NSW · High risk construction work</p>
        </div>
        <span className="rounded bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-ink-900">
          SAMPLE
        </span>
      </div>

      <div className={cn('space-y-4 p-4', compact && 'max-h-[420px] overflow-hidden')}>
        {activities.map((activity) => (
          <div key={activity.step} className="rounded-lg border border-ink-200 p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <h4 className="flex-1 text-sm font-bold text-ink-900">{activity.step}</h4>
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[11px] font-bold',
                  RISK_TONE[activity.initialRisk],
                )}
              >
                {activity.initialRisk}
              </span>
              <span className="text-xs text-ink-400">→</span>
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[11px] font-bold',
                  RISK_TONE[activity.residualRisk],
                )}
              >
                {activity.residualRisk}
              </span>
            </div>

            <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-ink-500">
              Hazards
            </p>
            <ul className="mb-3 space-y-0.5">
              {activity.hazards.map((hazard) => (
                <li key={hazard} className="text-[13px] leading-snug text-ink-700">
                  · {hazard}
                </li>
              ))}
            </ul>

            <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-ink-500">
              Controls
            </p>
            <ul className="space-y-0.5">
              {activity.controls.map((control) => (
                <li key={control} className="text-[13px] leading-snug text-ink-700">
                  · {control}
                </li>
              ))}
            </ul>
          </div>
        ))}

        {!compact && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">
              Before you sign this
            </p>
            <ul className="space-y-1">
              {SAMPLE.reviewNotes.map((note) => (
                <li key={note} className="text-[13px] leading-snug text-amber-900">
                  · {note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {compact && (
        <div className="border-t border-ink-200 bg-ink-50 px-4 py-2.5 text-center text-xs font-semibold text-ink-600">
          + 7 more work steps, PPE, permits, emergency procedures and legislation
        </div>
      )}
    </div>
  );
}
