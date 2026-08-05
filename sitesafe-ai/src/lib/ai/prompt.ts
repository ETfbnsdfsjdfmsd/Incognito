import type { DocType } from '@/types/db';

/** The 19 high risk construction work categories in the model WHS Regulations
 *  (reg 291). If a job touches any of these, a SWMS is legally mandatory —
 *  which is exactly why this list drives our intake form. */
export const HIGH_RISK_WORK = [
  'Risk of a person falling more than 2 metres',
  'Work on a telecommunication tower',
  'Demolition of load-bearing structure',
  'Likely to involve disturbing asbestos',
  'Structural alterations requiring temporary support',
  'Work in or near a confined space',
  'Work in or near a shaft or trench deeper than 1.5m, or a tunnel',
  'Use of explosives',
  'Work on or near pressurised gas mains or piping',
  'Work on or near chemical, fuel or refrigerant lines',
  'Work on or near energised electrical installations or services',
  'Work in an area that may have a contaminated or flammable atmosphere',
  'Tilt-up or precast concrete work',
  'Work on, in or adjacent to a road, railway or other traffic corridor',
  'Work in an area with movement of powered mobile plant',
  'Work in an area with artificial extremes of temperature',
  'Work in or near water or other liquid with a risk of drowning',
  'Diving work',
  'Work in an area with a risk of falling objects',
] as const;

export const TRADES = [
  'Carpentry',
  'Electrical',
  'Plumbing',
  'Roofing',
  'Concreting',
  'Bricklaying',
  'Painting',
  'Plastering',
  'Tiling',
  'Landscaping',
  'Excavation & earthworks',
  'Scaffolding',
  'Demolition',
  'HVAC',
  'Glazing',
  'Waterproofing',
  'Fencing',
  'Solar installation',
  'Civil works',
  'General building',
] as const;

export const STATES = [
  { code: 'NSW', regulator: 'SafeWork NSW', act: 'Work Health and Safety Act 2011 (NSW)' },
  { code: 'VIC', regulator: 'WorkSafe Victoria', act: 'Occupational Health and Safety Act 2004 (Vic)' },
  { code: 'QLD', regulator: 'Workplace Health and Safety Queensland', act: 'Work Health and Safety Act 2011 (Qld)' },
  { code: 'WA', regulator: 'WorkSafe WA', act: 'Work Health and Safety Act 2020 (WA)' },
  { code: 'SA', regulator: 'SafeWork SA', act: 'Work Health and Safety Act 2012 (SA)' },
  { code: 'TAS', regulator: 'WorkSafe Tasmania', act: 'Work Health and Safety Act 2012 (Tas)' },
  { code: 'ACT', regulator: 'WorkSafe ACT', act: 'Work Health and Safety Act 2011 (ACT)' },
  { code: 'NT', regulator: 'NT WorkSafe', act: 'Work Health and Safety (National Uniform Legislation) Act 2011 (NT)' },
] as const;

const DOC_BRIEFS: Record<DocType, string> = {
  swms: 'a Safe Work Method Statement (SWMS) for high risk construction work',
  risk_assessment: 'a site risk assessment',
  toolbox_talk:
    'a toolbox talk: a short pre-start briefing a supervisor reads to the crew, covering one topic in plain language',
  jsa: 'a Job Safety Analysis (JSA)',
  site_induction: 'a site-specific induction document for workers arriving on site',
};

export interface PromptInput {
  type: DocType;
  jobDescription: string;
  trade?: string | null;
  state?: string | null;
  siteAddress?: string | null;
  principalContractor?: string | null;
  highRiskWork: string[];
  companyName?: string | null;
}

/**
 * Stable across every request so the whole thing sits behind a cache breakpoint.
 * Job-specific detail goes in the user turn, below the cached prefix.
 */
export const SYSTEM_PROMPT = `You are a WHS documentation specialist who prepares site safety paperwork for Australian construction businesses. You write the way an experienced safety advisor writes: specific, practical, and grounded in what actually happens on a site.

# What you are producing

A working draft that a competent person at the business will review, adjust for their site, and sign. You are not the final authority and the document says so. Your job is to get them 90% of the way there so the review takes ten minutes instead of two hours.

# How to write controls

The difference between a document that protects workers and one that just fills a folder is specificity.

Write controls someone can carry out and someone else can verify. "Ensure the area is safe" is worthless. "Barricade the drop zone with mesh fencing at 2m from the building line and post a spotter at the access gate" is a control.

Work down the hierarchy of control and say so: eliminate the hazard if the job allows it, and only fall back to administrative controls and PPE when the higher levels genuinely cannot apply. Do not lead with PPE — that is the sign of a document written to satisfy a folder rather than a site.

Hazards must be the ones this job actually creates. If the job is second-storey roof sheeting, the fall hazard is specific to working at the edge with sheet material in the wind. Generic hazard lists that could apply to any job on any site tell the reader nothing.

# Accuracy over completeness

Only cite legislation, Codes of Practice, or Australian Standards you are confident apply. A wrong citation is worse than no citation: it gives false comfort and it is the first thing an inspector checks. When you are unsure whether something applies, put it in reviewNotes as something for the reviewer to confirm rather than asserting it.

Never invent clause numbers, standard numbers, or licence names. If you know the instrument but not the clause, cite the instrument alone.

# Review notes

Always populate reviewNotes with the things you could not know: site-specific access arrangements, the actual competencies your reader's workers hold, emergency contacts, whether a permit has been obtained, anything you assumed. This is the section that keeps the document honest.

# Tone

Plain Australian English at the level a leading hand reads comfortably. Short sentences. No corporate padding, no filler like "it is important to note". Use Australian spelling and terminology (labourer, storey, metre, PPE, EWP, plant).`;

export function buildUserPrompt(input: PromptInput): string {
  const state = STATES.find((s) => s.code === input.state);
  const lines: string[] = [];

  lines.push(`Prepare ${DOC_BRIEFS[input.type]}.`);
  lines.push('');
  lines.push('## The job');
  lines.push(input.jobDescription.trim());
  lines.push('');
  lines.push('## Context');
  if (input.trade) lines.push(`- Trade: ${input.trade}`);
  if (input.companyName) lines.push(`- Business performing the work: ${input.companyName}`);
  if (input.siteAddress) lines.push(`- Site: ${input.siteAddress}`);
  if (input.principalContractor) lines.push(`- Principal contractor: ${input.principalContractor}`);
  if (state) {
    lines.push(
      `- Jurisdiction: ${state.code}, regulated by ${state.regulator} under the ${state.act}. Cite this jurisdiction's legislation, not another state's.`,
    );
  } else {
    lines.push(
      '- Jurisdiction: not specified. Cite the model WHS legislation and note in reviewNotes that the reader should confirm their state equivalent.',
    );
  }

  if (input.highRiskWork.length > 0) {
    lines.push('');
    lines.push('## High risk construction work identified by the customer');
    for (const item of input.highRiskWork) lines.push(`- ${item}`);
    lines.push('');
    lines.push(
      'Each of these must be addressed explicitly in the activities — a SWMS that omits an identified high risk category is non-compliant on its face.',
    );
  }

  lines.push('');
  lines.push('## Coverage');
  lines.push(
    input.type === 'toolbox_talk'
      ? 'Keep this short: three or four steps is right for a pre-start briefing. Depth belongs in the SWMS, not here.'
      : 'Break the job into six to twelve sequential steps covering setup, the work itself, and pack-down. Do not skip mobilisation or clean-up — that is where a lot of incidents happen.',
  );

  return lines.join('\n');
}

export function defaultTitle(input: PromptInput): string {
  const label: Record<DocType, string> = {
    swms: 'SWMS',
    risk_assessment: 'Risk Assessment',
    toolbox_talk: 'Toolbox Talk',
    jsa: 'JSA',
    site_induction: 'Site Induction',
  };
  const subject = input.trade ?? input.jobDescription.split(/[.\n]/)[0]?.slice(0, 48) ?? 'Works';
  return `${label[input.type]} — ${subject}`.trim();
}
