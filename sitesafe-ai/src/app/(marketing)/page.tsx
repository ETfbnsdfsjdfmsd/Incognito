import { cookies } from 'next/headers';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Clock,
  FileText,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { ButtonLink, Badge, Card } from '@/components/ui';
import { WaitlistForm } from '@/components/waitlist-form';
import { SampleDocument } from '@/components/sample-document';
import { assignVariant } from '@/lib/flags';
import { PLANS, PLAN_ORDER, TRIAL_DOCUMENTS } from '@/lib/plans';
import { formatAud } from '@/lib/utils';
import { supabaseAdmin } from '@/lib/supabase/server';
import type { Testimonial } from '@/types/db';

export const revalidate = 300;

const HEADLINES: Record<string, { h1: string; sub: string }> = {
  control: {
    h1: 'Your SWMS, done before smoko',
    sub: 'Describe the job the way you would explain it to a new apprentice. Get back a job-specific Safe Work Method Statement with your logo and ABN on it, ready to send to the builder.',
  },
  compliance: {
    h1: 'The builder wants a SWMS by Monday',
    sub: 'Describe the job in a few sentences and get a compliant, job-specific SWMS with your business details on it — not another generic template you have to rewrite.',
  },
  speed: {
    h1: 'Stop losing Sunday nights to safety paperwork',
    sub: 'Type what the job involves. Ninety seconds later you have a SWMS, risk assessment or toolbox talk branded to your business and ready for the site file.',
  },
};

async function approvedTestimonials(): Promise<Testimonial[]> {
  // The landing page is the top of the funnel — a database blip must degrade it
  // to "no testimonials", never to a 500.
  try {
    const { data } = await supabaseAdmin()
      .from('testimonials')
      .select('*')
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .limit(3);
    return (data as Testimonial[]) ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get('ss_vid')?.value ?? 'anonymous';
  const variant = await assignVariant('hero_headline', visitorId);
  const copy = HEADLINES[variant] ?? HEADLINES.control;
  const testimonials = await approvedTestimonials();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #f0b429 0 18px, transparent 18px 36px)',
          }}
          aria-hidden="true"
        />
        <div className="container-page relative py-16 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-up">
              <Badge tone="brand" className="mb-5">
                Built for Australian trades
              </Badge>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                {copy.h1}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-200">{copy.sub}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/signup" size="lg" className="sm:w-auto">
                  Generate my first document free
                  <ArrowRight className="h-5 w-5" />
                </ButtonLink>
                <ButtonLink
                  href="#sample"
                  size="lg"
                  className="border border-ink-600 bg-transparent text-white hover:bg-ink-800"
                >
                  See what comes out
                </ButtonLink>
              </div>

              <p className="mt-4 text-sm text-ink-400">
                {TRIAL_DOCUMENTS} documents free. No credit card. Cancel any time.
              </p>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-700 pt-7">
                {[
                  { value: '90 sec', label: 'Typical generation' },
                  { value: '19', label: 'High risk categories covered' },
                  { value: 'All 8', label: 'States and territories' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-2xl font-extrabold text-brand-400">{stat.value}</dt>
                    <dd className="mt-1 text-xs leading-snug text-ink-400">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:pl-6">
              <SampleDocument compact />
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-b border-ink-100 bg-white py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              You are good at the work. The paperwork is the tax.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-600">
              Nobody starts a trade business because they enjoy writing risk controls at 9pm. But
              without the document you do not get on site — so it gets done badly, late, and usually
              by copying last job&apos;s file and changing the address.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: 'Hours you do not bill',
                body: 'Two to three hours per SWMS is normal when you start from a blank template. That is time off the tools or off your weekend.',
              },
              {
                icon: FileText,
                title: 'Templates that get rejected',
                body: 'A generic template with your logo on it is not site-specific. More builders are checking, and more are sending them back.',
              },
              {
                icon: ShieldCheck,
                title: 'Real exposure if it goes wrong',
                body: 'If there is an incident, the SWMS is the first document requested. A copied one shows the hazard was noticed and not managed.',
              },
            ].map((item) => (
              <Card key={item.title} className="border-ink-200">
                <item.icon className="mb-3 h-6 w-6 text-brand-600" />
                <h3 className="mb-2 font-bold text-ink-900">{item.title}</h3>
                <p className="text-sm leading-relaxed text-ink-600">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-ink-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="brand" className="mb-4">
              How it works
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              Three steps, one coffee
            </h2>
          </div>

          <ol className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Describe the job',
                body: '"Replacing tile roof on a two-storey house in Penrith, scaffold going up Monday, old tiles going down a chute." That is enough.',
              },
              {
                step: '2',
                title: 'Tick the high risk work',
                body: 'We list all 19 categories from the WHS Regulations. Tick what applies and every one gets addressed in the document.',
              },
              {
                step: '3',
                title: 'Review, sign, send',
                body: 'Read the review notes, fill in your site specifics, sign it off and download the PDF with your branding on it.',
              },
            ].map((item) => (
              <li key={item.step}>
                <Card className="h-full">
                  <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 font-extrabold text-ink-900">
                    {item.step}
                  </span>
                  <h3 className="mb-2 font-bold text-ink-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-600">{item.body}</p>
                </Card>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex justify-center">
            <ButtonLink href="/signup" size="lg">
              Try it on a real job
              <ArrowRight className="h-5 w-5" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Sample output */}
      <section id="sample" className="bg-white py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              This is real output, not a mock-up
            </h2>
            <p className="mt-4 text-lg text-ink-600">
              Generated from one sentence: &ldquo;Replacing corrugated roof sheeting on a
              two-storey house, scaffold and chute on site.&rdquo;
            </p>
          </div>
          <div className="mx-auto max-w-3xl">
            <SampleDocument />
          </div>
        </div>
      </section>

      {/* Honesty section — trust is the whole sale in a compliance product */}
      <section className="border-y border-ink-200 bg-ink-50 py-14">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-900">
              What we will not pretend
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                {
                  title: 'This does not sign your SWMS',
                  body: 'A competent person at your business still reviews and approves it. We get you to the last ten percent, and every document lists exactly what you need to check.',
                },
                {
                  title: 'It does not replace consulting your workers',
                  body: 'Consultation with the people doing the work is a legal duty and no software can do it for you. Take the draft to the crew — that conversation is faster with something on paper.',
                },
                {
                  title: 'It is not legal advice',
                  body: 'We reference the WHS legislation that applies in your state and flag anything uncertain rather than asserting it. Where you need a ruling, you need a professional.',
                },
                {
                  title: 'You can leave whenever',
                  body: 'Month to month, cancel in two clicks from your dashboard, and every document you generated stays yours to download forever.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 flex-none text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-ink-900">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials — only rendered once real ones exist. Fabricated social
          proof in a compliance product is both dishonest and easy to catch. */}
      {testimonials.length > 0 && (
        <section className="bg-white py-16">
          <div className="container-page">
            <h2 className="mb-10 text-center text-3xl font-extrabold tracking-tight text-ink-900">
              From people on the tools
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <Card key={item.id}>
                  {item.rating && (
                    <div className="mb-3 flex gap-0.5" aria-label={`${item.rating} out of 5`}>
                      {Array.from({ length: item.rating }).map((_, index) => (
                        <Star key={index} className="h-4 w-4 fill-brand-500 text-brand-500" />
                      ))}
                    </div>
                  )}
                  <blockquote className="text-sm leading-relaxed text-ink-700">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <footer className="mt-4 text-sm">
                    <span className="font-bold text-ink-900">{item.author_name}</span>
                    {item.company && <span className="text-ink-500"> · {item.company}</span>}
                  </footer>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing preview */}
      <section className="bg-ink-50 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              Less than one consultant template
            </h2>
            <p className="mt-4 text-lg text-ink-600">
              A safety consultant charges $80–250 for a single SWMS. Solo covers ten a month.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-3">
            {PLAN_ORDER.map((tier) => {
              const plan = PLANS[tier];
              return (
                <Card
                  key={tier}
                  className={plan.highlight ? 'border-2 border-brand-500 shadow-md' : ''}
                >
                  {plan.highlight && (
                    <Badge tone="brand" className="mb-3">
                      Most popular
                    </Badge>
                  )}
                  <h3 className="font-bold text-ink-900">{plan.name}</h3>
                  <p className="mt-1 text-sm text-ink-500">{plan.tagline}</p>
                  <p className="mt-4">
                    <span className="text-3xl font-extrabold text-ink-900">
                      {formatAud(plan.monthlyPriceAud)}
                    </span>
                    <span className="text-sm text-ink-500">/month</span>
                  </p>
                  <p className="mt-2 text-sm font-semibold text-ink-700">
                    {Number.isFinite(plan.monthlyDocuments)
                      ? `${plan.monthlyDocuments} documents a month`
                      : 'Unlimited documents'}
                  </p>
                </Card>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center">
            <ButtonLink href="/pricing" variant="secondary" size="lg">
              Full pricing and features
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Final CTA + capture */}
      <section className="bg-ink-900 py-16 text-white sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <Sparkles className="mx-auto mb-4 h-8 w-8 text-brand-400" />
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Next time a builder asks, have it ready in 90 seconds
            </h2>
            <p className="mt-4 text-lg text-ink-300">
              {TRIAL_DOCUMENTS} free documents. No card. If it is not better than your current
              template, you have lost five minutes.
            </p>
            <div className="mt-8 flex justify-center">
              <ButtonLink href="/signup" size="lg">
                <Zap className="h-5 w-5" />
                Start free
              </ButtonLink>
            </div>

            <div className="mt-14 border-t border-ink-700 pt-10">
              <p className="mb-4 text-sm text-ink-400">
                Not ready? Get the plain-English guide to what a compliant SWMS must contain.
              </p>
              <WaitlistForm source="homepage_footer" />
            </div>
          </div>
        </div>
      </section>

      {/* Internal links for crawl depth */}
      <section className="bg-white py-10">
        <div className="container-page">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-500">
            Popular guides
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/swms-template', label: 'SWMS template' },
              { href: '/swms-for-electricians', label: 'Electrical SWMS' },
              { href: '/swms-for-roofers', label: 'Roofing SWMS' },
              { href: '/swms-for-concreters', label: 'Concreting SWMS' },
              { href: '/swms-for-plumbers', label: 'Plumbing SWMS' },
              { href: '/toolbox-talk-template', label: 'Toolbox talk template' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-ink-200 px-3.5 py-1.5 text-sm text-ink-700 hover:border-brand-500 hover:text-ink-900"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
