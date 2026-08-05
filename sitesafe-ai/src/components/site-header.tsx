'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, HardHat } from 'lucide-react';
import { ButtonLink } from '@/components/ui';

const NAV = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/swms-template', label: 'SWMS' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/faq', label: 'FAQ' },
  { href: '/blog', label: 'Blog' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-ink-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-500">
            <HardHat className="h-5 w-5 text-ink-900" />
          </span>
          <span className="text-lg tracking-tight">SiteSafe AI</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-600 hover:text-ink-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="text-sm font-semibold text-ink-700 hover:text-ink-900">
            Log in
          </Link>
          <ButtonLink href="/signup" size="sm">
            Start free
          </ButtonLink>
        </div>

        <button
          className="p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink-100 bg-white md:hidden">
          <div className="container-page space-y-1 py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2 py-2.5 font-medium text-ink-700 hover:bg-ink-50"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-3">
              <ButtonLink href="/login" variant="ghost" className="flex-1">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" className="flex-1">
                Start free
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
