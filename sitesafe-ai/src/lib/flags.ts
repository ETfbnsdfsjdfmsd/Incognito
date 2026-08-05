import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * Flags and experiments read from Postgres and cached for a minute. Deliberately
 * simple: a solo founder needs to turn a half-finished feature off from a SQL
 * console at 11pm, not learn a flag vendor's SDK.
 */

let flagCache: { value: Map<string, { enabled: boolean; rollout: number }>; at: number } | null =
  null;
const TTL_MS = 60_000;

async function loadFlags() {
  if (flagCache && Date.now() - flagCache.at < TTL_MS) return flagCache.value;

  const { data } = await supabaseAdmin()
    .from('feature_flags')
    .select('key, enabled, rollout_percentage');

  const map = new Map<string, { enabled: boolean; rollout: number }>();
  for (const row of data ?? []) {
    map.set(row.key, { enabled: row.enabled, rollout: row.rollout_percentage });
  }
  flagCache = { value: map, at: Date.now() };
  return map;
}

/** Stable 0–99 bucket from a string, so a given user always lands in the same
 *  bucket for a given flag rather than flickering between page loads. */
function bucket(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 100;
}

export async function isEnabled(key: string, seed?: string | null): Promise<boolean> {
  const flags = await loadFlags();
  const flag = flags.get(key);
  if (!flag || !flag.enabled) return false;
  if (flag.rollout >= 100) return true;
  if (!seed) return false;
  return bucket(`${key}:${seed}`) < flag.rollout;
}

export async function assignVariant(
  experimentKey: string,
  visitorId: string,
): Promise<string> {
  const db = supabaseAdmin();

  const { data: existing } = await db
    .from('experiment_assignments')
    .select('variant')
    .eq('experiment_key', experimentKey)
    .eq('visitor_id', visitorId)
    .maybeSingle();
  if (existing) return existing.variant;

  const { data: experiment } = await db
    .from('experiments')
    .select('variants, enabled')
    .eq('key', experimentKey)
    .maybeSingle();

  if (!experiment || !experiment.enabled || experiment.variants.length === 0) return 'control';

  const variant =
    experiment.variants[bucket(`${experimentKey}:${visitorId}`) % experiment.variants.length];

  await db
    .from('experiment_assignments')
    .insert({ experiment_key: experimentKey, visitor_id: visitorId, variant })
    .select()
    .maybeSingle();

  return variant;
}

export async function markConversion(experimentKey: string, visitorId: string) {
  await supabaseAdmin()
    .from('experiment_assignments')
    .update({ converted_at: new Date().toISOString() })
    .eq('experiment_key', experimentKey)
    .eq('visitor_id', visitorId)
    .is('converted_at', null);
}
