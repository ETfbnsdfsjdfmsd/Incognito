import type { Metadata } from 'next';
import Link from 'next/link';
import { PricingTable } from '@/components/pricing-table';
import { Card } from '@/components/ui';
import { CREDIT_PACK, TRIAL_DOCUMENTS, TRIAL_DAYS } from '@/lib/plans';
import { formatAud } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Pricing — from $39/month',
  description:
    'Simple month-to-month pricing for SWMS and site safety documents. Free trial, no credit card, cancel in two clicks. Australian trades and builders.',
};

const PRICING_FAQS = [
  {
    q: 'What counts as a document?',
    a: 'One generated SWMS, risk assessment, toolbox talk or JSA. Editing a document you already generated is free and unlimited — you only use an allowance when you generate something new.',
  },
  {
    q: 'What happens if I go over?',
    a: 'Nothing breaks. You can buy a top-up pack or move up a plan at any time, and the change takes effect immediately with the difference prorated.',
  },
  {
    q: 'Is there a lock-in contract?',
    a: 'No. Every plan is month to month and you cancel from your dashboard in two clicks. Annual plans save two months if you would rather pay up front.',
  },
  {
    q: 'What happens to my documents if I cancel?',
    a: 'They stay in your library and you can download them forever. Cancelling stops new generations, it does not take anything away from you.',
  },
  {
    q: 'Do you offer a discount for putting a crew on?',
    a: 'Crew and Business already include multiple seats. If you need more than 25, email us and we will sort something out.',
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-ink-100 bg-ink-50 py-14 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">
              Cheaper than one consultant template
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-600">
              Start with {TRIAL_DOCUMENTS} free documents over {TRIAL_DAYS} days. No credit card
              until you decide it is worth paying for.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <div className="container-page">
          <PricingTable />

          <Card className="mx-auto mt-12 max-w-2xl border-dashed">
            <h2 className="font-bold text-ink-900">Not ready for a subscription?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              The <strong>{CREDIT_PACK.name}</strong> is a one-off {formatAud(CREDIT_PACK.priceAud)}{' '}
              and never expires. Buy it when a builder asks for paperwork at short notice, use it
              whenever you need to. No subscription, no renewal.
            </p>
            <p className="mt-3 text-sm text-ink-500">
              Available from your dashboard once you have signed up.
            </p>
          </Card>
        </div>
      </section>

      <section className="border-t border-ink-100 bg-ink-50 py-14">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-ink-900">
              Questions about billing
            </h2>
            <dl className="space-y-6">
              {PRICING_FAQS.map((faq) => (
                <div key={faq.q}>
                  <dt className="font-bold text-ink-900">{faq.q}</dt>
                  <dd className="mt-1.5 leading-relaxed text-ink-600">{faq.a}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-10 text-sm text-ink-600">
              Something not covered here?{' '}
              <Link href="/faq" className="font-semibold text-ink-900 underline">
                Read the full FAQ
              </Link>{' '}
              or use the chat button in the corner.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
