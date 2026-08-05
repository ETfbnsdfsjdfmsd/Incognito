# Paid Advertising Playbook

> **Read this first.** With a $1,000 total budget, paid advertising is a *test*, not an engine. Nothing here should run until the landing page converts at ≥4% from free traffic. All CPC, CTR and CPA figures are **planning assumptions for building a model** — real numbers will differ, sometimes by a lot. Do not treat them as benchmarks and do not report them as results.
>
> **Total recommended paid spend inside 60 days: $500.** $300 to Google Search, $200 held back for whichever platform shows signal.

---

## Budget allocation

| Platform | Test budget | When | Trigger to scale |
|---|---|---|---|
| Google Search | $300 | Day 31+ | CPA < $80 |
| Meta (FB/IG) | $200 | Day 45+, only if Google works | CPA < $60 |
| TikTok | $0 initially | Only if organic TikTok shows traction | Boost a proven organic video |
| Google PMax | $0 | Not before day 90 | Needs conversion volume to work |
| YouTube | $0 | Not in 60 days | Requires video assets and volume |
| Reddit | $0 | Optional $50 experiment | — |
| X | $0 | Skip | Wrong audience for AU trades |
| LinkedIn | $0 | Skip for subbies; consider for builders at 90 days | — |

**LinkedIn is deliberately excluded** despite this being B2B. Sole-trader tradies are not on LinkedIn in numbers, and LinkedIn CPCs are among the highest of any platform. It is the wrong channel for this specific buyer, and "we're B2B so we should be on LinkedIn" is exactly the kind of unexamined reflex that wastes a small budget.

---

## 1. Google Search — the only paid channel that starts

### Campaign structure

```
Campaign: SiteSafe — Search — AU
├── Ad group 1: SWMS Template  (exact + phrase)
├── Ad group 2: SWMS Generator (exact + phrase)
├── Ad group 3: Trade-specific (electrical/roofing/plumbing SWMS)
└── Ad group 4: Toolbox Talk / Risk Assessment
```

### Settings

| Setting | Value | Why |
|---|---|---|
| Networks | Search only | Display Network wastes small budgets |
| Locations | Australia, **"People in"** not "interested in" | Excludes overseas researchers |
| Language | English |  |
| Bidding | Maximise clicks with a $3.50 CPC cap for the first 2 weeks, then Maximise conversions | Not enough conversion data at first for smart bidding |
| Daily budget | $12/day | $300 over ~25 days |
| Ad schedule | All hours | **The Sunday-night deadline searcher is the best prospect we have** |

### Keywords

**Ad group 1 — SWMS Template**
- `[swms template]`, `[swms template free]`, `[swms template australia]`, `[free swms template]`
- `"swms template word"`, `"safe work method statement template"`

**Ad group 2 — SWMS Generator**
- `[swms generator]`, `[swms software]`, `[create a swms]`, `[swms online]`
- `"how to write a swms"`

**Ad group 3 — Trade specific**
- `[swms for electricians]`, `[roofing swms]`, `[plumbing swms]`, `[concreting swms]`

**Ad group 4 — Adjacent**
- `[toolbox talk template]`, `[risk assessment template construction]`, `[jsa template]`

**Negative keywords (add before launch, not after):**
`jobs, salary, course, training, tafe, certificate, what is, meaning, definition, uk, nz, free download pdf, example pdf`

`free` is deliberately *not* fully negated — "swms template free" is high-intent and our free trial is a genuine answer to it. But `free download pdf` is negated because that searcher wants a file, not a tool.

### Ad copy — Responsive Search Ads

**Headlines (15):**
1. SWMS Template? Get a Real One
2. Job-Specific SWMS in 90 Seconds
3. Describe The Job. Get The SWMS.
4. Stop Editing Generic Templates
5. SWMS With Your Logo And ABN
6. Built For Australian Trades
7. 3 Free Documents, No Card
8. Covers All 19 High Risk Categories
9. Ready Before The Builder Asks
10. Cheaper Than One Consultant Doc
11. From $39/Month, Cancel Anytime
12. NSW, VIC, QLD, WA, SA, TAS, NT, ACT
13. SWMS, Toolbox Talks, Risk Assessments
14. No More Sunday Night Paperwork
15. Made In Australia For Aussie Trades

**Descriptions (4):**
1. Type what the job involves in two sentences. Get a job-specific SWMS with your business details on it, ready for the builder. 3 free, no credit card.
2. Not another generic template. Every document is written around your actual job, your trade and your state's WHS legislation.
3. Used to take two hours. Now it takes ninety seconds. Branded PDF, sign-off block, review checklist included.
4. Free trial, no card required. Plans from $39/month. Cancel in two clicks — no lock-in contract.

**Sitelinks:** Pricing · How It Works · Electrical SWMS · Roofing SWMS
**Callouts:** No credit card · Made in Australia · 90-second documents · Cancel anytime
**Structured snippet (Types):** SWMS · Risk Assessments · Toolbox Talks · JSAs

### Landing pages
- SWMS template keywords → `/swms-template`
- Trade keywords → `/swms-for-electricians` etc.
- Generator keywords → `/` (homepage)

Never send paid traffic to a generic homepage when a matched page exists. Message match is the cheapest conversion-rate improvement available.

### KPIs and decision thresholds

| Metric | Target | If below |
|---|---|---|
| CTR | > 4% | Rewrite headlines; check keyword-to-ad match |
| CPC | < $3.50 | Tighten to exact match only |
| Click → signup | > 8% | Landing page problem, not an ads problem |
| CPA (trial) | < $12 | Pause the weakest ad group |
| CPA (paid customer) | < $80 | Pause the campaign entirely |

**Kill rule:** $150 spent with zero signups → pause and return the budget to organic. Decide this now.

---

## 2. Meta (Facebook + Instagram) — the second test

Only after Google shows a positive signal.

### Campaign structure

```
Campaign: SiteSafe — Meta — Conversions (Lead: trial signup)
├── Ad set A: Interest — Trades         ($7/day)
├── Ad set B: Lookalike 1% of signups   ($7/day, needs 100+ source events)
└── Ad set C: Retargeting — site visitors 30d ($5/day)
```

### Targeting

**Ad set A (cold, interest):**
- Location: Australia. Exclude nothing at this budget.
- Age: 25–55. Gender: all (skewing male is the algorithm's job, not ours).
- Interests: Construction, Tradesman, Roofer, Electrician, Plumber, Concrete, Scaffolding, Small business, Australian Builders Association, Tradify, ServiceM8, SafetyCulture
- Behaviours: Small business owners
- Placements: Automatic. Manual placement selection at this budget is over-optimisation.

**Ad set B (lookalike):** 1% AU lookalike of trial signups. Requires ~100 source events — realistically available around day 45.

**Ad set C (retargeting):** visited site, did not sign up, last 30 days. Highest ROAS of the three; the reason it is not first is that it needs traffic to exist.

### Ad creative

**Primary text — Variant 1 (problem-led):**
> It's Friday arvo. The builder wants your SWMS before Monday.
>
> You've got two options: spend your Sunday editing a template that doesn't match the job, or pay a consultant $150 and wait.
>
> Or you type two sentences about the job and get a proper SWMS with your logo and ABN on it. Ninety seconds.
>
> 3 free. No credit card. 👷

**Primary text — Variant 2 (outcome-led):**
> Every SWMS you'll ever need, written around the actual job — not a generic template with your logo pasted on.
>
> Describe the work. Tick the high risk categories. Download the PDF.
>
> Built in Australia, covers all states, from $39/month.

**Primary text — Variant 3 (social proof, once real testimonials exist):**
> "Used to take me a couple of hours per SWMS. Now it's done before I've finished my coffee."
>
> — [name], [trade], [suburb]
>
> Try it free. 3 documents, no card.

**Headlines:** SWMS in 90 Seconds · Stop Editing Templates · 3 Free SWMS, No Card
**Descriptions:** Job-specific safety docs for Australian trades · From $39/month, cancel anytime
**CTA button:** Sign Up

### Static image concepts
1. **Split screen.** Left: a cluttered Word template, red X. Right: clean branded PDF, green tick. Caption: "Same job. One gets accepted."
2. **Phone in a work glove** showing the finished document on site, scaffold behind.
3. **The timer.** Large "00:90" over a ute tailgate with a laptop on it.
4. **Text-only, high contrast.** Yellow on charcoal: "The builder wants your SWMS by Monday." Small logo.
5. **The 19 categories** as a checklist graphic. Genuinely useful, gets saved and shared.

### Carousel concept
Card 1: "Type the job" (screenshot) → Card 2: "Tick the high risk work" (screenshot) → Card 3: "90 seconds later" (finished PDF) → Card 4: "Your logo, your ABN" (branded header) → Card 5: "3 free. No card." (CTA)

### Video ad script (30s, phone-shot)

| Time | Visual | Audio / on-screen |
|---|---|---|
| 0–3s | Tradie in ute, laptop on the passenger seat, visibly annoyed | **"Builder wants my SWMS by Monday and it's Friday arvo."** |
| 3–8s | Screen recording: typing one sentence | "So I just type what the job is. Roof sheeting, two storey, scaffold's up." |
| 8–14s | Ticking high risk boxes | "Tick the high risk stuff. Falls over two metres, falling objects." |
| 14–20s | Timer running, document generating | "And it writes the whole thing. Hazards, controls, the lot." |
| 20–26s | Scrolling the finished PDF, logo visible | "My logo, my ABN, ready to send." |
| 26–30s | Face to camera | **"Ninety seconds. Three free if you want to try it."** |

### UGC concept brief
Give a real tradie free access and ask for an unscripted phone video: them complaining about paperwork, then using it, then reacting to the output. Do not script it. The value of UGC is that it does not sound written, and a script destroys exactly that.

### First-3-second hooks
- "Builder wants your SWMS by Monday?"
- "I stopped paying $150 for safety paperwork."
- "This is what a proper SWMS looks like."
- "If you're still editing Word templates, watch this."
- "Ninety seconds. That's it."

### Retargeting ladder
1. **Visited, no signup (0–7 days):** "Still need that SWMS? 3 free, no card."
2. **Signed up, no document (1–3 days):** "Your first document takes 90 seconds. Here's an example job description you can paste in."
3. **Generated, not subscribed (trial day 5–7):** "Your trial ends in 2 days. Solo is $39 — less than one consultant document."
4. **Trial expired (7–30 days):** "$29 for 5 documents that never expire. No subscription."

### Scaling rules
- Only scale an ad set that has been profitable for 3 consecutive days.
- Increase budget by 20–30% at a time. Larger jumps reset the learning phase.
- Duplicate winners into new audiences rather than piling budget on one ad set.
- **Kill any ad set at $60 spend with zero signups.** No exceptions and no "it just needs more data" — at this budget you cannot afford to be wrong twice.

### KPIs

| Metric | Target |
|---|---|
| CTR (link) | > 1.2% |
| CPC | < $1.20 |
| Cost per trial | < $15 |
| Cost per customer | < $60 |
| ROAS (60d, on MRR) | > 1.0 by day 60; > 3.0 on LTV |

---

## 3. TikTok Ads — boost what already worked

**Do not run cold TikTok ads with this budget.** The correct use of TikTok spend is Spark Ads on an organic video that has already proved it holds attention — you are buying more distribution for a known-good asset, not gambling on a new one.

**If you do run it:** Traffic objective, AU, 25–54, interests Home Improvement / Construction / Small Business, $20/day for 5 days, boosting the best-performing organic video.

**Hooks for the first 3 seconds:** identical to the Meta list. TikTok is less forgiving — if the first frame is not the hook, the video is over.

---

## 4. Google Performance Max — not yet

PMax needs conversion volume to allocate spend sensibly. Running it on a new account with no conversion history means Google spends your budget learning at your expense.

**Revisit at:** 50+ conversions/month, or day 90, whichever is later.

**When you do:** one asset group per trade theme, feed the same headlines and descriptions as Search, exclude branded searches, set a target CPA at 1.2× your proven Search CPA.

---

## 5. YouTube — not in 60 days

Requires video assets, and the buying cycle for a $39/month tool does not justify view-through spend at this stage. **Revisit at $10k MRR.**

If you do: 15-second bumper ads targeting in-market Construction, and custom intent audiences built from the same keywords as the Search campaign.

---

## 6. Reddit Ads — optional $50 experiment

Cheap and precisely targetable. Reddit users are hostile to advertising, so the ad must read like a person wrote it, not a brand.

**Targeting:** r/AusRenovation, r/australia, r/Construction, r/electricians. AU only.
**Copy:** "Built a thing that writes your SWMS from a job description. Australian, covers all states, 3 free if you want to break it. Genuinely after feedback." — leading with the request for feedback is the only register that survives on Reddit.
**Budget:** $10/day for 5 days. Kill if CTR < 0.3%.

---

## 7. X (Twitter) Ads — skip

Australian tradies are not on X in meaningful numbers. Spending here is a category error, not a test worth running.

---

## 8. LinkedIn Ads — skip for now

Wrong audience for sole traders, and the CPCs are punishing. **Revisit at 90 days** if the builder/head-contractor segment becomes the focus — those buyers *are* on LinkedIn, and the ACV would support the CPC.

---

## What to do when a channel underperforms

| Symptom | Most likely cause | Fix, in order |
|---|---|---|
| High CTR, low signup | Landing page or offer mismatch | Match the page to the ad; strengthen the trial offer |
| Low CTR | Creative or targeting | Rewrite the hook first — it is 80% of the result |
| Signups, no paid conversion | Product or onboarding, not ads | Stop spending. Fix activation. |
| Good CPA, cannot scale | Audience too small | Broaden interests before raising budget |
| CPA rising over time | Creative fatigue | New creative every 2 weeks minimum |

**The most important line in this document:** if signups are not converting to paid, *stop spending on ads entirely*. More traffic into a funnel that does not convert converts nothing, more expensively. Fix conversion first, every time.
