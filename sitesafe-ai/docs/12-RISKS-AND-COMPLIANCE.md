# Risks & Compliance

## The risk that outranks all others

**Someone gets hurt on a job covered by a document we generated, and our document is examined.**

This is not a hypothetical reputational risk to be managed with a disclaimer. It is the defining constraint on how this product is built, marketed and sold, and it is the reason several otherwise-sensible growth tactics are ruled out in this document.

### How the product is designed around it

| Control | Where it lives |
|---|---|
| Every document is framed as a **draft for review by a competent person** | Header, footer, PDF disclaimer, terms, every email |
| **"Confirm before signing" section** listing what the AI could not know | Generated on every document; the schema requires at least one entry |
| **Sign-off block** requiring a named reviewer and a worker-consultation record | Document view and PDF |
| Model instructed to **never invent clause or standard numbers** | `src/lib/ai/prompt.ts` — uncertain instruments go to review notes, not into the body |
| Controls must work **down the hierarchy of control**, not lead with PPE | System prompt; a PPE-first document is the signature of a folder-filler |
| Consultation duty stated explicitly, repeatedly | Product copy, emails, FAQ, PDF |
| **Independent WHS review before launch** | `11-LAUNCH-CHECKLIST.md` Phase 3 — a hard gate |

### How it is marketed around it

- **Never** claim documents are "compliant", "approved", "legally sufficient" or "inspector-proof".
- **Never** use fear-based advertising. No fine amounts, no prosecution imagery.
- **Always** state the review requirement in the same breath as the speed claim.
- Affiliates who overstate compliance are terminated. This is in the affiliate rules and it is not negotiable.

The honest framing is also the better-converting one: a vendor who states its limits reads as more credible than one that claims none. That alignment is fortunate, but the position would stand even if it cost conversions.

---

## Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Incident where our document is implicated | Low | **Severe** | Design controls above; professional indemnity insurance; documented review process; never claim compliance |
| R2 | Model produces an unsafe or wrong control | Medium | High | Pre-launch WHS review of 20 documents; review-notes section; user review requirement; customer feedback loop into prompt |
| R3 | Model fabricates legislation | Low-medium | High | Explicit prompt instruction; uncertainty routed to review notes; spot-check monthly |
| R4 | Trial→paid conversion far below 15% | **Medium-high** | High | Decision rules in `10-ANALYTICS.md`; $29 pack as a fallback offer; talk to non-converters |
| R5 | Cannot reach the audience at acceptable cost | Medium | High | Three free channels tested in parallel; paid held back until conversion proven |
| R6 | Banned from trade Facebook groups | Medium | Medium | Contribute-ten-times rule; ask admins first; never sockpuppet |
| R7 | Incumbent adds AI generation | **High** (12mo) | Medium | No technical moat exists. Compete on speed, price, and being the product tradies recommend to each other |
| R8 | Anthropic API outage or price change | Low | Medium | Graceful error handling; failed generations never consume quota; margin is wide enough to absorb a price rise |
| R9 | AI cost per document exceeds estimate | Low | Low | Metered in `usage_events`; effort level is the lever; 93% margin gives room |
| R10 | Data breach exposing customer job data | Low | High | RLS on every table; service role confined to server contexts; secrets never logged; Sydney-region hosting |
| R11 | Australian Consumer Law claim over refunds | Low | Medium | Clear refund position; refund without argument when a document is wrong |
| R12 | Spam Act breach from cold email | Medium | Medium | Consent, identification and unsubscribe in every send; 40/day cap; read ACMA guidance before scaling |
| R13 | Founder burnout | **High** | High | The most under-rated risk on this list. 60 days at 60+ hours is not sustainable and the plan should not assume it is |
| R14 | Seasonality — construction slows over Christmas | Certain | Medium | Annual plans hedge it; the $29 pack keeps lapsed users transacting |
| R15 | A customer sends a document to a builder who rejects it | Medium | Medium | This is the most valuable feedback available. Ask what the builder said; feed it into the prompt |

---

## Insurance

**Professional indemnity is required before the first paid customer.** Not before launch, not before the first thousand dollars — before the first paying customer.

Cover to seek:
- Professional indemnity (advice and documentation) — the core policy
- Public liability
- Cyber liability (data breach response)
- Ideally, explicit coverage for AI-assisted output. This is an evolving area and some insurers exclude it; ask directly rather than assuming.

Approach brokers who work with technology businesses and be completely transparent about what the product does. An insurer who does not understand the product will either decline at claim time or price it wrong.

---

## Legal position

### What we are
A software tool that produces draft documentation.

### What we are not
- Not a WHS consultancy
- Not providing legal advice
- Not certifying compliance
- Not discharging any duty held by the customer as a PCBU

### What the customer remains responsible for
Stated in the terms, in the product, and in the PDF:
1. Reviewing every document before use
2. Consulting the workers who will carry out the work
3. Ensuring the document reflects actual site conditions
4. Having a competent person approve and sign it
5. The health and safety of workers at their workplace

### Terms and privacy
Both are drafts written by a non-lawyer and are **labelled as such on the page**. Have them reviewed before taking payment. The clause that matters most is the liability limitation — get it right, and confirm it survives Australian Consumer Law, which prevents excluding certain guarantees regardless of what the contract says.

---

## Privacy and data

| Obligation | Position |
|---|---|
| Data location | Supabase Sydney region — customer data stays in Australia |
| Overseas disclosure (APP 8) | Anthropic, Stripe, Resend and Vercel process data in the US. Disclosed in the privacy policy. |
| Access control | RLS on every table; a user cannot read another's documents even if the application has a bug |
| Service role key | Server-only, never prefixed `NEXT_PUBLIC_`, never in a client bundle |
| Secrets in logs | Redacted by key pattern in `src/lib/logger.ts` |
| AI training | Content sent through the Anthropic API is not used to train models. Stated in the privacy policy. |
| Retention | Documents kept while the account exists so customers can meet their own record-keeping duty; deleted within 30 days of account deletion |
| Access and correction | Email request, 30-day response |

---

## Prohibited growth tactics

Ruled out in advance, so the decision is not made under pressure at 2am when growth is flat:

1. **Fabricated testimonials or fake reviews.** The landing page renders testimonials only when real, approved ones exist in the database. There is no placeholder set to accidentally ship.
2. **Fake urgency or false scarcity.** No countdown timers on evergreen offers, no invented "3 spots left".
3. **Claiming compliance.** Not in ads, not in a sales call, not to close a deal that would otherwise be lost.
4. **Fear-based advertising.** No fine amounts, no prosecution photos, no "one incident away from losing everything".
5. **Sockpuppet accounts.** No fake Reddit questions, no fake group posts, no astroturfing.
6. **Scraping or spamming personal addresses.** Business contacts only, capped volume, honoured opt-outs.
7. **Dark patterns on cancellation.** Two clicks, no retention maze, no phone call required.

Each of these would produce a short-term lift. Each would also be the thing that ends the business when it surfaces — and in a compliance product sold to a community where everyone talks to everyone, it surfaces.

---

## Incident response plan

**If a customer reports a document contributed to an incident:**

1. **Do not delete anything.** Preserve the document, the revision history, the generation metadata, and the logs.
2. Notify your insurer immediately. Before anything else.
3. Do not admit liability, and do not speculate about cause.
4. Engage a solicitor before responding substantively to the customer.
5. Once the immediate matter is handled: review whether a product change would prevent a recurrence, and make it.

**If a systemic quality problem is found:**

1. Identify every affected document via the `model` and `created_at` columns.
2. Email every affected customer directly, explaining what was wrong and what to check.
3. Regenerate at no cost.
4. Publish what happened and what changed.

The second plan is the one you are far more likely to need, and how you handle it will determine whether the business survives it. A vendor who proactively tells customers their document had a problem earns more trust than one that never had a problem.
