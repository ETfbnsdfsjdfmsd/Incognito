# Financial Model

> Every number here is a **modelled estimate derived from stated assumptions**, not a forecast based on observed performance. No revenue outcome is guaranteed. The assumptions are listed so you can change them and watch the answer move — that is the point of the model, not the headline number.

All figures AUD unless noted. USD→AUD at 1.55.

---

## Startup costs (against the $1,000 budget)

| Item | Cost | Notes |
|---|---|---|
| Domain (.com.au, 2 years) | $40 | .com.au signals local, which matters to this buyer |
| Supabase Pro | $0 | Free tier is sufficient at launch; $25/mo when needed |
| Vercel | $0 | Hobby to start; $20/mo Pro when cron and long function durations are needed |
| Resend | $0 | 3,000 emails/month free |
| Stripe | $0 | Per-transaction only |
| Anthropic API credit | $150 | ~600 documents of headroom |
| WHS consultant review (2 hrs) | $250 | **Non-negotiable.** Buys the evidence that the output is safe to sell |
| Logo / brand assets | $50 | Fiverr or DIY |
| Google Ads test budget | $300 | Only spent after organic proves conversion |
| Buffer | $210 | Domain email, misc |
| **Total** | **$1,000** | |

**Monthly operating cost at 75 customers:** ~$115 (Vercel $20, Supabase $25, Resend $20, AI ~$50).

---

## Unit economics

### Cost per document

Claude Opus 5 at $5/M input, $25/M output. Typical generation: ~2,500 input tokens (mostly the cached system prompt), ~5,000 output tokens.

| | Tokens | USD | AUD |
|---|---|---|---|
| Input | 2,500 | $0.0125 | $0.019 |
| Output | 5,000 | $0.125 | $0.194 |
| **Per document** | | **$0.1375** | **~$0.21** |

Prompt caching cuts the input side further at volume. Budget **$0.25–0.35** per document to be safe — thinking-token variance on complex jobs is the main uncertainty.

### Per-plan margin

| Plan | Revenue/mo | Docs incl. | Max AI cost | Realistic AI cost¹ | Gross margin |
|---|---|---|---|---|---|
| Solo | $39 | 10 | $3.50 | $1.75 | **95%** |
| Crew | $89 | 50 | $17.50 | $7.00 | **92%** |
| Business | $199 | Unlimited² | ~$35 | $14.00 | **93%** |

¹ Assumes ~50% of the allowance is used — normal for metered SaaS.
² "Unlimited" is bounded in practice by the rate limit (12 per 5 minutes per user) and by the fact that no small builder needs 500 SWMS a month. If a customer ever does, that is a conversation, not a crisis.

**Gross margin ~93%.** AI cost is not the constraint on this business. Customer acquisition is.

### LTV

Assumed monthly churn 8% (high, appropriate for SMB tools with a project-driven usage pattern — a tradie between jobs may pause).

- Average revenue per account, expected mix (60% Solo / 30% Crew / 10% Business): **$59/mo**
- Average lifetime: 1 ÷ 0.08 = **12.5 months**
- **LTV = $59 × 12.5 × 0.93 = ~$686**

At a 3:1 LTV:CAC target, we can afford **~$228 CAC**. Our channels target well under $60, which is the margin of safety that makes the plan survivable if conversion disappoints.

---

## Revenue scenarios to day 60

### Common assumptions

| Assumption | Value | Basis |
|---|---|---|
| Visitor → trial signup | 6% | Mid-range for a high-intent B2B SaaS landing page |
| Trial → paid | 15% | Assumed. **The single most uncertain number in this model.** |
| Plan mix | 60/30/10 Solo/Crew/Business | Guess, informed by business-size distribution in the trades |
| Annual uptake | 15% of paying | Modest; annual is pushed in days 46–60 |
| Blended monthly revenue per customer | $59 | From plan mix |
| Churn in first 60 days | 5% | Low early; most cancellations land after month 2 |

### Conservative — only one channel works

| Metric | Value |
|---|---|
| Visitors (60 days) | 4,200 |
| Trials | 252 |
| Paying by day 60 | 38 |
| MRR at day 60 | $2,242 |
| **Revenue collected in 60 days** | **~$4,200** |

Reality: SEO takes longer than hoped, communities are lukewarm, outreach converts at the low end. **Still a real business** — just not one that hits the target in 60 days.

### Base — all three organic channels contribute

| Metric | Value |
|---|---|
| Visitors (60 days) | 8,000 |
| Trials | 480 |
| Paying by day 60 | 72 |
| MRR at day 60 | $4,248 |
| Annual plans (11 customers × ~$490 avg) | $5,390 collected up front |
| **Revenue collected in 60 days** | **~$9,800** |

**This is the target case and it lands within margin of error of $10,000.** It is not comfortable. It requires SEO, community and outreach all producing simultaneously, plus the annual push landing.

Month-by-month:

| Period | New paying | Cumulative | MRR | Collected in period |
|---|---|---|---|---|
| Days 1–14 | 3 | 3 | $177 | $180 |
| Days 15–30 | 17 | 20 | $1,180 | $1,400 |
| Days 31–45 | 25 | 45 | $2,655 | $3,100 |
| Days 46–60 | 27 | 72 | $4,248 | $5,120 |
| **Total** | | **72** | **$4,248** | **~$9,800** |

### Optimistic — something goes viral

| Metric | Value |
|---|---|
| Visitors (60 days) | 15,000 |
| Trials | 900 |
| Paying by day 60 | 120 |
| MRR at day 60 | $7,080 |
| **Revenue collected in 60 days** | **~$17,400** |

Requires a TikTok that lands, a strong Product Hunt day, or a trade association sharing it to their list. Not plannable — only makeable-more-likely.

---

## Sensitivity: what actually moves the answer

Base case is $9,800. Changing one variable at a time:

| Variable | Change | Revenue impact | New total |
|---|---|---|---|
| Trial→paid conversion | 15% → 10% | **−33%** | $6,570 |
| Trial→paid conversion | 15% → 20% | **+33%** | $13,030 |
| Visitor→trial | 6% → 4% | −33% | $6,570 |
| Annual uptake | 15% → 30% | +22% | $11,960 |
| Plan mix shifts to Crew-heavy | 60/30/10 → 40/45/15 | +18% | $11,560 |
| Traffic | −50% | −50% | $4,900 |

**Two conclusions that should change behaviour:**

1. **Conversion rate matters as much as traffic, and is cheaper to improve.** Doubling traffic requires months of SEO or hundreds of dollars of ad spend. Moving trial→paid from 15% to 20% costs nothing but onboarding and email work, and produces the same result. **Optimise conversion before buying traffic.**

2. **Annual plans are the cheapest lever on the 60-day number.** An annual customer pays ~$490 today instead of $39. Pushing annual uptake from 15% to 30% adds ~$2,160 to the 60-day figure with no additional customers acquired. This is why the day 46–60 block is an annual push.

---

## Break-even

Fixed costs ~$115/month. Break-even is **2 Solo customers.**

The business is cash-positive almost immediately. The question was never survival — it is whether it reaches meaningful scale before the founder's patience or savings run out.

---

## Where this model is most likely wrong

Stated plainly, because a model whose weaknesses are hidden is worse than no model:

1. **Trial→paid at 15% is a guess.** It is the load-bearing assumption and there is no evidence for it yet. It could be 5%. Measure it from day 21 and re-plan immediately.
2. **The traffic assumptions are optimistic for a brand-new domain.** SEO on a domain with no history rarely produces meaningful traffic inside 60 days. The base case leans harder on community and outreach than the table makes obvious.
3. **Churn is unknown and may be worse than 8%.** A tradie between projects has no reason to keep paying. Seasonality in construction is real. Annual plans partly hedge this.
4. **No allowance for refunds, chargebacks or failed payments.** Assume 2–3% leakage.
5. **Founder time is not costed.** At 60+ hours a week for 60 days, the true cost of this business is far above $1,000. That is the real investment.

## The honest summary

**$10,000 in 60 days is achievable but not likely — call it 30–40% on the base assumptions.** The conservative case is the *most probable single outcome*. The realistic distribution is wide: $4,000 to $12,000, centred nearer $6,500 than $10,000.

The plan is built to maximise the probability of the upper half of that range rather than to promise the top of it. Anyone presenting these numbers as a forecast, to themselves or to anyone else, has misread the document.
