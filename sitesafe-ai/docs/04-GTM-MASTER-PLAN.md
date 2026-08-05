# Go-To-Market Master Plan

> All ROI figures are **modelled from the assumptions stated in each section**, not measured results. They exist to make channels comparable and to set a bar for killing one, not to predict earnings.

## The strategy in one paragraph

With $1,000 and 60 days, we cannot buy a market. So we do not try. We go where the buyer is *already looking for this exact thing* (search), where they *already congregate for free* (trade communities), and where a solo founder can create demand by hand (direct outreach). Paid advertising is held back deliberately until organic proves the conversion rate — spending $300 to learn that our landing page converts at 1% would waste a third of the budget on a lesson we can get free.

**Sequencing principle: prove conversion before buying traffic.** Traffic is expensive and conversion is free to improve. Everything below is ordered accordingly.

---

## Channel scorecard

| Channel | Cost (60d) | Difficulty | Time/week | Expected trials | Priority |
|---|---|---|---|---|---|
| Programmatic SEO | $0 | Medium | 4h | 60–150 | **1** |
| Trade Facebook groups | $0 | Medium | 6h | 80–200 | **1** |
| Direct outreach | $0 | Hard | 8h | 40–90 | **1** |
| TikTok / Reels organic | $0 | Medium | 5h | 30–250 | 2 |
| Reddit | $0 | Hard | 2h | 15–40 | 2 |
| Referral program | ~$400 credits | Easy | 1h | 20–50 | 2 |
| Product Hunt | $0 | Medium | 6h one-off | 20–60 | 3 |
| Google Search ads | $300 | Easy | 2h | 25–50 | 3 |
| Meta ads | $200 | Medium | 3h | 15–40 | 4 |
| Association partnerships | $0 | Hard | 3h | 0–100 | 4 |

---

## 1. Programmatic SEO — the compounding asset

**Why it suits this business.** Someone typing "SWMS template" has the problem right now and is looking for a solution right now. There is no cheaper high-intent traffic available, and unlike ads it does not stop when the budget does. Six pages ship at launch (`src/lib/seo-pages.ts`), each targeting a distinct trade-specific search.

**Cost:** $0. **Difficulty:** medium. **Time:** 4h/week.

**Expected ROI (modelled):** if the six pages reach a combined 800 visits/month by day 60, at 6% signup and 15% trial→paid, that is ~7 customers/month or ~$413 MRR from $0 spend. Compounding, since rankings persist.

**Honest caveat:** a brand-new domain rarely ranks meaningfully in 60 days. Treat SEO as the channel that pays for month 3–12, not month 1. The pages still earn their place immediately as landing destinations for social and outreach traffic.

**KPIs:** impressions, average position, CTR, visits → signup rate per page.

**Steps:**
1. Ship the six pages at launch. Each has genuinely distinct content — near-duplicate programmatic pages get filtered out of the index and are worse than not shipping.
2. Submit sitemap to Google Search Console day 1.
3. Publish 2 blog posts/week against long-tail questions (list in `06-ORGANIC-ENGINE.md`).
4. Earn links by being useful: answer the SWMS question thoroughly in forums and link the guide only when it genuinely answers what was asked.
5. Weekly: check Search Console for queries you are ranking 8–20 for and strengthen those pages first. That is where the fastest wins are.

---

## 2. Trade Facebook groups — the fastest channel

**Why it suits this business.** AU trade groups have tens of thousands of members and the question *"anyone got a SWMS template?"* appears constantly. It is the highest-density concentration of the exact buyer, and it is free.

**Cost:** $0. **Difficulty:** medium — the real difficulty is social, not technical. **Time:** 6h/week.

**Expected ROI (modelled):** 10 genuinely helpful comments/week × 8 weeks, ~15 profile visits each, ~15% signup → ~140 trials → ~20 customers → ~$1,180 MRR from $0.

**The rule that decides whether this works:** you are a member who happens to have built something, not a marketer. Answer the question properly *first*, in the comment, with real information. Mention the product only if it genuinely answers what was asked. Link-dropping gets you banned from the highest-value channel you have, permanently, in week one.

**KPIs:** comments posted, profile clicks, signups attributed (use a distinct `?ref=fb` link), bans (target: zero).

**Steps:**
1. Join 10–15 AU trade groups. Wait 3–4 days before posting anything.
2. Set up keyword alerts for "SWMS", "safe work method", "safety paperwork".
3. Answer 2 questions/day with substance and no link.
4. After a week of genuine participation, ask a group admin directly whether you may share a free tool you built. Some will say yes. Respect the ones who say no.
5. Post your own value content — "the 19 categories of high risk construction work, plain English" — with no link at all. Let people find you.

---

## 3. Direct outreach — the channel you fully control

**Why it suits this business.** Trade businesses list phone and email publicly. A solo founder can have 30 real conversations a week. It is also the only channel that returns *why* people say no, which is worth more than the signups in week one.

**Cost:** $0. **Difficulty:** hard — it is repetitive rejection. **Time:** 8h/week.

**Expected ROI (modelled):** 200 contacts/week × 8 weeks = 1,600. At 8% reply and 30% of replies trialling → ~38 trials → ~6 customers. Low volume, high learning.

**KPIs:** contacts, reply rate, trial rate, and — most valuable — the objections you hear.

**Steps:**
1. Build a list from Google Maps: "roofing contractor Sydney", "electrician Brisbane". Name, business, email, phone.
2. Send 40/day. Templates in `08-SALES-ASSETS.md`.
3. Follow up once after 4 days. Never more than twice.
4. Call the 10 highest-value prospects. A phone call to a tradie converts far better than email and almost nobody does it.
5. **Log every objection verbatim.** After 100 contacts you will have the real list of reasons people do not buy, which is better market research than any survey.

---

## 4. TikTok / Instagram Reels — the asymmetric bet

**Why it suits this business.** AU tradie content performs well organically, and the product demo is inherently visual: a timer, a sentence typed, a finished document. High variance — most videos do nothing, one may do everything.

**Cost:** $0. **Difficulty:** medium. **Time:** 5h/week.

**Expected ROI (modelled):** wide. 24 videos over 8 weeks; if one reaches 100k views at 1% profile visit and 10% signup → ~100 trials from a single video. Median outcome is far lower. Treat as a lottery ticket with a positive expected value, not a plan.

**KPIs:** views, watch-through at 3s, profile visits, link clicks.

**Steps:**
1. Post 3×/week. Consistency beats production value on these platforms.
2. Format that works: screen recording of the real product with a timer running, phone-shot, captions burned in.
3. First 3 seconds carry the video. Hooks in `06-ORGANIC-ENGINE.md`.
4. Reply to every comment — comment volume drives distribution.
5. Cross-post to Reels and Shorts. Same file, three platforms.

---

## 5. Reddit — small, high-quality, easily ruined

**Why it suits this business.** r/AusRenovation, r/AusFinance small-business threads and trade subreddits contain exactly the right people, and Reddit content ranks in Google.

**Cost:** $0. **Difficulty:** hard — Reddit punishes marketing harder than anywhere else. **Time:** 2h/week.

**Expected ROI (modelled):** modest. 15–40 trials over 60 days. The SEO value of a well-received comment can outlive the thread.

**Steps:**
1. Build comment history for two weeks before mentioning the product at all.
2. Answer SWMS and WHS questions in genuine depth, with no link.
3. Only mention the product when someone explicitly asks for a tool.
4. Never create a fake account to ask a question you then answer. It is detected, it is dishonest, and the fallout is permanent.

---

## 6. Referral program — built into the product

**Why it suits this business.** Tradies recommend tools to each other constantly and trust a mate over any ad. Live at launch: $20 credit each way, pre-written share message, SMS and email share buttons.

**Cost:** ~$400 in credits at base-case volume. **Difficulty:** easy. **Time:** 1h/week.

**Expected ROI (modelled):** if 25% of customers refer one person who converts at 30%, 72 customers → ~5 extra customers by day 60. Compounds afterwards.

**Key design decision:** the reward pays on *subscription*, not signup. Rewarding signup creates an incentive to create fake accounts and rewards nothing of value.

**Steps:**
1. Prompt for a referral after the 2nd successful document — the moment value is proven.
2. Email the link at day 14 of a paid subscription.
3. Make the pre-written message specific enough to send without editing. A blank share box gets used far less.

---

## 7. Product Hunt — one day, then over

**Why it suits this business.** Backlinks, credibility, and a burst of traffic. Be realistic: the PH audience is tech workers, not tradies, so signups will be lower-intent than any other channel.

**Cost:** $0. **Difficulty:** medium. **Time:** 6h one-off.

**Expected ROI (modelled):** 500–2,000 visits, 20–60 trials, maybe 3–6 customers. The durable value is the backlink and the "as seen on" credibility.

Full playbook in `08-SALES-ASSETS.md`.

---

## 8. Google Search ads — the first paid channel, and only after organic works

**Why it suits this business.** Keyword intent maps exactly to the product. Someone searching "SWMS template" wants what we sell, right now.

**Cost:** $300 test. **Difficulty:** easy. **Time:** 2h/week.

**Expected ROI (modelled):** at an assumed $2.50 CPC, $300 buys ~120 clicks. At 8% signup and 15% conversion → ~1–2 customers. **That is a loss on the test spend, and that is fine** — the test is buying information about CPC and conversion, not customers. Scale only if CPA lands under $80.

**Kill rule, decided in advance:** if after $150 spend there are zero signups, pause the campaign and put the remaining budget back into organic. Write this rule down now, because in the moment you will want to give it "just a bit longer".

Full campaign structure in `05-PAID-ADS-PLAYBOOK.md`.

---

## 9. Meta ads — only if Google works

Interest targeting reaches tradies but at much lower intent than search. **Do not run these until Google Search has proved a positive-signal CPA.** Full structure in `05-PAID-ADS-PLAYBOOK.md`.

---

## 10. Trade association partnerships — the long shot worth taking

Master Builders Association, Master Electricians, HIA, state trade bodies. A single newsletter mention could exceed every other channel combined.

**Cost:** $0 + time. **Difficulty:** hard. **Time:** 3h/week.

**Expected ROI:** binary. Zero, or transformative.

**Steps:** email the member-services contact offering free access for their members as a member benefit. Do not ask for a promotion; offer them something they can give their members. Follow up monthly. Expect nothing within 60 days and be delighted if you are wrong.

---

## The 60-day sequence

| Days | Do | Do not |
|---|---|---|
| 1–14 | Build, ship SEO pages, join communities, 30 validation conversations, WHS review | Spend a cent on ads |
| 15–30 | Community launch, Product Hunt, TikTok ×3/wk, outreach 200/wk | Add features |
| 31–45 | Double down on whichever channel produced signups. Start Google Search only if landing conversion ≥ 4% | Spread thin across all channels |
| 46–60 | Annual-plan push, referral activation, win-back on lapsed trials, testimonials | Start anything new |

**The discipline that matters most:** by day 31 you will know which one or two channels actually work. Kill the rest. A solo founder running six channels badly loses to the same founder running two channels well.
