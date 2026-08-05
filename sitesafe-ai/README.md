# SiteSafe AI

AI-generated, job-specific SWMS and site safety documents for Australian trades and small builders.

Describe a job in two sentences → get a Safe Work Method Statement written around that job, branded with the business's logo and ABN, in about ninety seconds.

> **Note on scope:** this directory is a self-contained application and business plan. It does not touch or depend on the unrelated project at the repository root.

---

## Why this exists

An Australian tradie doing high risk construction work cannot get on site without a SWMS. Most write them on a Sunday night from a generic template that does not match the job — and principal contractors increasingly reject them. Existing products sell template *libraries*, and "generic" is the universal complaint about templates. Generating the document from the actual job description is the whole product.

Full reasoning, including the 100 ideas evaluated and rejected, is in [`docs/01-OPPORTUNITY-RESEARCH.md`](docs/01-OPPORTUNITY-RESEARCH.md).

---

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) | Server components keep the client bundle small on mobile networks |
| Language | TypeScript, strict | |
| Styling | Tailwind CSS | High-vis palette; the audience uses this on a phone in daylight |
| Database & auth | Supabase (Postgres, Sydney region) | RLS enforces isolation at the database, not in application code |
| AI | Anthropic Claude Opus 5 | Structured outputs + adaptive thinking; streaming avoids HTTP timeouts on long generations |
| Payments | Stripe | Subscriptions and one-off packs |
| Email | Resend | Idempotent sends via an `email_log` table |
| PDF | `@react-pdf/renderer` | Server-rendered; the PDF *is* the deliverable |
| Hosting | Vercel (syd1) | |

---

## Getting started

```bash
npm install
cp .env.example .env.local     # fill in every value
# Run supabase/migrations/0001_init.sql against your Supabase project
npm run dev
```

Full setup order, including Stripe products and webhook events, is in [`docs/11-LAUNCH-CHECKLIST.md`](docs/11-LAUNCH-CHECKLIST.md).

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
```

---

## Architecture notes

**Database is the security boundary.** Row Level Security is enabled on every table. The service-role client (`supabaseAdmin()`) bypasses RLS and is confined to trusted server contexts — Stripe webhooks, cron, admin reporting. Route handlers that act on behalf of a user use `supabaseServer()`, so a guessed document ID returns nothing rather than someone else's data.

**Usage is derived, never counted.** Document quota comes from `select count(*) from usage_events` for the period rather than a counter column, so it cannot drift out of sync with reality. A failed generation never records usage — a customer is never charged an allowance for something that did not work.

**Generation is deliberately synchronous.** The output is a single JSON object, so a partial token stream has nothing renderable in it. The request streams internally (avoiding SDK HTTP timeouts on a 60–120 second generation) and returns when the document exists. `maxDuration = 300` on the route; a Vercel plan that allows it is required.

**Emails cannot double-send.** Every send is idempotent on `(user_id, template)` via `email_log`, so a cron retry or a duplicated Stripe webhook cannot email someone twice.

**Analytics is first-party.** `analytics_events`, `usage_events` and `app_logs` are queried directly. In the first 60 days the only question that matters is where the funnel leaks, and that answer should be one SQL query away. Queries in [`docs/10-ANALYTICS.md`](docs/10-ANALYTICS.md).

**Safety is a design constraint, not a disclaimer.** The generation schema requires a `reviewNotes` array; the prompt instructs the model never to invent clause numbers and to route uncertainty into review notes rather than asserting it. Every document carries a sign-off block. See [`docs/12-RISKS-AND-COMPLIANCE.md`](docs/12-RISKS-AND-COMPLIANCE.md).

---

## Layout

```
src/
├── app/
│   ├── (marketing)/     Landing, pricing, FAQ, SEO pages, blog, legal
│   ├── (auth)/          Login, signup
│   ├── dashboard/       Product: generate, library, billing, referrals, settings
│   ├── admin/           Funnel, MRR, unit economics, error log
│   └── api/             Generation, Stripe, PDF, analytics, cron
├── components/          UI primitives and feature components
├── lib/
│   ├── ai/              Prompt, JSON schema, generation
│   ├── email/           Templates and idempotent sending
│   ├── pdf/             The deliverable
│   ├── supabase/        Request-scoped and service-role clients
│   ├── entitlements.ts  Single source of truth for "can this user generate"
│   ├── plans.ts         Pricing
│   └── flags.ts         Feature flags and A/B assignment
├── types/
supabase/migrations/     Schema, RLS policies, triggers, seeds
docs/                    Business, marketing and operational plan
```

---

## Business documentation

| Document | Contents |
|---|---|
| [`00-EXECUTIVE-SUMMARY.md`](docs/00-EXECUTIVE-SUMMARY.md) | The decision, the plan, the honest odds |
| [`01-OPPORTUNITY-RESEARCH.md`](docs/01-OPPORTUNITY-RESEARCH.md) | 100 ideas scored and ranked; why this one won |
| [`02-VALIDATION.md`](docs/02-VALIDATION.md) | Customer, pain, competitors, USP, pricing, kill criteria |
| [`03-FINANCIAL-MODEL.md`](docs/03-FINANCIAL-MODEL.md) | Unit economics, three scenarios, sensitivities |
| [`04-GTM-MASTER-PLAN.md`](docs/04-GTM-MASTER-PLAN.md) | Every channel with cost, ROI model, KPIs and steps |
| [`05-PAID-ADS-PLAYBOOK.md`](docs/05-PAID-ADS-PLAYBOOK.md) | Full campaigns per platform |
| [`06-ORGANIC-ENGINE.md`](docs/06-ORGANIC-ENGINE.md) | 100 content ideas, 30 hooks, 30-day calendar, SEO |
| [`07-EMAIL-MARKETING.md`](docs/07-EMAIL-MARKETING.md) | Every sequence, with copy |
| [`08-SALES-ASSETS.md`](docs/08-SALES-ASSETS.md) | Outreach, demo script, deck, Product Hunt |
| [`09-INFLUENCER-AFFILIATE.md`](docs/09-INFLUENCER-AFFILIATE.md) | Niches, templates, commission structure |
| [`10-ANALYTICS.md`](docs/10-ANALYTICS.md) | Metrics, queries, decision rules |
| [`11-LAUNCH-CHECKLIST.md`](docs/11-LAUNCH-CHECKLIST.md) | Ordered launch sequence |
| [`12-RISKS-AND-COMPLIANCE.md`](docs/12-RISKS-AND-COMPLIANCE.md) | Risk register, legal position, incident response |

---

## Important

SiteSafe AI produces **draft** workplace health and safety documentation for review, adjustment and approval by a competent person. It is not legal advice, not safety advice, and does not discharge any duty held under Australian WHS legislation — including the duty to consult the workers who will carry out the work.

The revenue figures throughout `docs/` are **modelled estimates from stated assumptions**, not forecasts or guarantees.

`/terms` and `/privacy` are drafts written by a non-lawyer and are labelled as such in the product. Have them reviewed by an Australian solicitor before taking payment.
