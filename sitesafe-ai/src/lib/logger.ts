import { supabaseAdmin } from '@/lib/supabase/server';

type Level = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  userId?: string;
  [key: string]: unknown;
}

const REDACT = /^(password|token|secret|key|authorization|apiKey|card)/i;

function redact(context: LogContext): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(context).map(([k, v]) => [k, REDACT.test(k) ? '[redacted]' : v]),
  );
}

/**
 * Console for local development and the Vercel log drain; `app_logs` for anything
 * an operator needs to find later without SSH-ing into a log viewer. Persisting
 * is best-effort — a logging failure must never take down the request that
 * triggered it.
 */
async function write(level: Level, event: string, context: LogContext = {}) {
  const { userId, ...rest } = context;
  const safe = redact(rest);
  const line = JSON.stringify({ level, event, userId, ...safe, at: new Date().toISOString() });

  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);

  if (level === 'debug') return;

  try {
    await supabaseAdmin()
      .from('app_logs')
      .insert({ level, event, user_id: userId ?? null, context: safe });
  } catch {
    // Swallow — see above.
  }
}

export const log = {
  debug: (event: string, ctx?: LogContext) => write('debug', event, ctx),
  info: (event: string, ctx?: LogContext) => write('info', event, ctx),
  warn: (event: string, ctx?: LogContext) => write('warn', event, ctx),
  error: (event: string, ctx?: LogContext) => write('error', event, ctx),
};

/** Errors that are safe to show a user, as opposed to a stack trace. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status = 400,
    readonly code = 'bad_request',
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return { body: { error: error.message, code: error.code }, status: error.status };
  }
  return {
    body: { error: 'Something went wrong on our end. Please try again.', code: 'internal' },
    status: 500,
  };
}
