'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

/**
 * Fires a pageview on every navigation. `sendBeacon` so an event still lands
 * when the visitor closes the tab immediately after clicking an ad — exactly
 * the visitor whose bounce we most need to measure.
 */
export function trackClient(name: string, props: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const payload = JSON.stringify({
    name,
    props,
    path: window.location.pathname,
    referrer: document.referrer || null,
    search: window.location.search,
  });

  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
    return;
  }
  void fetch('/api/track', {
    method: 'POST',
    body: payload,
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
  });
}

function Tracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    trackClient('pageview', { query: searchParams.toString() || null });
  }, [pathname, searchParams]);

  return null;
}

export function AnalyticsProvider() {
  return (
    <Suspense fallback={null}>
      <Tracker />
    </Suspense>
  );
}
