export type AppRole = 'user' | 'admin';
export type PlanTier = 'trial' | 'solo' | 'crew' | 'business';
export type SubStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'unpaid';
export type DocType = 'swms' | 'risk_assessment' | 'toolbox_talk' | 'jsa' | 'site_induction';
export type DocStatus = 'draft' | 'generating' | 'ready' | 'approved' | 'failed' | 'archived';
export type ReferralStatus = 'pending' | 'qualified' | 'rewarded' | 'void';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  company_name: string | null;
  abn: string | null;
  trade: string | null;
  phone: string | null;
  state: string | null;
  logo_url: string | null;
  role: AppRole;
  referral_code: string;
  referred_by: string | null;
  onboarded_at: string | null;
  marketing_opt_in: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  plan: PlanTier;
  status: SubStatus;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  extra_credits: number;
  created_at: string;
  updated_at: string;
}

/** One line of the SWMS activity table — the part a regulator actually reads. */
export interface SwmsActivity {
  step: string;
  hazards: string[];
  initialRisk: 'Low' | 'Medium' | 'High' | 'Extreme';
  controls: string[];
  /** Where the control sits on the WHS hierarchy of control. */
  hierarchy: Array<
    'Elimination' | 'Substitution' | 'Isolation' | 'Engineering' | 'Administrative' | 'PPE'
  >;
  residualRisk: 'Low' | 'Medium' | 'High' | 'Extreme';
  responsible: string;
}

export interface DocumentContent {
  summary: string;
  activities: SwmsActivity[];
  ppe: string[];
  plantAndEquipment: string[];
  permitsAndLicences: string[];
  trainingAndCompetency: string[];
  emergencyProcedures: string[];
  legislation: string[];
  reviewNotes: string[];
}

export interface SafetyDocument {
  id: string;
  user_id: string;
  type: DocType;
  status: DocStatus;
  title: string;
  job_description: string;
  trade: string | null;
  site_address: string | null;
  principal_contractor: string | null;
  state: string | null;
  high_risk_work: string[];
  content: DocumentContent | null;
  model: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  generation_ms: number | null;
  error_message: string | null;
  version: number;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  status: ReferralStatus;
  reward_cents: number;
  qualified_at: string | null;
  rewarded_at: string | null;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_role: string | null;
  company: string | null;
  quote: string;
  rating: number | null;
  approved: boolean;
}
