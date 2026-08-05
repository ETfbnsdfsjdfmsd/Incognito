/**
 * JSON Schema handed to the model via `output_config.format`. Constraining the
 * shape at the API level (rather than parsing prose) is what makes the output
 * safe to render straight into a PDF a worker will rely on.
 *
 * Structured outputs do not support minLength/maxLength/minItems, so quantity
 * guidance lives in the prompt instead.
 */

const RISK_LEVELS = ['Low', 'Medium', 'High', 'Extreme'] as const;

const HIERARCHY = [
  'Elimination',
  'Substitution',
  'Isolation',
  'Engineering',
  'Administrative',
  'PPE',
] as const;

export const documentSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary: {
      type: 'string',
      description:
        'Two or three sentences describing the scope of work this document covers, written for a site supervisor.',
    },
    activities: {
      type: 'array',
      description:
        'The job broken into sequential work steps. Each step lists its hazards and the controls that reduce them.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          step: {
            type: 'string',
            description: 'The work step, e.g. "Set up and level the mobile scaffold".',
          },
          hazards: {
            type: 'array',
            description: 'Specific, foreseeable hazards for this step. Not generic warnings.',
            items: { type: 'string' },
          },
          initialRisk: {
            type: 'string',
            enum: RISK_LEVELS,
            description: 'Risk rating before the listed controls are applied.',
          },
          controls: {
            type: 'array',
            description:
              'Concrete control measures. Each must be an action someone can actually take and verify on site.',
            items: { type: 'string' },
          },
          hierarchy: {
            type: 'array',
            description:
              'Which levels of the hierarchy of control the listed measures draw on, highest applicable first.',
            items: { type: 'string', enum: HIERARCHY },
          },
          residualRisk: {
            type: 'string',
            enum: RISK_LEVELS,
            description: 'Risk rating once the controls are in place.',
          },
          responsible: {
            type: 'string',
            description:
              'Who implements the controls for this step, by role, e.g. "Site supervisor" or "Licensed electrician".',
          },
        },
        required: [
          'step',
          'hazards',
          'initialRisk',
          'controls',
          'hierarchy',
          'residualRisk',
          'responsible',
        ],
      },
    },
    ppe: {
      type: 'array',
      description: 'PPE required for this job, with the relevant Australian Standard where one applies.',
      items: { type: 'string' },
    },
    plantAndEquipment: {
      type: 'array',
      description: 'Plant, tools and equipment used, noting inspection or registration requirements.',
      items: { type: 'string' },
    },
    permitsAndLicences: {
      type: 'array',
      description:
        'Permits, high risk work licences, and competencies required before work starts. Empty array if genuinely none.',
      items: { type: 'string' },
    },
    trainingAndCompetency: {
      type: 'array',
      description: 'Training, inductions and verification of competency workers must hold.',
      items: { type: 'string' },
    },
    emergencyProcedures: {
      type: 'array',
      description: 'What to do when things go wrong: rescue, first aid, evacuation, incident reporting.',
      items: { type: 'string' },
    },
    legislation: {
      type: 'array',
      description:
        'Relevant Australian WHS legislation, Codes of Practice and Australian Standards. Only cite instruments you are confident apply.',
      items: { type: 'string' },
    },
    reviewNotes: {
      type: 'array',
      description:
        'Points the person reviewing this document must confirm or fill in for their specific site. Always include at least one.',
      items: { type: 'string' },
    },
  },
  required: [
    'summary',
    'activities',
    'ppe',
    'plantAndEquipment',
    'permitsAndLicences',
    'trainingAndCompetency',
    'emergencyProcedures',
    'legislation',
    'reviewNotes',
  ],
} as const;
