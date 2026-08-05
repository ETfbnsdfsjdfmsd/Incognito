import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ButtonLink, Card, Badge } from '@/components/ui';
import { SEO_PAGES, seoPageBySlug } from '@/lib/seo-pages';
import { TRIAL_DOCUMENTS } from '@/lib/plans';

export function generateStaticParams() {
  return SEO_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = seoPageBySlug(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: page.title, description: page.metaDescription },
  };
}

export default async function SeoLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = seoPageBySlug(slug);
  if (!page) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article>
        <header className="border-b border-ink-100 bg-ink-50 py-14">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <Badge tone="brand" className="mb-4">
                Australian WHS
              </Badge>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
                {page.h1}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ink-600">{page.intro}</p>
              <div className="mt-8">
                <ButtonLink href="/signup" size="lg">
                  Generate one for your job — free
                  <ArrowRight className="h-5 w-5" />
                </ButtonLink>
                <p className="mt-3 text-sm text-ink-500">
                  {TRIAL_DOCUMENTS} documents free. No credit card.
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="bg-white py-14">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-ink-900">
                Hazards this document has to address
              </h2>
              <p className="mb-8 text-ink-600">
                A control has to be something a person can carry out and a supervisor can verify.
                Compare these with what your current template says.
              </p>

              <div className="space-y-4">
                {page.hazards.map((item) => (
                  <Card key={item.hazard} className="border-ink-200">
                    <div className="flex gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-orange-600" />
                      <div>
                        <h3 className="font-bold text-ink-900">{item.hazard}</h3>
                        <div className="mt-2 flex gap-2.5">
                          <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
                          <p className="text-sm leading-relaxed text-ink-600">{item.control}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {page.highRiskCategories.length > 0 && (
                <div className="mt-12 rounded-xl border border-ink-200 bg-ink-50 p-6">
                  <h2 className="mb-3 text-lg font-extrabold text-ink-900">
                    High risk construction work commonly triggered by this trade
                  </h2>
                  <p className="mb-4 text-sm text-ink-600">
                    If any of these apply, a SWMS is mandatory under the WHS Regulations before work
                    starts.
                  </p>
                  <ul className="space-y-2">
                    {page.highRiskCategories.map((category) => (
                      <li key={category} className="flex gap-2.5 text-sm text-ink-700">
                        <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-brand-500" />
                        {category}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-12">
                <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-ink-900">
                  Common questions
                </h2>
                <dl className="space-y-6">
                  {page.faqs.map((faq) => (
                    <div key={faq.q} className="border-b border-ink-100 pb-6 last:border-0">
                      <dt className="font-bold text-ink-900">{faq.q}</dt>
                      <dd className="mt-2 leading-relaxed text-ink-600">{faq.a}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-12 rounded-xl bg-ink-900 p-8 text-white">
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Or skip the template entirely
                </h2>
                <p className="mt-3 leading-relaxed text-ink-300">
                  Describe your actual job in a couple of sentences and get a document written
                  around it, with your business details on it, in about ninety seconds.
                </p>
                <div className="mt-6">
                  <ButtonLink href="/signup" size="lg">
                    Try it free
                    <ArrowRight className="h-5 w-5" />
                  </ButtonLink>
                </div>
              </div>

              <nav className="mt-12 border-t border-ink-200 pt-8">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">
                  Related guides
                </h2>
                <div className="flex flex-wrap gap-2">
                  {SEO_PAGES.filter((other) => other.slug !== page.slug).map((other) => (
                    <Link
                      key={other.slug}
                      href={`/${other.slug}`}
                      className="rounded-full border border-ink-200 px-3.5 py-1.5 text-sm text-ink-700 hover:border-brand-500 hover:text-ink-900"
                    >
                      {other.footerLabel}
                    </Link>
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
