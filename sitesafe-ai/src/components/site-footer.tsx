import Link from 'next/link';
import { HardHat } from 'lucide-react';
import { SEO_PAGES } from '@/lib/seo-pages';

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-200 bg-ink-50">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 font-bold text-ink-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500">
                <HardHat className="h-4 w-4 text-ink-900" />
              </span>
              SiteSafe AI
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Site safety documents for Australian trades, without the Word template.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink-900">Product</h3>
            <ul className="space-y-2 text-sm text-ink-600">
              <li>
                <Link href="/pricing" className="hover:text-ink-900">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-ink-900">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-ink-900">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-ink-900">
                  Start free
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink-900">By trade</h3>
            <ul className="space-y-2 text-sm text-ink-600">
              {SEO_PAGES.slice(0, 6).map((page) => (
                <li key={page.slug}>
                  <Link href={`/${page.slug}`} className="hover:text-ink-900">
                    {page.footerLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink-900">Company</h3>
            <ul className="space-y-2 text-sm text-ink-600">
              <li>
                <Link href="/terms" className="hover:text-ink-900">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ink-900">
                  Privacy
                </Link>
              </li>
              <li>
                <a href="mailto:hello@sitesafeai.com.au" className="hover:text-ink-900">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-ink-200 pt-6 text-xs leading-relaxed text-ink-500">
          <p className="mb-2">
            <strong>Important:</strong> SiteSafe AI produces draft safety documentation to be
            reviewed, adjusted and approved by a competent person at your business. It is not legal
            advice, safety advice, or a substitute for consultation with your workers as required
            under WHS legislation. You remain responsible for the safety of your workplace.
          </p>
          <p>© {new Date().getFullYear()} SiteSafe AI. Made in Australia.</p>
        </div>
      </div>
    </footer>
  );
}
