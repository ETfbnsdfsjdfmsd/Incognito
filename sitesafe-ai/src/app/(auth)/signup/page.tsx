import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { Card } from '@/components/ui';
import { TRIAL_DOCUMENTS } from '@/lib/plans';

export const metadata: Metadata = {
  title: 'Start free',
  description: `Create your SiteSafe AI account and generate ${TRIAL_DOCUMENTS} documents free. No credit card required.`,
  robots: { index: true, follow: true },
};

export default async function SignupPage() {
  const cookieStore = await cookies();
  const referralCode = cookieStore.get('ss_ref')?.value ?? null;

  return (
    <div className="w-full max-w-md">
      <Card>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          {TRIAL_DOCUMENTS} documents free. No credit card. Takes about thirty seconds.
        </p>

        {referralCode && (
          <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800">
            Referred by a mate — code {referralCode} applied.
          </p>
        )}

        <Suspense fallback={null}>
          <AuthForm mode="signup" referralCode={referralCode} />
        </Suspense>

        <p className="mt-5 text-center text-sm text-ink-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-ink-900 underline">
            Log in
          </Link>
        </p>
      </Card>

      <p className="mt-5 px-4 text-center text-xs leading-relaxed text-ink-500">
        By creating an account you agree to our{' '}
        <Link href="/terms" className="underline">
          Terms
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        . Documents are drafts for review by a competent person.
      </p>
    </div>
  );
}
