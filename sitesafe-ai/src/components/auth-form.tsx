'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button, Input, Label, Alert } from '@/components/ui';
import { supabaseBrowser } from '@/lib/supabase/client';
import { trackClient } from '@/components/analytics-provider';

export function AuthForm({
  mode,
  referralCode,
}: {
  mode: 'login' | 'signup';
  referralCode?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const next = searchParams.get('next') ?? '/dashboard';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email'));
    const password = String(form.get('password'));
    const fullName = form.get('full_name') ? String(form.get('full_name')) : undefined;
    const supabase = supabaseBrowser();

    try {
      if (mode === 'signup') {
        trackClient('signup_started');
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            // Consumed by the handle_new_user trigger to provision the profile
            // and attribute the referral in a single transaction.
            data: { full_name: fullName, referral_code: referralCode ?? undefined },
          },
        });
        if (signUpError) throw signUpError;
        trackClient('signup_completed');
        router.push('/dashboard/onboarding');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        router.push(next);
      }
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Something went wrong.';
      // Supabase returns this for both a wrong password and an unknown email —
      // rewrite it so the copy matches what the user can actually do about it.
      setError(
        message.includes('Invalid login credentials')
          ? 'That email and password combination did not work.'
          : message,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      {mode === 'signup' && (
        <div>
          <Label htmlFor="full_name">Your name</Label>
          <Input id="full_name" name="full_name" autoComplete="name" placeholder="Dave Marsh" />
        </div>
      )}

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@yourtrade.com.au"
        />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          placeholder={mode === 'signup' ? 'At least 8 characters' : ''}
        />
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      <Button type="submit" disabled={loading} className="w-full" size="lg">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {mode === 'signup' ? 'Create account' : 'Log in'}
      </Button>
    </form>
  );
}
