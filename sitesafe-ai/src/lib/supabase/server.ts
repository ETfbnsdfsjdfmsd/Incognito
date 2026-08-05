import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { clientEnv, serverEnv } from '@/lib/env';

/**
 * Request-scoped client that carries the caller's session. Every query it makes
 * is subject to RLS — this is what page and route handlers should use.
 */
export async function supabaseServer() {
  const cookieStore = await cookies();

  return createServerClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(items) {
          try {
            for (const { name, value, options } of items) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot set cookies. Session refresh is handled by
            // middleware, so this is safe to swallow.
          }
        },
      },
    },
  );
}

/**
 * Bypasses RLS. Only for trusted server contexts: Stripe webhooks, cron jobs,
 * and admin reporting. Never import this into anything that runs per-visitor
 * with user-supplied filters.
 */
export function supabaseAdmin() {
  return createClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv().SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function getSessionUser() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
