export interface ParsedGeminiError {
  status: number;
  code: string;
  message: string;
  isTransient: boolean;
}

function extractRawErrorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  try {
    return JSON.stringify(err);
  } catch {
    return 'Unknown Gemini API error.';
  }
}

/**
 * Extracts a clean, user-friendly error message and HTTP status from @google/genai errors,
 * including raw JSON strings like {"error":{"code":503,"message":"...","status":"UNAVAILABLE"}}.
 */
export function parseGeminiApiError(err: unknown): ParsedGeminiError {
  const raw = extractRawErrorText(err);
  let status = 500;
  let code = 'INTERNAL';
  let message = raw;

  // Try parsing embedded JSON payload from SDK error messages
  const jsonStart = raw.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
        code?: number;
        message?: string;
        status?: string;
      };
      const inner = parsed.error ?? parsed;
      if (typeof inner.code === 'number') status = inner.code;
      if (typeof inner.status === 'string') code = inner.status;
      if (typeof inner.message === 'string' && inner.message.trim()) {
        message = inner.message.trim();
      }
    } catch {
      // Not valid JSON; keep raw string
    }
  }

  // Also check explicit status property on SDK error objects
  if (
    err &&
    typeof err === 'object' &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
  ) {
    status = (err as { status: number }).status;
  }

  const lower = `${code} ${message} ${raw}`.toLowerCase();

  if (lower.includes('gemini_api_key')) {
    return {
      status: 503,
      code: 'API_KEY_MISSING',
      message,
      isTransient: false,
    };
  }

  if (
    status === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return {
      status: status === 400 ? 400 : 403,
      code: 'API_KEY_INVALID',
      message:
        'Gemini API key was rejected. Please verify your API key in Settings > Secrets.',
      isTransient: false,
    };
  }

  if (
    status === 503 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed')
  ) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      message:
        'The AI model is temporarily experiencing high demand. We retried automatically and tried the backup model—please click Try Again in a few seconds.',
      isTransient: true,
    };
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Gemini API rate limit or quota was reached. Please wait a moment and try again, or check your key quota in Settings > Secrets.',
      isTransient: true,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code,
    message: message || 'The AI request could not be completed. Please try again.',
    isTransient: status >= 500,
  };
}

export interface RetryFallbackOptions {
  /** Number of attempts per model before advancing to the next fallback model */
  attemptsPerModel?: number;
  /** Base backoff delay in ms (doubles on subsequent attempts) */
  baseDelayMs?: number;
  /** Optional custom sleep function (injectable for fast unit tests) */
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Runs an async Gemini SDK call across an ordered list of candidate models with
 * exponential-backoff retries on transient 503/429/network spikes.
 */
export async function callWithModelFallback<T>(
  models: readonly string[],
  invoke: (model: string, attempt: number) => Promise<T>,
  options: RetryFallbackOptions = {}
): Promise<{ result: T; modelUsed: string }> {
  const attemptsPerModel = Math.max(1, options.attemptsPerModel ?? 2);
  const baseDelayMs = options.baseDelayMs ?? 900;
  const sleepFn = options.sleep ?? defaultSleep;

  let lastError: unknown = new Error('No Gemini models configured.');

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    for (let attempt = 1; attempt <= attemptsPerModel; attempt++) {
      try {
        const result = await invoke(model, attempt);
        return { result, modelUsed: model };
      } catch (err: unknown) {
        lastError = err;
        const parsed = parseGeminiApiError(err);

        // Immediately stop on non-transient errors (e.g., invalid/missing API key, 400 bad request)
        if (!parsed.isTransient) {
          throw err;
        }

        const hasMoreAttemptsThisModel = attempt < attemptsPerModel;
        const hasFallbackModel = mIdx < models.length - 1;

        if (hasMoreAttemptsThisModel) {
          const jitter = Math.round(Math.random() * 200);
          await sleepFn(baseDelayMs * Math.pow(2, attempt - 1) + jitter);
        } else if (hasFallbackModel) {
          // Brief pause before failing over to the backup model
          await sleepFn(Math.min(400, baseDelayMs));
        }
      }
    }
  }

  throw lastError;
}
