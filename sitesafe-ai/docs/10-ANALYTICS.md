# Analytics & Decision Framework

Analytics is built in (first-party, `analytics_events` + `usage_events` + `app_logs`) rather than bolted on. The reason is not cost — it is that in the first 60 days the only question worth answering is *"where is the funnel leaking?"*, and that answer must be one SQL query away, not behind a third-party dashboard's sampling and attribution model.

The admin dashboard at `/admin` renders the headline numbers. The queries below answer everything else.

---

## The metrics that matter, in priority order

| # | Metric | Target (day 60) | Why it is ranked here |
|---|---|---|---|
| 1 | **Activation rate** (signup → first document) | > 60% | If people sign up and never generate, nothing downstream can work. Fix this before anything else. |
| 2 | **Trial → paid** | > 15% | The load-bearing assumption of the entire financial model |
| 3 | **MRR** | > $4,000 | The scoreboard |
| 4 | **Visitor → signup** | > 6% | Determines whether traffic is worth buying |
| 5 | **CAC by channel** | < $60 | Decides where the next hour goes |
| 6 | **Monthly churn** | < 8% | Decides whether this is a business or a treadmill |
| 7 | **Documents per active user** | > 4/month | Best available proxy for habit formation |
| 8 | **Gross margin** | > 90% | Confirms the unit economics hold at volume |
| 9 | **LTV:CAC** | > 3:1 | Whether growth can be bought |
| 10 | **Referral rate** | > 15% | Whether growth compounds |

**Metrics 1 and 2 are the ones to obsess over.** Everything else is downstream of them, and both are improvable without spending a cent.

---

## Queries

### Daily pulse
```sql
select
  date_trunc('day', created_at)::date as day,
  count(*) filter (where name = 'pageview')             as pageviews,
  count(distinct visitor_id)                            as visitors,
  count(*) filter (where name = 'signup_completed')     as signups,
  count(*) filter (where name = 'document_generated')   as documents,
  count(*) filter (where name = 'checkout_completed')   as purchases
from analytics_events
where created_at > now() - interval '30 days'
group by 1
order by 1 desc;
```

### Activation — the single most important query
```sql
select
  date_trunc('week', p.created_at)::date as cohort_week,
  count(*)                                                as signups,
  count(*) filter (where d.first_doc is not null)         as activated,
  round(100.0 * count(*) filter (where d.first_doc is not null) / nullif(count(*), 0), 1) as activation_pct
from profiles p
left join lateral (
  select min(created_at) as first_doc
  from documents where user_id = p.id and status in ('ready','approved')
) d on true
where p.created_at > now() - interval '60 days'
group by 1
order by 1 desc;
```

### Trial → paid conversion by cohort
```sql
select
  date_trunc('week', p.created_at)::date as cohort_week,
  count(*)                                              as signups,
  count(*) filter (where s.plan <> 'trial')             as converted,
  round(100.0 * count(*) filter (where s.plan <> 'trial') / nullif(count(*), 0), 1) as conversion_pct
from profiles p
join subscriptions s on s.user_id = p.id
where p.created_at > now() - interval '60 days'
group by 1
order by 1 desc;
```

### MRR
```sql
select
  s.plan,
  count(*) as customers,
  count(*) * case s.plan
    when 'solo' then 39 when 'crew' then 89 when 'business' then 199 else 0
  end as mrr_aud
from subscriptions s
where s.plan <> 'trial' and s.status in ('active','past_due')
group by s.plan;
```

### CAC by channel
```sql
select
  coalesce(a.utm->>'source', 'direct') as source,
  count(distinct a.visitor_id)         as visitors,
  count(distinct p.id)                 as signups,
  count(distinct p.id) filter (where s.plan <> 'trial') as customers
from analytics_events a
left join profiles p       on p.id = a.user_id
left join subscriptions s  on s.user_id = p.id
where a.created_at > now() - interval '30 days'
group by 1
order by customers desc nulls last;
```
Divide your spend on each source by `customers` for CAC. Sources with zero spend (SEO, community, referral) have a CAC of zero and should get more of your time by definition.

### Unit economics — are the assumptions holding?
```sql
select
  billing_period,
  count(*)                              as documents,
  round(avg(cost_cents) / 100.0, 3)     as avg_cost_aud,
  round(sum(cost_cents) / 100.0, 2)     as total_cost_aud
from usage_events
group by 1
order by 1 desc;
```
If `avg_cost_aud` drifts above 0.40, investigate before it compounds — usually a prompt change or an effort-level change.

### Churn
```sql
select
  date_trunc('month', updated_at)::date as month,
  count(*) filter (where status = 'canceled') as churned
from subscriptions
where status = 'canceled'
group by 1 order by 1 desc;
```

### Where documents fail
```sql
select error_message, count(*)
from documents
where status = 'failed' and created_at > now() - interval '14 days'
group by 1 order by 2 desc;
```

### A/B test results
```sql
select
  experiment_key,
  variant,
  count(*)                                as assigned,
  count(converted_at)                     as converted,
  round(100.0 * count(converted_at) / nullif(count(*), 0), 1) as conversion_pct
from experiment_assignments
group by 1, 2
order by 1, 2;
```
**Do not act on a variant difference until each arm has 200+ assignments.** Below that, what looks like a winning headline is noise, and acting on noise is worse than not testing at all.

---

## Decision rules

Written now, so that in the moment you follow the rule instead of your mood.

### If activation < 40%
People sign up and never generate. **Highest-priority problem in the business.**
1. Watch five session recordings or, better, get five people on a call and watch them try.
2. Check whether onboarding is the blocker — consider deferring it until after the first document.
3. Pre-fill an example job description for their trade.
4. Send the day-1 "want me to do the first one for you?" email and actually do it manually.
5. **Stop all acquisition work until this is above 50%.** More traffic into a funnel that does not activate is money and time set on fire.

### If trial → paid < 8%
Value is not landing, or the price is wrong.
1. Call ten people who trialled and did not convert. Ask what they expected versus what they got. This conversation is worth more than any dashboard.
2. Check whether non-converters actually generated documents. If they did not, this is an activation problem wearing a conversion problem's clothes.
3. Test the $29 pack as the primary trial-end offer rather than a subscription.
4. Consider whether three trial documents is too few to prove value — but change this only after talking to people, not on a hunch.

### If visitor → signup < 3%
The landing page or the traffic is wrong.
1. Check which sources convert. If one source is dragging the average down, the problem is the traffic, not the page.
2. Run the hero headline experiment (already built) and wait for 200 assignments per arm.
3. Move the sample document higher — it is the most persuasive element on the page.
4. Check mobile. Most of this audience is on a phone, and a desktop-only check will miss the real problem.

### If CAC > $150
1. Pause paid entirely.
2. Redirect all effort to the zero-cost channels.
3. Do not resume paid until organic conversion proves the funnel works.

### If churn > 12%/month
1. Interview every churned customer. Every one — at this volume it is a handful of conversations.
2. Distinguish "stopped needing it" (seasonal, acceptable, target with the pack) from "it wasn't good enough" (existential, fix immediately).
3. Push annual plans harder — they convert a churn problem into a retention problem you have twelve months to solve.

### If AI cost per document > $0.50
1. Check the effort setting in `src/lib/ai/generate.ts`.
2. Verify prompt caching is working — `cache_read_input_tokens` should be non-zero on repeat requests.
3. Sweep effort down to `medium` **and have a WHS-qualified reviewer score the output before shipping the change.** Cost is not a good enough reason to quietly degrade a safety document.

---

## Weekly review ritual

Every Monday, 30 minutes, same four questions:

1. **What were the numbers?** Signups, activation, conversion, MRR.
2. **Which channel produced the most customers?** Not the most traffic — customers.
3. **What is the biggest leak right now?** Pick one. Only one.
4. **What is the single highest-impact thing to do this week?** Do that. Ignore the rest.

The failure mode for a solo founder is not lack of effort. It is spreading a week's effort across six things and moving none of them.

---

## What NOT to track

Deliberately excluded, because measuring them creates the temptation to optimise them:

- **Vanity metrics.** Follower counts, impressions, total signups. None of them pay an invoice.
- **Feature usage breakdowns.** Not enough users for the data to mean anything. Talk to people instead.
- **NPS.** Meaningless below a few hundred responses.
- **Anything requiring a paid analytics tool.** At this stage the queries above answer every question you actually have, for $0.
