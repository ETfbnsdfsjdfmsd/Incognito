/**
 * Programmatic SEO landing pages. Each one targets a search someone types when
 * they need a document *today* — the highest-intent traffic available to this
 * product, and free. Content is hand-written per page rather than spun from a
 * template, because near-duplicate pages get filtered out of the index and are
 * worse than not shipping them.
 */

export interface SeoPage {
  slug: string;
  footerLabel: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  /** The specific hazards this trade's SWMS is expected to cover. Shown as a
   *  checklist, which is both useful and the reason people link to the page. */
  hazards: { hazard: string; control: string }[];
  highRiskCategories: string[];
  faqs: { q: string; a: string }[];
  relatedTrade?: string;
}

export const SEO_PAGES: SeoPage[] = [
  {
    slug: 'swms-template',
    footerLabel: 'SWMS template',
    title: 'SWMS Template Australia — Generate a Job-Specific SWMS Free',
    metaDescription:
      'Free SWMS template alternative for Australian trades. Describe your job and get a job-specific Safe Work Method Statement with your business details, ready for the builder.',
    h1: 'SWMS templates are the problem, not the solution',
    intro:
      'Every free SWMS template online has the same flaw: it describes a generic job, not yours. A principal contractor who reads carefully will send it back, and a WHS inspector who reads carefully will treat it as evidence you never actually assessed the risk. What follows is what a compliant SWMS has to contain, and a faster way to produce one.',
    hazards: [
      {
        hazard: 'Falls from height above 2 metres',
        control:
          'Edge protection or a fall-arrest system installed before access, with anchor points certified and rescue plan documented.',
      },
      {
        hazard: 'Powered mobile plant operating in the work area',
        control:
          'Exclusion zones marked, spotter appointed, and traffic management plan communicated at pre-start.',
      },
      {
        hazard: 'Electrical services in or near the work area',
        control:
          'Services located and proven de-energised, or a licensed electrician engaged with isolation and tagging in place.',
      },
      {
        hazard: 'Falling objects below the work zone',
        control:
          'Drop zone barricaded, tools tethered where working above others, and overhead protection installed at access points.',
      },
    ],
    highRiskCategories: [
      'Risk of a person falling more than 2 metres',
      'Work on or near energised electrical installations',
      'Work in an area with movement of powered mobile plant',
      'Work in an area with a risk of falling objects',
    ],
    faqs: [
      {
        q: 'When is a SWMS legally required?',
        a: 'A SWMS must be prepared before high risk construction work starts. The model WHS Regulations list 19 categories of high risk construction work — working above 2 metres, near live electrical, in confined spaces, around mobile plant, and so on. If your job touches any of them, a SWMS is mandatory, not optional.',
      },
      {
        q: 'Who is allowed to prepare a SWMS?',
        a: 'The person conducting the business or undertaking (PCBU) doing the high risk work is responsible for it. It must be prepared in consultation with the workers who will carry out the work — that consultation is a legal requirement, not a formality, and it is the part software cannot do for you.',
      },
      {
        q: 'Can I just download a free SWMS template?',
        a: 'You can, and most people start there. The catch is that a SWMS must be specific to the workplace and the actual work. A generic downloaded template with your logo pasted on it does not meet that requirement, and principal contractors increasingly reject them.',
      },
      {
        q: 'How long do I have to keep a SWMS?',
        a: 'Keep it available for the duration of the high risk construction work. If a notifiable incident occurs in connection with the work, you must keep the SWMS for at least two years from the date of the incident.',
      },
    ],
  },
  {
    slug: 'swms-for-electricians',
    footerLabel: 'Electrical SWMS',
    title: 'Electrical SWMS Template — Job-Specific SWMS for Sparkies',
    metaDescription:
      'Generate an electrical SWMS covering live work, isolation, testing and working at height. Job-specific, branded with your ABN, ready for the builder in 90 seconds.',
    h1: 'Electrical SWMS, written for the job in front of you',
    intro:
      'Electrical work sits inside two of the highest-scrutiny high risk categories at once: energised installations, and usually working at height as well. That combination is exactly what a principal contractor checks first, and what a generic template handles worst.',
    hazards: [
      {
        hazard: 'Contact with energised conductors',
        control:
          'Isolate at the switchboard, apply personal danger tag and lock, prove de-energised with a tested voltage indicator before and after (test-before-touch), and treat as live until proven otherwise.',
      },
      {
        hazard: 'Arc flash during switching or testing',
        control:
          'Arc-rated PPE matched to the incident energy, insulated tools rated to the working voltage, and no unnecessary personnel inside the arc-flash boundary.',
      },
      {
        hazard: 'Working from ladders or an EWP for overhead runs',
        control:
          'Platform ladder or EWP in place of a leaning ladder wherever the task allows; EWP operator holds the relevant high risk work licence and a rescue plan is in place.',
      },
      {
        hazard: 'Cutting into walls or ceilings containing unknown services',
        control:
          'Services located with a cable locator and drawings reviewed before penetration; where location is uncertain, hand-tool the first cut.',
      },
    ],
    highRiskCategories: [
      'Work on or near energised electrical installations or services',
      'Risk of a person falling more than 2 metres',
      'Work in or near a confined space',
      'Likely to involve disturbing asbestos',
    ],
    faqs: [
      {
        q: 'Do I need a separate SWMS for every job?',
        a: 'A SWMS must be specific to the workplace and the work. If you do genuinely identical work at similar sites, one SWMS can cover it — but the moment the site conditions, access, or scope change, it needs to be reviewed and updated.',
      },
      {
        q: 'Does a SWMS replace a risk assessment?',
        a: 'No. A SWMS is a specific document required for high risk construction work. A risk assessment is a broader process. Many businesses produce both, and the SWMS usually draws on the risk assessment.',
      },
      {
        q: 'Does live testing need to be in the SWMS?',
        a: 'Yes, and it is the section inspectors read most carefully. If any part of the job involves testing or fault-finding on energised equipment, the SWMS must set out why de-energising is not reasonably practicable and what controls apply.',
      },
    ],
    relatedTrade: 'Electrical',
  },
  {
    slug: 'swms-for-roofers',
    footerLabel: 'Roofing SWMS',
    title: 'Roofing SWMS Template — Working at Heights SWMS Generator',
    metaDescription:
      'Roofing SWMS covering edge protection, fall arrest, fragile surfaces and material handling in wind. Job-specific and branded, generated in 90 seconds.',
    h1: 'Roofing SWMS that actually addresses the fall risk',
    intro:
      'Falls remain the leading cause of death in Australian construction, and roofing carries the highest exposure of any trade. A roofing SWMS that lists "use fall protection" as its control is worse than useless — it demonstrates the hazard was identified and then not managed.',
    hazards: [
      {
        hazard: 'Fall from the roof edge',
        control:
          'Perimeter edge protection installed and inspected before any roof access; where guardrail is not practicable, a fall-arrest system with certified anchor points and a written rescue plan.',
      },
      {
        hazard: 'Fall through a fragile or brittle roof surface',
        control:
          'Fragile areas identified and marked at pre-start, crawl boards or covers installed over skylights and old sheeting, and no walking on unsupported sheets.',
      },
      {
        hazard: 'Sheet handling in wind',
        control:
          'Work stopped above the wind speed nominated in the SWMS, sheets restrained during transfer, and mechanical lifting used rather than hand-passing where the span allows.',
      },
      {
        hazard: 'Falling tools and materials onto people below',
        control:
          'Drop zone barricaded at ground level, debris netting installed, tools tethered, and no ground-level work scheduled beneath active roof work.',
      },
    ],
    highRiskCategories: [
      'Risk of a person falling more than 2 metres',
      'Work in an area with a risk of falling objects',
      'Work in an area with artificial extremes of temperature',
      'Work on or near energised electrical installations or services',
    ],
    faqs: [
      {
        q: 'What counts as working at height in a SWMS?',
        a: 'Under the model WHS Regulations, a risk of falling more than 2 metres is high risk construction work requiring a SWMS. Some jurisdictions and many principal contractors apply a lower threshold, so check the site rules as well.',
      },
      {
        q: 'Does a harness satisfy the fall risk control?',
        a: 'Only where higher-order controls are not reasonably practicable. A harness is a fall-arrest control near the bottom of the hierarchy — it does not prevent the fall, it limits the consequences, and it is useless without a workable rescue plan.',
      },
      {
        q: 'Do I need a rescue plan in the SWMS?',
        a: 'If you are relying on fall arrest, yes. Suspension trauma can be fatal within minutes, so a plan that amounts to "call 000" will not withstand scrutiny.',
      },
    ],
    relatedTrade: 'Roofing',
  },
  {
    slug: 'swms-for-concreters',
    footerLabel: 'Concreting SWMS',
    title: 'Concreting SWMS Template — Pours, Pumps and Formwork',
    metaDescription:
      'Concreting SWMS covering pump lines, formwork collapse, manual handling and chemical burns. Job-specific, branded, ready for the builder.',
    h1: 'Concreting SWMS covering the pour, not just the paperwork',
    intro:
      'Concreting concentrates several high risk categories into a short window: mobile plant, pressurised lines, temporary structures under load, and a work front that cannot simply be stopped once the truck arrives. That time pressure is exactly why the controls need to be settled before the pour, not during it.',
    hazards: [
      {
        hazard: 'Concrete pump line blockage and whipping hose',
        control:
          'Exclusion zone around the placing boom and line, no personnel forward of the hose end during priming, and blockage clearing carried out only by the pump operator after depressurising.',
      },
      {
        hazard: 'Formwork or falsework collapse under load',
        control:
          'Formwork erected to the design drawings, inspected and signed off by a competent person before the pour, and pour rate kept within the design limits.',
      },
      {
        hazard: 'Chemical burns from wet concrete',
        control:
          'Waterproof gloves and boots, long sleeves, immediate washing of any skin contact, and clean water available at the work front.',
      },
      {
        hazard: 'Mobile plant movement around the pour',
        control:
          'Traffic management plan in place, spotter for reversing agitators, and pedestrian routes separated from the plant path.',
      },
    ],
    highRiskCategories: [
      'Work in an area with movement of powered mobile plant',
      'Tilt-up or precast concrete work',
      'Structural alterations requiring temporary support',
      'Risk of a person falling more than 2 metres',
    ],
    faqs: [
      {
        q: 'Does a slab pour need a SWMS?',
        a: 'If the pour involves any high risk construction work — mobile plant movement, formwork requiring temporary support, or a fall risk over 2 metres at a suspended slab — then yes.',
      },
      {
        q: 'Who signs off the formwork?',
        a: 'A competent person, and for engineered formwork that usually means inspection against the design documentation. The SWMS should name the role responsible, not a specific person, so the document survives staff changes.',
      },
    ],
    relatedTrade: 'Concreting',
  },
  {
    slug: 'swms-for-plumbers',
    footerLabel: 'Plumbing SWMS',
    title: 'Plumbing SWMS Template — Trenching, Confined Spaces and Hot Works',
    metaDescription:
      'Plumbing SWMS covering excavation, confined space entry, hot works and asbestos cement pipe. Job-specific and ready for the builder in 90 seconds.',
    h1: 'Plumbing SWMS for the jobs that actually carry risk',
    intro:
      'Most plumbing work is low risk right up until the moment it involves a trench, a confined space, or a length of AC pipe nobody expected. Those three account for a disproportionate share of serious incidents in the trade, and all three are high risk construction work.',
    hazards: [
      {
        hazard: 'Trench collapse during excavation deeper than 1.5 metres',
        control:
          'Benching, battering or shoring designed for the ground conditions, spoil set back from the edge, and no entry until the support system is in place and inspected.',
      },
      {
        hazard: 'Confined space entry to pits and tanks',
        control:
          'Entry permit issued, atmosphere tested and continuously monitored, standby person posted outside, and retrieval equipment set up before entry.',
      },
      {
        hazard: 'Striking underground services while excavating',
        control:
          'Before You Dig enquiry lodged and plans on site, services located and pot-holed by hand, and mechanical excavation kept clear of located services.',
      },
      {
        hazard: 'Disturbing asbestos cement pipe',
        control:
          'Work stopped on suspicion, material assumed to contain asbestos until tested, and removal carried out by a licensed removalist where required.',
      },
    ],
    highRiskCategories: [
      'Work in or near a shaft or trench deeper than 1.5m, or a tunnel',
      'Work in or near a confined space',
      'Likely to involve disturbing asbestos',
      'Work on or near pressurised gas mains or piping',
    ],
    faqs: [
      {
        q: 'Is a trench under 1.5 metres still high risk work?',
        a: 'The 1.5 metre threshold triggers the mandatory SWMS requirement, but ground conditions matter more than the number. A shallow trench in unstable fill can still collapse, and your duty to manage the risk applies regardless of depth.',
      },
      {
        q: 'Do I need a confined space permit as well as a SWMS?',
        a: 'Yes. They are separate requirements. The SWMS sets out the method; the permit authorises a specific entry at a specific time with the atmosphere tested.',
      },
    ],
    relatedTrade: 'Plumbing',
  },
  {
    slug: 'toolbox-talk-template',
    footerLabel: 'Toolbox talks',
    title: 'Toolbox Talk Template Australia — Generate a Pre-Start Talk',
    metaDescription:
      'Generate a site-specific toolbox talk in plain English, with an attendance register ready to sign. Free to try, built for Australian sites.',
    h1: 'Toolbox talks nobody sleeps through',
    intro:
      'A toolbox talk works when it is about the job the crew is doing that morning. Reading out a generic hazard sheet for the fourth time teaches the crew that safety briefings are something to be endured, which is the opposite of what you want when something actually goes wrong.',
    hazards: [
      {
        hazard: 'The talk is too generic to be relevant',
        control:
          'Pick one hazard the crew will genuinely face today and cover it properly rather than skimming eight.',
      },
      {
        hazard: 'No record of who attended',
        control:
          'Attendance register signed at the talk, not backfilled at the end of the week when nobody remembers who was there.',
      },
      {
        hazard: 'No opportunity for workers to raise issues',
        control:
          'Finish with a direct question about what the crew has seen on site — this is also how consultation obligations are met in practice.',
      },
    ],
    highRiskCategories: [],
    faqs: [
      {
        q: 'How often should we run toolbox talks?',
        a: 'Most sites run them weekly, with a shorter pre-start each morning. What matters more than the frequency is whether the content matches the work happening that day.',
      },
      {
        q: 'Do toolbox talks count as consultation?',
        a: 'They can form part of it, provided workers actually get a chance to raise issues and those issues are acted on. A one-way briefing with no discussion does not meet the consultation duty on its own.',
      },
    ],
  },
];

export function seoPageBySlug(slug: string) {
  return SEO_PAGES.find((page) => page.slug === slug) ?? null;
}
