import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Log in',
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <Card>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">Welcome back</h1>
        <p className="mt-2 text-sm text-ink-600">Log in to your document library.</p>

        <Suspense fallback={null}>
          <AuthForm mode="login" />
        </Suspense>

        <p className="mt-5 text-center text-sm text-ink-600">
          No account yet?{' '}
          <Link href="/signup" className="font-semibold text-ink-900 underline">
            Start free
          </Link>
        </p>
      </Card>
    </div>
  );
}
