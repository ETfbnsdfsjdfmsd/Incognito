import { Resend } from 'resend';
import { serverEnv } from '@/lib/env';
import { supabaseAdmin } from '@/lib/supabase/server';
import { log } from '@/lib/logger';
import type { EmailTemplate } from '@/lib/email/templates';

let resend: Resend | null = null;

function client() {
  resend ??= new Resend(serverEnv().RESEND_API_KEY);
  return resend;
}

interface SendOptions {
  to: string;
  template: EmailTemplate;
  /** Stable key for this email type. Used to make sends idempotent so a cron
   *  retry cannot email the same person the same thing twice. */
  key: string;
  userId?: string;
  /** Transactional emails (receipts, password resets) ignore marketing opt-out. */
  transactional?: boolean;
}

export async function sendEmail({ to, template, key, userId, transactional }: SendOptions) {
  const db = supabaseAdmin();

  if (userId) {
    const { data: existing } = await db
      .from('email_log')
      .select('id')
      .eq('user_id', userId)
      .eq('template', key)
      .maybeSingle();
    if (existing) return { skipped: 'already_sent' as const };

    if (!transactional) {
      const { data: profile } = await db
        .from('profiles')
        .select('marketing_opt_in')
        .eq('id', userId)
        .single();
      if (profile && !profile.marketing_opt_in) return { skipped: 'opted_out' as const };
    }
  }

  try {
    const result = await client().emails.send({
      from: serverEnv().EMAIL_FROM,
      to,
      subject: template.subject,
      html: template.html,
    });

    await db.from('email_log').insert({
      user_id: userId ?? null,
      to_email: to,
      template: key,
      provider_id: result.data?.id ?? null,
    });

    return { sent: true as const, id: result.data?.id };
  } catch (error) {
    await log.error('email.send_failed', { template: key, userId, error: String(error) });
    return { skipped: 'error' as const };
  }
}
