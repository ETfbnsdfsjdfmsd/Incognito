# Email Marketing

Email is the highest-ROI channel available: the list is free, the cost per send is near zero, and every person on it has already raised their hand. For a product with a 7-day trial, **the email sequence is not marketing support — it is the primary conversion mechanism.**

## What is already built

The sequences below are implemented in `src/lib/email/templates.ts` and dispatched by:
- `src/app/api/profile/route.ts` — welcome, on onboarding completion
- `src/app/api/documents/generate/route.ts` — first document
- `src/app/api/stripe/webhook/route.ts` — subscription started, payment failed, referral rewarded
- `src/app/api/cron/lifecycle/route.ts` — trial ending, trial expired, activation nudge, win-back (daily at 09:00 AEST)

**Every send is idempotent** on `(user_id, template)` via the `email_log` table, so a cron retry or a duplicated webhook cannot email someone the same thing twice. Marketing emails respect `profiles.marketing_opt_in`; billing and account emails do not, and that distinction is deliberate and legally required.

---

## Sequence map

| Trigger | Email | Timing | Type |
|---|---|---|---|
| Onboarding complete | Welcome | Immediate | Marketing |
| First document generated | First document | Immediate | Marketing |
| Signed up, no document after 24h | Activation nudge | Day 1–2 | Marketing |
| Trial ends in ≤2 days | Trial ending | Day 5–6 | Marketing |
| Trial ended | Trial expired | Day 8 | Marketing |
| Subscription created | Subscription started | Immediate | Transactional |
| Payment failed | Payment failed | Immediate | Transactional |
| Referral converts | Referral rewarded | Immediate | Transactional |
| Cancelled 30+ days ago | Win-back | Day 30 post-cancel | Marketing |

---

## 1. Welcome sequence

**Email 1 — immediate, on onboarding complete**
Subject: **Your first SWMS takes about 90 seconds**

Sets the single next action and nothing else. The most common failure of a welcome email is listing five features; the reader does none of them. One instruction, one button.

**Email 2 — day 2, if no document generated**
Subject: **Something got in the way?**

> You signed up but haven't generated anything yet, which usually means one of two things: you're not sure how much detail to give it, or you haven't had a job come up.
>
> If it's the first one — this is genuinely all you need:
>
> *"Replacing the tile roof on a two-storey house in Penrith. Scaffold going up Monday, old tiles going down a chute into a skip."*
>
> Paste that in and see what comes out. It's one of your three free ones and it costs you nothing to find out.
>
> If it's the second — no rush. Your three are there whenever a job comes up.

**Email 3 — day 4, if still no document**
Subject: **Want me to do the first one for you?**

> Genuinely: reply to this with the job you're quoting and I'll generate the document and send it back.
>
> No catch. I'd rather you see what it produces than have you sign up and never find out.

At this stage a founder doing manual work for one user is a good trade — the conversation is worth more than the time.

---

## 2. Trial onboarding

**Day 0:** Welcome (above).
**Day 1:** First document email, if they generated one — reinforces the review-notes habit, which is the thing that makes the document actually usable.
**Day 3:** *"Two things people miss on their first document"* — the review notes section, and adding a logo. Both increase perceived quality dramatically.
**Day 5–6:** Trial ending (implemented).
**Day 8:** Trial expired (implemented), leading with the $29 pack rather than a subscription. Someone who did not subscribe by day 8 is more likely to buy a one-off than a plan, and $29 collected beats $0.

---

## 3. Abandoned signup

Started signup, never completed. Requires capturing the email before the password step, or via the waitlist form.

Subject: **Something go wrong at checkout?**

Implemented as `abandonedCheckout`. Leads with "if something broke, tell me" rather than "complete your purchase" — the former gets replies, and replies get customers.

---

## 4. Abandoned checkout (reached Stripe, did not pay)

Triggered from `checkout.session.expired`. **Not yet implemented — worth adding, as this is the warmest audience in the entire funnel.**

Subject: **Card trouble, or second thoughts?**

> You got as far as the payment page and stopped. Both are fine — I just want to know which, because if it's the first one it's my problem to fix.
>
> If it was the price: there's a $29 pack of 5 documents that never expire. No subscription.
>
> If the card was declined: it's usually a bank block on recurring payments. Ringing them normally sorts it in a minute.

---

## 5. Weekly newsletter

Start once the list is over 200. **One WHS question, answered properly, per week.** No product news unless it is genuinely significant.

Subject line format: the question itself — *"How long do you actually have to keep a SWMS?"*

Structure: the question → the short answer → why people get it wrong → what it means for you on Monday. Under 300 words.

The goal is to be the email a tradie opens because it is useful, not the one they open because they bought something. That distinction determines whether the list is an asset in month six.

---

## 6. Win-back

Implemented as `winBack`, fired 30 days after cancellation. Leads with *what changed* rather than a discount — a discount alone tells a churned customer that the thing they left is now cheaper, not better.

**Second win-back at 90 days**, only if the first got no response:

Subject: **Last one from me**

> I'll stop emailing after this.
>
> If you cancelled because it wasn't good enough, I'd genuinely like to know what was missing — reply and tell me, even if you never come back. It's the most useful thing you could send me.
>
> If you cancelled because work dried up: the $29 pack never expires. Buy it when you need it.

---

## 7. Referral campaign

**Trigger: 2nd successful document.** In-product prompt, not email — the moment value is proven is the moment to ask.

**Email at day 14 of a paid subscription:**

Subject: **$20 each, both ways**

> You've generated [N] documents since you signed up. If it's saved you the time I think it has, you probably know a couple of subbies in the same boat.
>
> Your link gives them $20 off their first month and puts $20 credit on your account when they subscribe. No cap on it.
>
> [Your link]
>
> There's a pre-written message on the referrals page if you'd rather just copy and paste it.

**Why this works:** it leads with their usage (evidence the product worked), not with the reward. A referral ask that opens with the incentive reads as a transaction; one that opens with "this worked for you" reads as a favour.

---

## 8. Upsell campaign

**Trigger: used 80% of monthly allowance.** In-app banner (implemented in `QuotaBanner`) plus an email.

Subject: **You're nearly out for this month**

> You've used 8 of your 10 documents. Two options:
>
> **Crew ($89)** gives you 50 a month and up to 5 people on the account. If you're generating 10+ a month, that's the one.
>
> **Top-up pack ($29)** gives you 5 more that never expire. Better if this month was just busy.
>
> Either way you won't get stuck mid-job.

Presenting both options — including the cheaper one — converts better than pushing the upgrade alone, and it is the honest recommendation for a customer having an unusually busy month.

**Annual upsell, at day 21 of a monthly subscription:**

Subject: **Two months free if you'd rather pay yearly**

> Nothing changes except the invoice. Same plan, same documents, two months off the price.
>
> Worth it if you're planning on being around for the year. If you're not sure yet, monthly is completely fine — this isn't going anywhere.

---

## Deliverability essentials

Getting this wrong makes every sequence above worthless.

1. **Verify your sending domain in Resend.** SPF, DKIM, DMARC. Unverified domains land in spam and you will not know.
2. **Send from a person**, not `noreply@`. `dave@sitesafeai.com.au` outperforms a no-reply address on both open and reply rate.
3. **Plain text over heavy HTML.** Our templates are deliberately light. Image-heavy emails trip filters.
4. **One-click unsubscribe** in every marketing email. Legally required under the Spam Act 2003 (Cth) and better for deliverability than making people hunt for it.
5. **Never send marketing to someone who has not opted in.** Australian anti-spam law is stricter than the US equivalent, penalties are real, and this is not an area to be clever in.
6. **Warm up gradually.** Do not send 500 emails on day one from a fresh domain.

## Metrics to watch

| Metric | Target | If below |
|---|---|---|
| Welcome open rate | > 50% | Rewrite the subject; check deliverability first |
| Activation nudge → document | > 15% | The nudge is not addressing the real blocker — ask people |
| Trial ending → paid | > 10% | Offer is not compelling, or value was never delivered |
| Newsletter open | > 35% | Content is not useful enough; the subject is a symptom, not the cause |
| Unsubscribe per send | < 0.5% | Sending too often, or to people who never opted in |
