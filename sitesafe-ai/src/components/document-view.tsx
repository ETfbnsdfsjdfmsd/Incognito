import { cn, formatDate } from '@/lib/utils';
import { STATES } from '@/lib/ai/prompt';
import type { Profile, SafetyDocument } from '@/types/db';

const RISK_TONE: Record<string, string> = {
  Low: 'bg-emerald-100 text-emerald-800',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-orange-100 text-orange-800',
  Extreme: 'bg-red-100 text-red-800',
};

function Section({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <section className="border-t border-ink-200 px-6 py-5">
      <h2 className="mb-2.5 text-sm font-extrabold uppercase tracking-wide text-ink-900">
        {title}
      </h2>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
            <span className="mt-2 h-1 w-1 flex-none rounded-full bg-ink-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The document as the customer and the builder see it. Also the print target —
 * `@media print` in globals.css strips the chrome, so Ctrl+P produces a usable
 * copy even if the PDF route is having a bad day.
 */
export function DocumentView({
  document,
  profile,
}: {
  document: SafetyDocument;
  profile: Profile | null;
}) {
  const content = document.content;
  if (!content) return null;

  const jurisdiction = STATES.find((state) => state.code === document.state);

  return (
    <article className="print-page overflow-hidden rounded-xl border border-ink-200 bg-white">
      {/* Header block — the part a principal contractor scans first */}
      <header className="border-b-4 border-brand-500 bg-ink-900 px-6 py-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-400">
              {document.type === 'swms' ? 'Safe Work Method Statement' : document.title}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold leading-tight">{document.title}</h1>
          </div>
          {profile?.company_name && (
            <div className="text-right text-sm">
              <p className="font-bold">{profile.company_name}</p>
              {profile.abn && <p className="text-ink-300">ABN {profile.abn}</p>}
              {profile.phone && <p className="text-ink-300">{profile.phone}</p>}
            </div>
          )}
        </div>

        <dl className="mt-5 grid gap-3 border-t border-ink-700 pt-4 text-sm sm:grid-cols-3">
          {document.site_address && (
            <div>
              <dt className="text-xs text-ink-400">Site</dt>
              <dd className="font-semibold">{document.site_address}</dd>
            </div>
          )}
          {document.principal_contractor && (
            <div>
              <dt className="text-xs text-ink-400">Principal contractor</dt>
              <dd className="font-semibold">{document.principal_contractor}</dd>
            </div>
          )}
          <div>
            <dt className="text-xs text-ink-400">Prepared</dt>
            <dd className="font-semibold">
              {formatDate(document.created_at)} · v{document.version}
            </dd>
          </div>
        </dl>
      </header>

      <section className="px-6 py-5">
        <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-ink-900">
          Scope of work
        </h2>
        <p className="text-sm leading-relaxed text-ink-700">{content.summary}</p>
      </section>

      {document.high_risk_work.length > 0 && (
        <section className="border-t border-ink-200 bg-red-50 px-6 py-5">
          <h2 className="mb-2.5 text-sm font-extrabold uppercase tracking-wide text-red-900">
            High risk construction work
          </h2>
          <ul className="space-y-1.5">
            {document.high_risk_work.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-red-900">
                <span className="mt-2 h-1 w-1 flex-none rounded-full bg-red-500" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Activity table — the substance of the document */}
      <section className="border-t border-ink-200 px-6 py-5">
        <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wide text-ink-900">
          Work steps, hazards and controls
        </h2>

        <div className="space-y-4">
          {content.activities.map((activity, index) => (
            <div key={activity.step} className="rounded-lg border border-ink-200">
              <div className="flex flex-wrap items-center gap-2 border-b border-ink-100 bg-ink-50 px-4 py-2.5">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded bg-ink-900 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="flex-1 text-sm font-bold text-ink-900">{activity.step}</h3>
                <span
                  className={cn(
                    'rounded px-2 py-0.5 text-[11px] font-bold',
                    RISK_TONE[activity.initialRisk],
                  )}
                >
                  {activity.initialRisk}
                </span>
                <span className="text-xs text-ink-400">→</span>
                <span
                  className={cn(
                    'rounded px-2 py-0.5 text-[11px] font-bold',
                    RISK_TONE[activity.residualRisk],
                  )}
                >
                  {activity.residualRisk}
                </span>
              </div>

              <div className="grid gap-4 p-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                    Hazards
                  </p>
                  <ul className="space-y-1">
                    {activity.hazards.map((hazard) => (
                      <li key={hazard} className="text-sm leading-snug text-ink-700">
                        · {hazard}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                    Control measures
                  </p>
                  <ul className="space-y-1">
                    {activity.controls.map((control) => (
                      <li key={control} className="text-sm leading-snug text-ink-700">
                        · {control}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-ink-100 px-4 py-2.5 text-xs text-ink-600">
                <span>
                  <strong className="text-ink-800">Responsible:</strong> {activity.responsible}
                </span>
                <span>
                  <strong className="text-ink-800">Hierarchy:</strong>{' '}
                  {activity.hierarchy.join(', ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Section title="Personal protective equipment" items={content.ppe} />
      <Section title="Plant and equipment" items={content.plantAndEquipment} />
      <Section title="Permits, licences and competencies" items={content.permitsAndLicences} />
      <Section title="Training and competency" items={content.trainingAndCompetency} />
      <Section title="Emergency procedures" items={content.emergencyProcedures} />
      <Section title="Applicable legislation and standards" items={content.legislation} />

      {content.reviewNotes.length > 0 && (
        <section className="border-t border-ink-200 bg-amber-50 px-6 py-5">
          <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-amber-900">
            Before you sign this off
          </h2>
          <p className="mb-3 text-sm text-amber-800">
            These are the things we could not know about your site. Confirm each one.
          </p>
          <ul className="space-y-2">
            {content.reviewNotes.map((note) => (
              <li key={note} className="flex gap-2.5 text-sm leading-relaxed text-amber-900">
                <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded border-2 border-amber-500" />
                {note}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sign-off block — legally the most important part of the page */}
      <section className="border-t-2 border-ink-900 px-6 py-5">
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-ink-900">
          Review and approval
        </h2>
        {document.reviewed_at ? (
          <p className="text-sm text-ink-700">
            Reviewed and approved by{' '}
            <strong className="text-ink-900">{document.reviewed_by_name}</strong> on{' '}
            {formatDate(document.reviewed_at)}.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {['Reviewed by', 'Signature', 'Date'].map((label) => (
              <div key={label}>
                <p className="mb-6 text-xs text-ink-500">{label}</p>
                <div className="border-b border-ink-400" />
              </div>
            ))}
          </div>
        )}

        <p className="mt-5 border-t border-ink-100 pt-4 text-xs leading-relaxed text-ink-500">
          This document was drafted with AI assistance and must be reviewed, adjusted and approved
          by a competent person before use. It must be prepared in consultation with the workers who
          will carry out the work, as required under
          {jurisdiction ? ` the ${jurisdiction.act}` : ' the applicable WHS legislation'}. It is not
          legal or safety advice.
        </p>
      </section>
    </article>
  );
}
