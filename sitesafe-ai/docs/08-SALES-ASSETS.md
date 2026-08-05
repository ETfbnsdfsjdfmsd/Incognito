# Sales Assets

Everything needed to start selling on day one. Copy is written to be used verbatim, then adapted once you hear how real customers actually describe the problem.

**One rule across every asset:** never lead with fear. Compliance products that open with "you could be fined $500,000" read as scams to tradies and destroy trust before the first sentence lands. Lead with time saved and with the builder accepting the document. Let them arrive at the risk reduction themselves.

---

## 1. Cold email

### Sequence A — subcontractors (2 emails)

**Email 1**

Subject: `SWMS question`

> G'day [First name],
>
> Quick one — when a builder asks you for a SWMS, who writes it?
>
> Reason I ask: I built a tool that turns a two-sentence job description into a proper job-specific SWMS with your logo and ABN on it. Takes about ninety seconds instead of a couple of hours.
>
> Happy to set you up with three free ones so you can see whether it's any good. No card, no catch.
>
> [Your name]
> [Link]

**Why it works:** subject is a question, not a pitch. Opens with a genuine question. States the offer in one sentence. Under 80 words — a tradie reads this on a phone between jobs.

**Email 2 — 4 days later**

Subject: `Re: SWMS question`

> [First name] — just following up once, then I'll leave you alone.
>
> If you've got the paperwork sorted, genuinely no worries. If it's still a Sunday night job, the three free ones are here: [link]
>
> [Your name]

Never a third email. Two is the limit before you become the thing people complain about in the group you are trying to join.

### Sequence B — small builders / head contractors

Subject: `Chasing SWMS off subbies`

> Hi [First name],
>
> How much time does your team lose chasing SWMS off subcontractors before they can start?
>
> I've built a tool that lets a subbie produce a proper site-specific SWMS in about ninety seconds from a plain-English job description. Some builders are sending it to their subbies so the paperwork turns up on time and is actually usable.
>
> Free for you to look at, and free for them to try. Worth two minutes?
>
> [Your name]

**Why the builder angle matters:** a builder who recommends us to ten subbies is worth more than a builder who subscribes. Frame it as solving *their* chasing problem, not as selling them a subscription.

### Cold email rules
- Send from a real name at your domain, never a marketing platform.
- 40/day maximum from a new domain. More gets you flagged.
- Personalise the first line with something real (their trade, their suburb, a job on their site).
- **Australian Spam Act 2003 requires consent, identification and unsubscribe.** B2B cold email to a business address has a narrow inferred-consent pathway, but it is narrow — read the ACMA guidance before you scale, and include an opt-out line in every send.

---

## 2. LinkedIn outreach

**Connection request (max 300 characters):**
> Hi [Name] — building a tool that writes site-specific SWMS for AU trades from a plain-English job description. Given you're in [sector], I'd value your take on whether it's actually useful or just another safety app.

**After acceptance:**
> Thanks for connecting [Name].
>
> Genuine question rather than a pitch: in your experience, what's the most common thing wrong with the SWMS you get from subcontractors?
>
> I ask because I've built something to fix it and I'd rather hear where I'm wrong before I get too far down the track.

**If they engage:**
> That's really useful, thank you. If you want a look, [link] gives you three documents free with no card. If it's not useful I'd honestly rather hear that than have you be polite about it.

Asking for a critique rather than a sale gets far higher reply rates, and the answers are worth more than the signups.

---

## 3. Reddit outreach

**Never post promotional content.** Answer questions and let the profile do the work.

**Template for a "does anyone have a SWMS template" thread:**

> Careful with generic templates — the requirement is that a SWMS is specific to the workplace and the actual work, so a downloaded one with your logo on it doesn't really meet it. More builders are knocking them back too.
>
> What it actually needs: the job broken into steps, the hazards for each step, the control measures (working down the hierarchy of control, not just "wear PPE"), who's responsible, and evidence you consulted the workers doing the work.
>
> [If someone explicitly asks for a tool:] Full disclosure, I built one that generates these from a job description — happy to link it but I'm not going to drop it unprompted.

The disclosure line is not optional. Reddit detects undisclosed self-promotion reliably and the penalty is permanent.

---

## 4. X (Twitter)

Not a customer channel for AU tradies. Use it for build-in-public, which reaches other founders and occasionally produces press or partnerships.

**Launch thread:**

> Australian tradies spend 2–3 hours writing a SWMS for every job that involves high risk construction work.
>
> Most of them do it on a Sunday night, from a template that doesn't match the job.
>
> I built something that does it in 90 seconds. Here's how it went. 🧵

> 1/ The problem isn't that tradies don't care about safety. It's that the documentation system was designed for companies with a WHS manager, and 90% of the industry is 1–5 people.

> 2/ Every existing product sells template libraries. The universal complaint about templates is that they're generic — which is exactly the failure mode an LLM fixes.

> 3/ Stack: Next.js, Supabase, Stripe, Claude. Built in 14 days. Total spend so far: $1,000, and $250 of that was paying a WHS consultant to check the output was actually safe.

> 4/ Hardest problem wasn't generation. It was making the model refuse to invent clause numbers. A wrong legislative citation in a safety document is worse than none — it's the first thing an inspector checks.

> 5/ Every document ships with a "confirm before signing" section listing what the AI couldn't know. Turns out being explicit about the limits converts better than pretending there aren't any.

> 6/ Live now: [link]. 3 free, no card. If you're a tradie, I'd rather you break it and tell me than be polite about it.

---

## 5. Demo script (5 minutes)

**Context:** phone or screen-share with a tradie. Keep it short — they are busy and a long demo signals a complicated product.

**[0:00–0:30] Frame it**
> Before I show you anything — when a builder asks you for a SWMS, what do you actually do right now?

*Then shut up and listen.* Their answer tells you which of the next four minutes matter.

**[0:30–1:00] Set up the demo**
> Right, let me show you with a job you'd actually do. What's a typical one for you this week?

Use *their* job. Never a canned example. This single choice is the difference between a demo and a sales pitch.

**[1:00–2:00] Type it live**
> So I just type it the way you'd explain it to a new apprentice. [Type their job.] That's it — I'm not filling in a form.
>
> Then I tick the high risk stuff. These are the 19 categories out of the WHS Regulations — [tick the relevant ones for their job].

**[2:00–3:00] Generate — talk while it works**
> Takes about ninety seconds. While that's going — it's writing the job into steps, working out the hazards for each one and picking controls. It works down the hierarchy of control, so it won't just tell you to wear PPE.

**[3:00–4:00] Walk the output**
> There's your steps. Hazards on the left, controls on the right, risk rating before and after.
>
> This bit at the bottom is the important one — "confirm before signing". That's everything it couldn't know about your site. Emergency contacts, which tickets your blokes hold, access arrangements. You fill those in and it's done.
>
> And that's your logo and ABN on the header. It goes to the builder looking like it came from your business.

**[4:00–5:00] Close**
> That's it. Three free, no card, and if it's rubbish you've lost five minutes.
>
> Want me to set you up now?

**Handling the two objections you will hear most:**

*"Can I trust AI with safety?"*
> Fair question, and the honest answer is you shouldn't trust it blindly — which is why every document has that review section and a sign-off block. It's a first draft that gets you to ninety percent. You still review it and you still talk to your crew, same as you should with any SWMS. It just means you're editing something decent instead of starting from a blank page at 9pm.

*"I've already got a template."*
> Most people do. Question is whether the builder's accepting it, and whether it actually matches the job you're doing. Generate one for the same job and put them side by side — takes ninety seconds and you'll know straight away.

---

## 6. Sales deck (10 slides)

Use for builder and association conversations. Tradies do not want a deck.

| # | Slide | Content |
|---|---|---|
| 1 | Title | SiteSafe AI — Site safety documents in 90 seconds |
| 2 | The problem | Every subbie doing high risk work needs a SWMS. Most write them on a Sunday from a generic template. |
| 3 | Why it matters | Generic templates get rejected by principal contractors, and don't hold up after an incident. |
| 4 | Current options | Free template (rejected) · Consultant ($80–250, slow) · Enterprise platform (overbuilt) |
| 5 | The gap | Nothing generates a document *from the actual job*. Everything is a template library. |
| 6 | Our solution | Plain-English description → job-specific document → branded PDF. Ninety seconds. |
| 7 | Demo | Live, or a screen recording. This slide does more work than the other nine. |
| 8 | Built for Australia | 19 high risk categories, all 8 jurisdictions, correct legislation per state |
| 9 | Honest limits | Draft for review by a competent person. Review-notes section on every document. Not legal advice. |
| 10 | Pricing + CTA | $39 / $89 / $199. 3 free, no card. |

**Slide 9 is not a disclaimer slide.** With a safety-conscious audience it is the most persuasive slide in the deck: a vendor who states their limits clearly is more credible than one who claims none.

---

## 7. Product Hunt launch

### Pre-launch (2 weeks before)
- Build a profile, follow and genuinely comment on other launches
- Line up 20–30 people who will look on the day. Never ask for an upvote directly — it violates PH rules and they detect it.
- Prepare assets: thumbnail, 4 gallery images, 60-second demo video
- Schedule for **12:01am PT on a Tuesday or Wednesday** — full day of visibility, midweek traffic

### Listing copy

**Tagline:** *Site safety documents for Australian trades, in 90 seconds*

**Description:**
> Every Australian tradie doing high risk construction work needs a Safe Work Method Statement before they can get on site. Most write them on a Sunday night from a generic template that doesn't match the job — and increasingly, builders reject them.
>
> SiteSafe AI turns a two-sentence job description into a job-specific SWMS: the work broken into steps, hazards for each step, control measures worked down the hierarchy of control, and the right legislation for your state. Your logo and ABN on the header, ready to send.
>
> Every document ships with a "confirm before signing" section listing what the AI couldn't know about your site — because a safety document that pretends to be more certain than it is, is worse than no document.
>
> 3 free, no credit card.

**First comment (maker):**
> Hey PH 👋
>
> I built this after watching a mate spend his Sunday copying a SWMS from a template that had nothing to do with the job he was doing on Monday.
>
> The thing that surprised me: the hard part wasn't generation, it was restraint. Getting the model to *not* invent clause numbers and *not* claim certainty it doesn't have. A wrong legislative citation in a safety document is worse than no citation — it's the first thing an inspector checks.
>
> So every document has a review-notes section listing what it couldn't know. It converts better than pretending otherwise, which I did not expect.
>
> Australian trades is a niche audience for PH, so I'd especially value feedback on: does the honest-about-limits framing read as trustworthy or as hedging?

### Launch day
- Reply to every comment within 15 minutes
- Share to LinkedIn, X, and your email list — do not ask for upvotes, just say you launched
- Answer critical comments properly and without defensiveness. It is the most-read thing on the page.

### Realistic expectation
500–2,000 visits, 20–60 trials, 3–6 customers. **The durable value is the backlink and the "as seen on" credibility, not the day's revenue.**

---

## 8. Onboarding emails

See `07-EMAIL-MARKETING.md`. Implemented in `src/lib/email/templates.ts`.
