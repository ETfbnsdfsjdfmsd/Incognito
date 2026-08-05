import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that apply to your use of SiteSafe AI.',
  robots: { index: false, follow: true },
};

/**
 * PLACEHOLDER — these terms are a structural starting point written by a
 * non-lawyer. Before taking payment from a customer, have them reviewed by an
 * Australian solicitor, particularly the liability limitation, which is the
 * clause that matters in a safety-documentation product and the one most likely
 * to be unenforceable as drafted.
 */
export default function TermsPage() {
  return (
    <div className="container-page py-14">
      <article className="prose-doc mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink-900">Terms of Service</h1>
        <p className="mt-2 text-sm text-ink-500">Last updated {new Date().getFullYear()}</p>

        <div className="my-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Draft for review.</strong> These terms are a placeholder pending review by an
          Australian solicitor. They are published so the service is not operating with nothing at
          all, not because they are finished.
        </div>

        <h2>1. Who we are</h2>
        <p>
          SiteSafe AI (&ldquo;we&rdquo;, &ldquo;us&rdquo;) provides software that generates draft
          workplace health and safety documentation. By creating an account you agree to these
          terms.
        </p>

        <h2>2. What the service does and does not do</h2>
        <p>
          The service produces <strong>draft documents for your review</strong>. It does not provide
          legal advice, safety advice, or professional engineering advice, and it does not discharge
          any duty you hold under work health and safety legislation.
        </p>
        <p>You remain solely responsible for:</p>
        <ul>
          <li>Reviewing every document before it is used or relied on;</li>
          <li>
            Consulting your workers as required under WHS legislation — software cannot do this for
            you;
          </li>
          <li>Ensuring the document reflects the actual conditions at your workplace;</li>
          <li>Having a competent person approve and sign the document;</li>
          <li>The health and safety of workers at your workplace.</li>
        </ul>

        <h2>3. Your account</h2>
        <p>
          You must provide accurate information, keep your credentials secure, and are responsible
          for activity under your account. You must be at least 18 and authorised to act for the
          business you register.
        </p>

        <h2>4. Acceptable use</h2>
        <p>You must not:</p>
        <ul>
          <li>Resell, sublicense or white-label the service without written agreement;</li>
          <li>Use automated means to extract the service&apos;s outputs in bulk;</li>
          <li>Attempt to circumvent usage limits, authentication or billing;</li>
          <li>Use the service to produce documentation you know to be false or misleading.</li>
        </ul>

        <h2>5. Fees</h2>
        <p>
          Subscription fees are charged in advance in Australian dollars and are inclusive of GST.
          You may cancel at any time; cancellation takes effect at the end of the current billing
          period and we do not refund partial periods except where required by law. We may change
          pricing on 30 days&apos; notice.
        </p>

        <h2>6. Your content</h2>
        <p>
          You retain ownership of the job descriptions and business details you enter and of the
          documents generated for you. You grant us the licence necessary to operate the service.
          We do not use your content to train AI models.
        </p>

        <h2>7. Availability</h2>
        <p>
          We aim for high availability but do not warrant uninterrupted service. The service depends
          on third-party providers and may be unavailable during maintenance or provider outages.
        </p>

        <h2>8. Australian Consumer Law</h2>
        <p>
          Nothing in these terms excludes, restricts or modifies any guarantee, right or remedy
          under the Australian Consumer Law that cannot lawfully be excluded. Where our liability
          can be limited, it is limited at our option to resupplying the service or paying the cost
          of resupply.
        </p>

        <h2>9. Limitation of liability</h2>
        <p>
          Subject to clause 8, and to the maximum extent permitted by law, our aggregate liability
          arising out of or in connection with the service is limited to the fees you paid us in the
          twelve months before the claim. We are not liable for indirect or consequential loss,
          loss of profits, or loss arising from your failure to review a generated document.
        </p>

        <h2>10. Termination</h2>
        <p>
          Either party may terminate at any time. We may suspend access for non-payment or breach.
          On termination you retain the ability to download documents already generated.
        </p>

        <h2>11. Governing law</h2>
        <p>
          These terms are governed by the laws of New South Wales, Australia, and the parties submit
          to the non-exclusive jurisdiction of its courts.
        </p>

        <h2>12. Contact</h2>
        <p>
          Questions about these terms:{' '}
          <a href="mailto:hello@sitesafeai.com.au" className="underline">
            hello@sitesafeai.com.au
          </a>
        </p>
      </article>
    </div>
  );
}
