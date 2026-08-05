import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How SiteSafe AI collects, uses and stores your information.',
  robots: { index: false, follow: true },
};

/**
 * PLACEHOLDER — structured against the Australian Privacy Principles but not
 * legally reviewed. Have this checked before launch, especially the overseas
 * disclosure section (APP 8), since our AI and email providers are US-based.
 */
export default function PrivacyPage() {
  return (
    <div className="container-page py-14">
      <article className="prose-doc mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink-500">Last updated {new Date().getFullYear()}</p>

        <div className="my-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Draft for review.</strong> Structured against the Australian Privacy Principles
          but pending review by an Australian privacy lawyer.
        </div>

        <h2>1. What we collect</h2>
        <ul>
          <li>
            <strong>Account information:</strong> name, email, business name, ABN, trade, phone,
            state, and any logo you upload.
          </li>
          <li>
            <strong>Content you enter:</strong> job descriptions, site addresses, principal
            contractor names, and the documents generated from them.
          </li>
          <li>
            <strong>Usage data:</strong> pages viewed, features used, documents generated, and the
            marketing source that brought you to us.
          </li>
          <li>
            <strong>Payment data:</strong> handled entirely by Stripe. We store a customer
            reference and subscription status. We never see or store card numbers.
          </li>
        </ul>

        <h2>2. How we use it</h2>
        <ul>
          <li>To generate your documents and operate your account;</li>
          <li>To process payments and send service and billing notices;</li>
          <li>To provide support when you contact us;</li>
          <li>To understand which parts of the product work, in aggregate;</li>
          <li>
            To send product and marketing email where you have opted in — you can opt out at any
            time from your settings or any email footer.
          </li>
        </ul>

        <h2>3. Who we share it with</h2>
        <p>Only the providers needed to run the service:</p>
        <ul>
          <li>
            <strong>Supabase</strong> — database, authentication and file storage, hosted in the
            Sydney region.
          </li>
          <li>
            <strong>Anthropic</strong> — the AI provider that generates document content. Job
            descriptions you submit are sent to their API for processing. Content sent through the
            API is not used to train their models.
          </li>
          <li>
            <strong>Stripe</strong> — payment processing.
          </li>
          <li>
            <strong>Resend</strong> — transactional and marketing email delivery.
          </li>
          <li>
            <strong>Vercel</strong> — application hosting.
          </li>
        </ul>
        <p>We do not sell your personal information.</p>

        <h2>4. Overseas disclosure</h2>
        <p>
          Your account data and documents are stored in Australia. Some providers listed above
          process data in the United States, which means information you submit may be processed
          overseas. We take reasonable steps to ensure those providers handle it consistently with
          the Australian Privacy Principles.
        </p>

        <h2>5. Security</h2>
        <p>
          Data is encrypted in transit and at rest. Access to your documents is enforced at the
          database level, so another customer cannot read your data even in the event of an
          application bug. Access to production systems is restricted and logged.
        </p>

        <h2>6. Retention</h2>
        <p>
          We keep your documents while your account exists so you can meet your own record-keeping
          obligations. If you delete your account we remove your personal information within 30
          days, except where we are required to retain records (for example, tax records for seven
          years).
        </p>

        <h2>7. Your rights</h2>
        <p>
          You can request access to the personal information we hold about you, ask us to correct
          it, or ask us to delete your account. Email{' '}
          <a href="mailto:privacy@sitesafeai.com.au" className="underline">
            privacy@sitesafeai.com.au
          </a>{' '}
          and we will respond within 30 days.
        </p>

        <h2>8. Cookies</h2>
        <p>
          We use a session cookie to keep you logged in and a first-party visitor identifier to
          measure which marketing channels work. We do not run third-party advertising trackers on
          the site.
        </p>

        <h2>9. Complaints</h2>
        <p>
          If you are unhappy with how we have handled your information, contact us first. If you are
          not satisfied with our response, you can complain to the Office of the Australian
          Information Commissioner at oaic.gov.au.
        </p>
      </article>
    </div>
  );
}
