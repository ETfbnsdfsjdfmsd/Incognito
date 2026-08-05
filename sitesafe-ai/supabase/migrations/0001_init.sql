-- SiteSafe AI — initial schema
-- Postgres 15 / Supabase. Every table is RLS-protected; the service role bypasses RLS
-- and is only ever used from server-side route handlers (Stripe webhooks, cron, admin).

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type app_role as enum ('user', 'admin');
create type plan_tier as enum ('trial', 'solo', 'crew', 'business');
create type sub_status as enum ('trialing', 'active', 'past_due', 'canceled', 'incomplete', 'unpaid');
create type doc_type as enum ('swms', 'risk_assessment', 'toolbox_talk', 'jsa', 'site_induction');
create type doc_status as enum ('draft', 'generating', 'ready', 'approved', 'failed', 'archived');
create type referral_status as enum ('pending', 'qualified', 'rewarded', 'void');

-- ---------------------------------------------------------------------------
-- Profiles — one row per auth user, created by trigger on signup
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email citext not null,
  full_name text,
  company_name text,
  abn text,
  trade text,
  phone text,
  state text,                                   -- NSW/VIC/QLD/... drives the WHS regulator citation
  logo_url text,
  role app_role not null default 'user',
  referral_code text unique not null,
  referred_by uuid references profiles(id) on delete set null,
  onboarded_at timestamptz,
  marketing_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_referral_code_idx on profiles (referral_code);
create index profiles_referred_by_idx on profiles (referred_by);

-- ---------------------------------------------------------------------------
-- Subscriptions — mirrors Stripe. Stripe is the source of truth; this is a cache
-- kept current by the webhook so we never hit Stripe on a page render.
-- ---------------------------------------------------------------------------
create table subscriptions (
  user_id uuid primary key references profiles(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  plan plan_tier not null default 'trial',
  status sub_status not null default 'trialing',
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  -- One-off document packs bought outside a subscription. Never expires; consumed
  -- only after the plan's monthly included quota is exhausted.
  extra_credits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_customer_idx on subscriptions (stripe_customer_id);
create index subscriptions_status_idx on subscriptions (status);

-- ---------------------------------------------------------------------------
-- Documents
-- ---------------------------------------------------------------------------
create table documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type doc_type not null default 'swms',
  status doc_status not null default 'draft',
  title text not null,
  -- Inputs the tradie supplied. Kept verbatim so a document can be regenerated
  -- after a prompt or template change without re-interviewing the customer.
  job_description text not null,
  trade text,
  site_address text,
  principal_contractor text,
  state text,
  high_risk_work text[] not null default '{}',
  -- Generated body: { activities: [{ step, hazards: [...], controls: [...], residual_risk }], ... }
  content jsonb,
  model text,
  input_tokens integer,
  output_tokens integer,
  generation_ms integer,
  error_message text,
  version integer not null default 1,
  -- WHS compliance: a SWMS is only valid once a competent person has signed off.
  reviewed_by_name text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index documents_user_created_idx on documents (user_id, created_at desc);
create index documents_status_idx on documents (status);

-- Immutable history so an approved SWMS can always be reproduced for an audit.
create table document_revisions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  version integer not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  unique (document_id, version)
);

-- ---------------------------------------------------------------------------
-- Usage — one row per billable generation. Quota is derived from this table
-- rather than a counter column so it can never drift out of sync.
-- ---------------------------------------------------------------------------
create table usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  document_id uuid references documents(id) on delete set null,
  kind text not null default 'document_generated',
  billing_period date not null,                 -- first day of the period this counts against
  cost_cents integer,                           -- our AI cost, for unit-economics reporting
  created_at timestamptz not null default now()
);

create index usage_events_user_period_idx on usage_events (user_id, billing_period);

-- ---------------------------------------------------------------------------
-- Growth: referrals, waitlist, testimonials
-- ---------------------------------------------------------------------------
create table referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references profiles(id) on delete cascade,
  referred_id uuid not null references profiles(id) on delete cascade,
  status referral_status not null default 'pending',
  reward_cents integer not null default 0,
  qualified_at timestamptz,
  rewarded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (referred_id)
);

create index referrals_referrer_idx on referrals (referrer_id, status);

create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  source text,
  trade text,
  utm jsonb,
  converted_user_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  author_name text not null,
  author_role text,
  company text,
  quote text not null,
  rating smallint check (rating between 1 and 5),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Experimentation & flags
-- ---------------------------------------------------------------------------
create table feature_flags (
  key text primary key,
  enabled boolean not null default false,
  rollout_percentage smallint not null default 100 check (rollout_percentage between 0 and 100),
  description text,
  updated_at timestamptz not null default now()
);

create table experiments (
  key text primary key,
  enabled boolean not null default true,
  variants text[] not null,
  description text,
  created_at timestamptz not null default now()
);

create table experiment_assignments (
  id uuid primary key default gen_random_uuid(),
  experiment_key text not null references experiments(key) on delete cascade,
  visitor_id text not null,                     -- anonymous cookie id, survives signup
  user_id uuid references profiles(id) on delete set null,
  variant text not null,
  converted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (experiment_key, visitor_id)
);

-- ---------------------------------------------------------------------------
-- Product analytics — first-party, so we are not dependent on a paid tool
-- to answer "where is the funnel leaking" in the first 60 days.
-- ---------------------------------------------------------------------------
create table analytics_events (
  id bigserial primary key,
  visitor_id text,
  user_id uuid references profiles(id) on delete set null,
  name text not null,
  props jsonb not null default '{}',
  path text,
  referrer text,
  utm jsonb,
  created_at timestamptz not null default now()
);

create index analytics_events_name_created_idx on analytics_events (name, created_at desc);
create index analytics_events_user_idx on analytics_events (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Email automation log — prevents double-sends when a cron retries.
-- ---------------------------------------------------------------------------
create table email_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  to_email citext not null,
  template text not null,
  provider_id text,
  sent_at timestamptz not null default now(),
  unique (user_id, template)
);

-- ---------------------------------------------------------------------------
-- Rate limiting — Postgres-backed so there is no extra paid dependency.
-- ---------------------------------------------------------------------------
create table rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (bucket, window_start)
);

create index rate_limits_window_idx on rate_limits (window_start);

-- ---------------------------------------------------------------------------
-- Structured application log for anything that needs an operator's attention.
-- ---------------------------------------------------------------------------
create table app_logs (
  id bigserial primary key,
  level text not null,
  event text not null,
  user_id uuid references profiles(id) on delete set null,
  context jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index app_logs_level_created_idx on app_logs (level, created_at desc);

-- ---------------------------------------------------------------------------
-- SEO blog
-- ---------------------------------------------------------------------------
create table blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body_md text not null,
  keyword text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger subscriptions_updated_at before update on subscriptions
  for each row execute function set_updated_at();
create trigger documents_updated_at before update on documents
  for each row execute function set_updated_at();

-- Referral codes are shown in URLs and read aloud on site, so the alphabet omits
-- characters that are easy to confuse (0/O, 1/I/L).
create or replace function generate_referral_code() returns text
language plpgsql as $$
declare
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
  i integer;
begin
  loop
    code := '';
    for i in 1..7 loop
      code := code || substr(alphabet, floor(random() * length(alphabet) + 1)::int, 1);
    end loop;
    exit when not exists (select 1 from profiles where referral_code = code);
  end loop;
  return code;
end;
$$;

-- Provision profile + trial subscription atomically at signup. Doing this in a
-- trigger (rather than the app) means a user can never exist without a plan row.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  referrer profiles%rowtype;
  new_profile_id uuid := new.id;
begin
  select * into referrer
    from profiles
   where referral_code = upper(coalesce(new.raw_user_meta_data->>'referral_code', ''));

  insert into profiles (id, email, full_name, referral_code, referred_by)
  values (
    new_profile_id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    generate_referral_code(),
    referrer.id
  );

  insert into subscriptions (user_id, plan, status, trial_ends_at)
  values (new_profile_id, 'trial', 'trialing', now() + interval '7 days');

  if referrer.id is not null then
    insert into referrals (referrer_id, referred_id) values (referrer.id, new_profile_id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table profiles              enable row level security;
alter table subscriptions         enable row level security;
alter table documents             enable row level security;
alter table document_revisions    enable row level security;
alter table usage_events          enable row level security;
alter table referrals             enable row level security;
alter table waitlist              enable row level security;
alter table testimonials          enable row level security;
alter table feature_flags         enable row level security;
alter table experiments           enable row level security;
alter table experiment_assignments enable row level security;
alter table analytics_events      enable row level security;
alter table email_log             enable row level security;
alter table rate_limits           enable row level security;
alter table app_logs              enable row level security;
alter table blog_posts            enable row level security;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create policy "own profile read"   on profiles for select using (id = auth.uid() or is_admin());
create policy "own profile update" on profiles for update using (id = auth.uid());

create policy "own subscription"   on subscriptions for select using (user_id = auth.uid() or is_admin());

create policy "own documents"      on documents for select using (user_id = auth.uid() or is_admin());
create policy "insert own document" on documents for insert with check (user_id = auth.uid());
create policy "update own document" on documents for update using (user_id = auth.uid());
create policy "delete own document" on documents for delete using (user_id = auth.uid());

create policy "own revisions" on document_revisions for select
  using (exists (select 1 from documents d where d.id = document_id and (d.user_id = auth.uid() or is_admin())));

create policy "own usage"      on usage_events for select using (user_id = auth.uid() or is_admin());
create policy "own referrals"  on referrals for select using (referrer_id = auth.uid() or is_admin());
create policy "own emails"     on email_log for select using (user_id = auth.uid() or is_admin());

-- Waitlist accepts anonymous inserts (it is the landing-page capture) but is
-- never readable by anyone other than an admin.
create policy "anyone can join waitlist" on waitlist for insert with check (true);
create policy "admin reads waitlist"     on waitlist for select using (is_admin());

create policy "approved testimonials are public" on testimonials for select using (approved or is_admin());
create policy "own testimonial insert" on testimonials for insert with check (user_id = auth.uid());

create policy "flags are public"       on feature_flags for select using (true);
create policy "experiments are public" on experiments for select using (true);
create policy "own assignment read"    on experiment_assignments for select using (user_id = auth.uid() or is_admin());

create policy "anyone can emit analytics" on analytics_events for insert with check (true);
create policy "admin reads analytics"     on analytics_events for select using (is_admin());

create policy "admin reads logs" on app_logs for select using (is_admin());

create policy "published posts are public" on blog_posts for select using (published or is_admin());

-- ---------------------------------------------------------------------------
-- Seed: flags, experiments
-- ---------------------------------------------------------------------------
insert into feature_flags (key, enabled, description) values
  ('referrals',        true,  'Referral dashboard and reward crediting'),
  ('toolbox_talks',    true,  'Toolbox talk document type'),
  ('site_inductions',  false, 'Site induction document type (not yet reviewed by a WHS consultant)'),
  ('annual_billing',   true,  'Show annual plans on the pricing page'),
  ('exit_intent_offer',true,  'Exit-intent discount modal on pricing')
on conflict (key) do nothing;

insert into experiments (key, variants, description) values
  ('hero_headline', array['control', 'compliance', 'speed'], 'Landing page H1 test'),
  ('pricing_anchor', array['control', 'annual_first'], 'Whether annual or monthly is shown first')
on conflict (key) do nothing;
