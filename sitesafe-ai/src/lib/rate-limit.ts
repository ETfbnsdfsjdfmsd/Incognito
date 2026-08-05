import { supabaseAdmin } from '@/lib/supabase/server';
import { AppError } from '@/lib/logger';

/**
 * Fixed-window limiter backed by Postgres. Chosen over Redis deliberately: at
 * the traffic this product will see in its first year, an extra paid dependency
 * costs more than the precision it buys.
 */
export async function rateLimit(
  key: string,
  { limit, windowSeconds }: { limit: number; windowSeconds: number },
) {
  const now = Date.now();
  const windowStart = new Date(Math.floor(now / (windowSeconds * 1000)) * windowSeconds * 1000);
  const db = supabaseAdmin();

  const { data, error } = await db
    .from('rate_limits')
    .upsert(
      { bucket: key, window_start: windowStart.toISOString(), count: 1 },
      { onConflict: 'bucket,window_start', ignoreDuplicates: false },
    )
    .select('count')
    .single();

  // Upsert cannot atomically increment, so read-modify-write the existing row.
  // A small race here can let one extra request through, which is acceptable for
  // abuse prevention (the hard quota check is enforced separately and exactly).
  if (!error && data && data.count >= 1) {
    const { data: updated } = await db
      .from('rate_limits')
      .select('count')
      .eq('bucket', key)
      .eq('window_start', windowStart.toISOString())
      .single();

    const current = updated?.count ?? 1;
    if (current > limit) {
      throw new AppError(
        'You are doing that too quickly. Wait a moment and try again.',
        429,
        'rate_limited',
      );
    }
    await db
      .from('rate_limits')
      .update({ count: current + 1 })
      .eq('bucket', key)
      .eq('window_start', windowStart.toISOString());
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() ?? 'unknown';
}
