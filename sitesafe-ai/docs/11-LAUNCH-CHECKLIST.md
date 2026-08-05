# Launch Checklist

Ordered. Do them in this sequence — several later items depend on earlier ones.

---

## Phase 0 — Accounts and infrastructure (day 1)

- [ ] Register domain (`.com.au` preferred — signals local, which matters to this buyer)
- [ ] Supabase project, **Sydney region** (customer data stays in Australia; this is a selling point and a privacy-policy commitment)
- [ ] Run `supabase/migrations/0001_init.sql` against the project
- [ ] Vercel project connected to the repo
- [ ] Anthropic API key with a spend limit set — a runaway loop should hit a ceiling, not your credit card
- [ ] Stripe account, business details, AU bank account for payouts
- [ ] Resend account, **domain verified with SPF/DKIM/DMARC** (unverified = spam folder, silently)
- [ ] Google Search Console + Bing Webmaster Tools
- [ ] Business email on the domain
- [ ] Copy `.env.example` → `.env.local`, fill every value
- [ ] `npm run build` passes locally

## Phase 1 — Stripe setup (day 1–2)

- [ ] Create products in **AUD, GST-inclusive**:
  - Solo — $39/mo and $390/yr
  - Crew — $89/mo and $890/yr
  - Business — $199/mo and $1,990/yr
  - 5 Document Pack — $29 one-off
- [ ] Paste all seven price IDs into env vars
- [ ] Webhook endpoint → `https://yourdomain/api/stripe/webhook`
- [ ] Subscribe to: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`, `invoice.payment_succeeded`
- [ ] Copy the signing secret into `STRIPE_WEBHOOK_SECRET`
- [ ] Enable the customer billing portal, allow plan changes and cancellation
- [ ] Create promo code `COMEBACK50` (50% off 2 months) for the win-back email
- [ ] **Test the full flow in test mode**, then again with one real card and refund it

## Phase 2 — Product verification (day 2–4)

- [ ] Sign up as a fresh user end to end
- [ ] Confirm the trigger created a profile with a referral code and a trial subscription
- [ ] Generate one document per type (SWMS, risk assessment, toolbox talk, JSA)
- [ ] Verify the state selection changes the legislation cited
- [ ] Download a PDF and check it on a phone
- [ ] Print the document view (`Ctrl+P`) and confirm the print stylesheet works
- [ ] Confirm quota blocks correctly at 3 documents on trial
- [ ] Buy a credit pack in test mode; confirm `extra_credits` increments
- [ ] Subscribe; confirm the plan updates and the confirmation email arrives
- [ ] Trigger a payment failure in test mode; confirm the email and the `past_due` status
- [ ] Sign up via a referral link; subscribe; confirm the referrer's credit and email
- [ ] Hit the rate limit deliberately and confirm the error message is comprehensible
- [ ] Run `/api/cron/lifecycle` manually with the bearer token
- [ ] Set your own profile `role = 'admin'` and check `/admin` renders

## Phase 3 — The safety review (day 3–5) — **do not skip**

- [ ] Generate 20 documents across different trades and job types
- [ ] **Engage a WHS consultant for 2 hours** ($250 budgeted) to review them
- [ ] Ask specifically: are the controls appropriate? Is any legislation cited wrongly? Would you sign this after review?
- [ ] Fix the prompt for anything they flag, and regenerate
- [ ] Get a written statement you can quote, if they are willing

**This is the gate on everything else.** If the reviewer says the output is unsafe or misleading, stop and fix it before you take a single dollar. A compliance product that produces bad documents is not a bad business, it is a harmful one.

## Phase 4 — Legal and insurance (day 4–7)

- [ ] **Professional indemnity insurance** — quotes from trade-focused brokers. Non-negotiable before the first paid customer.
- [ ] Have `/terms` and `/privacy` reviewed by an Australian solicitor. They are drafts written by a non-lawyer and are labelled as such.
- [ ] Confirm the liability limitation is enforceable under Australian Consumer Law — this is the clause that matters most
- [ ] ABN registered; GST registration if turnover will exceed $75k
- [ ] Confirm the disclaimer appears on every document, in the PDF, and in the footer
- [ ] Privacy policy accurately lists every sub-processor (Supabase, Anthropic, Stripe, Resend, Vercel)

## Phase 5 — Content and SEO (day 5–10)

- [ ] All six SEO pages live and rendering
- [ ] Sitemap submitted to Search Console
- [ ] `robots.txt` correct
- [ ] Four blog posts written and published
- [ ] Open Graph images for the homepage and each SEO page
- [ ] Favicon and app icons
- [ ] Test every page on a real phone, not just a browser resize

## Phase 6 — Community groundwork (day 5–14)

- [ ] Join 10–15 AU trade Facebook groups. **Do not post yet.**
- [ ] Reddit account with genuine comment history
- [ ] TikTok, Instagram, LinkedIn profiles set up with a real bio
- [ ] Six videos filmed and edited, ready to schedule
- [ ] Keyword alerts configured for "SWMS" across platforms

## Phase 7 — Validation (day 7–14)

- [ ] 30 outreach conversations completed (not pitches — conversations)
- [ ] Objections logged verbatim
- [ ] 5 beta users using it on real jobs
- [ ] 3 testimonials collected **with written permission to publish**
- [ ] Landing page tested with 100+ visitors from free traffic
- [ ] **Check against the kill criteria in `02-VALIDATION.md`** and be honest about the answer

## Phase 8 — Launch week (day 15–21)

- [ ] Product Hunt scheduled for 12:01am PT Tuesday or Wednesday
- [ ] Launch post in every Facebook group where an admin has said yes
- [ ] LinkedIn and X launch posts
- [ ] Email the waitlist
- [ ] First three TikToks live
- [ ] Cold email sequence running at 40/day
- [ ] Monitor `/admin` and `app_logs` daily for errors

## Phase 9 — Optimise (day 22–45)

- [ ] Review the funnel weekly against `10-ANALYTICS.md`
- [ ] Fix the biggest leak — one at a time, never in parallel
- [ ] Start Google Search ads **only if** visitor→signup ≥ 4%
- [ ] Kill any channel producing zero customers after two weeks of genuine effort
- [ ] Double down on whatever is working
- [ ] Ask every happy customer for a testimonial and a referral

## Phase 10 — Cash push (day 46–60)

- [ ] Annual-plan campaign to every monthly subscriber
- [ ] Referral email to everyone 14+ days into a subscription
- [ ] Win-back to every lapsed trial
- [ ] Upsell to anyone consistently near their quota
- [ ] Approach 5 small builders about pushing it to their subbies

---

## Pre-launch smoke test

Run through this yourself on a phone before telling anyone the product exists.

1. Land on the homepage from a Google search result
2. Read the hero, scroll to the sample document
3. Click "Start free", create an account
4. Complete onboarding
5. Generate a SWMS for a real job
6. Read the whole document — would you send this to a builder?
7. Download the PDF, open it on a phone
8. Sign it off
9. Hit the quota limit
10. Subscribe
11. Generate another
12. Find and copy your referral link
13. Cancel the subscription
14. Confirm your documents are still accessible

**If any step makes you wince, fix it before launch.** You will never again have this clear a view of the experience, because after launch you will know where everything is.

---

## Things that will go wrong

Written in advance so they are annoyances, not crises.

| Problem | Fix |
|---|---|
| Emails land in spam | Verify the domain properly. Check SPF/DKIM/DMARC. Warm up gradually. |
| Stripe webhook not firing | Check the endpoint URL and the signing secret. Use the Stripe CLI to replay events. |
| Generation times out | `maxDuration = 300` is set. Confirm the Vercel plan actually allows it — Hobby does not. |
| A document is wrong | Own it immediately, refund without argument, fix the prompt, tell the customer what you changed. |
| Banned from a Facebook group | Accept it, do not appeal, do not create a second account. Move to the next group and be more careful. |
| Nobody signs up | Talk to twenty people before changing anything. The answer is almost never a feature. |
| Someone asks whether it is legally compliant | Answer honestly: it produces a draft, the compliance obligation is theirs, and the document says so. Never claim otherwise to close a sale. |
