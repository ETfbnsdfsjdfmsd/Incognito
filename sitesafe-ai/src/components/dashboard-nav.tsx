'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { FileText, Plus, CreditCard, Gift, Settings, Shield, LogOut, Menu, X } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/dashboard', label: 'Overview', icon: FileText, exact: true },
  { href: '/dashboard/new', label: 'New document', icon: Plus },
  { href: '/dashboard/documents', label: 'Library', icon: FileText },
  { href: '/dashboard/referrals', label: 'Refer & earn', icon: Gift },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardNav({ isAdmin, email }: { isAdmin: boolean; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = isAdmin
    ? [...LINKS, { href: '/admin', label: 'Admin', icon: Shield }]
    : LINKS;

  async function signOut() {
    await supabaseBrowser().auth.signOut();
    router.push('/');
    router.refresh();
  }

  const isActive = (link: (typeof LINKS)[number]) =>
    link.exact ? pathname === link.href : pathname.startsWith(link.href);

  return (
    <>
      <nav className="hidden items-center gap-1 lg:flex">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
              isActive(link) ? 'bg-ink-100 text-ink-900' : 'text-ink-600 hover:bg-ink-50',
            )}
          >
            <link.icon className="h-4 w-4" />
            {link.label}
          </Link>
        ))}
        <button
          onClick={signOut}
          className="ml-2 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink-500 hover:bg-ink-50"
          title={email}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </nav>

      <button className="p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu className="h-6 w-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink-900/50 lg:hidden" onClick={() => setOpen(false)}>
          <div
            className="absolute right-0 top-0 h-full w-72 bg-white p-4 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="truncate text-sm text-ink-500">{email}</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-3 font-semibold',
                    isActive(link) ? 'bg-ink-100 text-ink-900' : 'text-ink-700 hover:bg-ink-50',
                  )}
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              ))}
              <button
                onClick={signOut}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-3 font-semibold text-ink-600 hover:bg-ink-50"
              >
                <LogOut className="h-5 w-5" />
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
