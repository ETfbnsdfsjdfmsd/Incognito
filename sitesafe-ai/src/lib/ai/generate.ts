import Anthropic from '@anthropic-ai/sdk';
import { serverEnv } from '@/lib/env';
import { AppError, log } from '@/lib/logger';
import { documentSchema } from '@/lib/ai/schema';
import { SYSTEM_PROMPT, buildUserPrompt, type PromptInput } from '@/lib/ai/prompt';
import type { DocumentContent } from '@/types/db';

let client: Anthropic | null = null;

function anthropic() {
  client ??= new Anthropic({ apiKey: serverEnv().ANTHROPIC_API_KEY });
  return client;
}

/** Claude Opus 5 list pricing, USD per million tokens. Used only for our own
 *  unit-economics reporting — it is never shown to a customer. */
const USD_PER_MTOK = { input: 5, output: 25 };
const USD_TO_AUD = 1.55;

function costCents(inputTokens: number, outputTokens: number): number {
  const usd =
    (inputTokens / 1_000_000) * USD_PER_MTOK.input +
    (outputTokens / 1_000_000) * USD_PER_MTOK.output;
  return Math.round(usd * USD_TO_AUD * 100);
}

export interface GenerationResult {
  content: DocumentContent;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costCents: number;
  durationMs: number;
}

/**
 * Generates a safety document.
 *
 * Streaming rather than a plain create: with adaptive thinking on and a large
 * max_tokens, a single request can run well past the SDK's non-streaming HTTP
 * timeout. We do not surface the token stream to the browser — the output is a
 * single JSON object, so a partial stream has nothing renderable in it.
 */
export async function generateDocument(input: PromptInput): Promise<GenerationResult> {
  const env = serverEnv();
  const started = Date.now();

  const params = {
    model: env.ANTHROPIC_MODEL,
    max_tokens: 32_000,
    // Effort is the main quality/cost dial for this product. `high` is the API
    // default and what the launch prompts were tuned against; sweep down to
    // `medium` only against a fixed set of jobs with a WHS reviewer scoring the
    // output, never on impression alone.
    output_config: {
      effort: 'high',
      format: { type: 'json_schema', schema: documentSchema },
    },
    // The system prompt is identical on every request, so caching it turns most
    // of our input cost into cache reads once volume picks up.
    system: [
      { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
    ],
    messages: [{ role: 'user', content: buildUserPrompt(input) }],
    // Safety classifiers occasionally decline benign construction-hazard text
    // (demolition, explosives, confined-space rescue are all legitimate SWMS
    // subject matter). Server-side fallback re-runs the request on Anthropic's
    // recommended substitute instead of handing the customer an error.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  };

  let message: Anthropic.Beta.Messages.BetaMessage;
  try {
    // The SDK's published types lag the beta `fallbacks` and structured-output
    // fields; the request shape itself is current.
    // @ts-expect-error -- beta fields not yet in the SDK's parameter types
    const stream = anthropic().beta.messages.stream(params);
    message = await stream.finalMessage();
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      throw new AppError(
        'We are generating a lot of documents right now. Try again in a minute.',
        429,
        'upstream_rate_limited',
      );
    }
    if (error instanceof Anthropic.APIConnectionError) {
      throw new AppError('Could not reach the AI service. Please try again.', 503, 'upstream_down');
    }
    await log.error('ai.request_failed', { error: String(error), type: input.type });
    throw new AppError('Document generation failed. Please try again.', 502, 'upstream_error');
  }

  if (message.stop_reason === 'refusal') {
    // `stop_details` is populated only on a refusal; the SDK's published types
    // do not carry it yet.
    const details = (message as { stop_details?: { category?: string | null } }).stop_details;
    await log.warn('ai.refused', { type: input.type, category: details?.category ?? null });
    throw new AppError(
      'We could not generate a document from that description. Try rewording it in terms of the work being performed, or contact support and we will prepare it manually.',
      422,
      'refused',
    );
  }

  if (message.stop_reason === 'max_tokens') {
    throw new AppError(
      'That job description produced a document longer than we can generate in one pass. Try splitting it into separate documents per work area.',
      422,
      'truncated',
    );
  }

  const text = message.content
    .filter((block): block is Anthropic.Beta.Messages.BetaTextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('');

  let content: DocumentContent;
  try {
    content = JSON.parse(text) as DocumentContent;
  } catch {
    await log.error('ai.unparseable_output', { type: input.type, sample: text.slice(0, 400) });
    throw new AppError('Document generation returned an unexpected format. Please try again.', 502);
  }

  if (!Array.isArray(content.activities) || content.activities.length === 0) {
    throw new AppError(
      'We could not identify any work steps in that description. Add a bit more detail about what the job involves.',
      422,
      'insufficient_input',
    );
  }

  const inputTokens = message.usage.input_tokens + (message.usage.cache_read_input_tokens ?? 0);
  const outputTokens = message.usage.output_tokens;

  return {
    content,
    model: message.model,
    inputTokens,
    outputTokens,
    costCents: costCents(inputTokens, outputTokens),
    durationMs: Date.now() - started,
  };
}
