import { ThinkingLevel } from '@google/genai';

export const DEFAULT_TEXT_MODEL_CHAIN = [
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.1-pro-preview',
  'gemini-3-pro-preview',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-12-2025',
  'gemini-2.5-flash-preview-09-2025',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash-lite-preview-09-2025',
] as const;

export const FAST_PRODUCER_MODEL_CHAIN = [
  'gemini-helium',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-12-2025',
  'gemini-2.5-flash-preview-09-2025',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash-lite-preview-09-2025',
  'gemini-3.1-pro-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-pro',
] as const;

export const PRODUCER_DIRECTOR_MODEL_CHAIN = [
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.1-pro-preview',
  'gemini-3-pro-preview',
  'gemini-3-flash-preview',
  'gemini-2.5-pro',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-flash-preview-12-2025',
  'gemini-2.5-flash-preview-09-2025',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash-lite-preview-09-2025',
] as const;

export const DEFAULT_TTS_MODEL_CHAIN = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
] as const;

export interface GeminiVoiceOption {
  value: string;
  label: string;
  toneHint: string;
}

export const GEMINI_TTS_VOICES: readonly GeminiVoiceOption[] = [
  { value: 'Kore', label: 'كوري — هادئ وواضح', toneHint: 'متزن للحكايات' },
  { value: 'Puck', label: 'باك — كوميدي نشيط', toneHint: 'سريع ومبهج' },
  { value: 'Charon', label: 'شارون — عميق درامي', toneHint: 'ملحمي وأساطير' },
  { value: 'Fenrir', label: 'فنرير — حماسي قوي', toneHint: 'أكشن وعمالقة' },
  { value: 'Zephyr', label: 'زيفير — ناعم وعصري', toneHint: 'مناسب للقصص الخفيفة' },
  { value: 'Aoede', label: 'أويدي — راوية قصصية', toneHint: 'دافئ وحكواتي' },
  { value: 'Leda', label: 'ليدا — شبابي حيوي', toneHint: 'صوت أميرة / مغامرة' },
  { value: 'Orus', label: 'أوروس — رزين ومقنع', toneHint: 'تاريخ وفراعنة' },
  { value: 'Autonoe', label: 'أوتونوي — مشرق ولطيف', toneHint: 'مغامرات عائلية' },
  { value: 'Schedar', label: 'شيدار — متأمل وعميق', toneHint: 'غموض وتشويق' },
  { value: 'Sulafat', label: 'سولافات — دافئ ومعبّر', toneHint: 'حكايات طويلة' },
  { value: 'Iapetus', label: 'إيابيتوس — رخيم وقوي', toneHint: 'ملوك وأهرامات' },
  { value: 'Achernar', label: 'أشيرنار — نقي وناعم', toneHint: 'سرد هادئ وواضح' },
  { value: 'Achird', label: 'أشيرد — ودود وقريب', toneHint: 'كوميديا يومية' },
  { value: 'Algenib', label: 'ألجنيب — خشن ومميز', toneHint: 'وحوش ومغامرات' },
  { value: 'Algieba', label: 'ألجيبا — سلس وجذاب', toneHint: 'حكايات مسلسلة' },
  { value: 'Alnilam', label: 'ألنيلام — حازم وواثق', toneHint: 'معارك وقادة' },
  { value: 'Callirrhoe', label: 'كاليروي — مريح ومرن', toneHint: 'قصص اجتماعية' },
  { value: 'Despina', label: 'ديسبينا — انسيابي ولطيف', toneHint: 'حكايات خيالية' },
  { value: 'Erinome', label: 'إرينومي — صافي ومتزن', toneHint: 'مقارنات وشرح' },
  { value: 'Gacrux', label: 'جاكروكس — ناضج ووقور', toneHint: 'حكم وأجداد' },
  { value: 'Laomedeia', label: 'لاوميديا — مبتهج وحيوي', toneHint: 'ريلز سريعة' },
  { value: 'Rasalgethi', label: 'راسالجيتي — إخباري شيق', toneHint: 'ألغاز وتحقيق' },
  { value: 'Sadachbia', label: 'ساداخبيا — مفعم بالحيوية', toneHint: 'مفاجآت وتحديات' },
] as const;

export const TTS_FALLBACK_VOICES = [
  'Kore',
  'Puck',
  'Zephyr',
  'Orus',
  'Aoede',
  'Charon',
] as const;

const DEPRECATED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

export interface ClassifiedGeminiError {
  status: number;
  message: string;
  shouldFallback: boolean;
  isQuota: boolean;
  isAuthError: boolean;
  retryAfterMs?: number;
}

export function resolveModelChain(
  defaultChain: readonly string[],
  envOverride?: string
): string[] {
  if (envOverride && envOverride.trim()) {
    const custom = envOverride
      .split(',')
      .map((s) => s.trim())
      .filter((m) => m.length > 0 && !DEPRECATED_MODELS.has(m));
    if (custom.length > 0) {
      return Array.from(new Set([...custom, ...defaultChain]));
    }
  }
  return [...defaultChain];
}

export function extractRetryAfterMs(message: string): number | undefined {
  // Match patterns like "retryDelay":"42s" or "retry in 30.5s" or "Please retry in 15s"
  const secMatch =
    message.match(/retryDelay["']?\s*:\s*["']?([\d.]+)s/i) ||
    message.match(/retry\s+in\s+([\d.]+)\s*s/i);
  if (secMatch) {
    const sec = Number.parseFloat(secMatch[1]);
    if (Number.isFinite(sec) && sec > 0) {
      return Math.min(180_000, Math.max(5_000, Math.round(sec * 1000)));
    }
  }
  return undefined;
}

export function classifyGeminiError(err: unknown): ClassifiedGeminiError {
  const errObj = (typeof err === 'object' && err !== null ? err : {}) as {
    status?: number;
    code?: number;
    message?: string;
  };
  const message =
    err instanceof Error
      ? err.message
      : typeof errObj.message === 'string'
        ? errObj.message
        : String(err);

  const upper = message.toUpperCase();
  const explicitStatus =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof errObj.code === 'number'
        ? errObj.code
        : undefined;

  const isAuthError =
    explicitStatus === 401 ||
    explicitStatus === 403 ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('GEMINI_API_KEY');

  if (isAuthError) {
    return {
      status: explicitStatus === 401 ? 401 : message.includes('GEMINI_API_KEY') ? 400 : 403,
      message,
      shouldFallback: false,
      isQuota: false,
      isAuthError: true,
    };
  }

  const isQuota =
    explicitStatus === 429 ||
    upper.includes('429') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('QUOTA') ||
    upper.includes('RATE LIMIT') ||
    upper.includes('TOO MANY REQUESTS');

  if (isQuota) {
    return {
      status: 429,
      message,
      shouldFallback: true,
      isQuota: true,
      isAuthError: false,
      retryAfterMs: extractRetryAfterMs(message) ?? 60_000,
    };
  }

  const isModelNotFoundOrUnsupported =
    explicitStatus === 404 ||
    explicitStatus === 400 ||
    upper.includes('NOT_FOUND') ||
    upper.includes('MODEL_NOT_FOUND') ||
    upper.includes('INVALID_ARGUMENT') ||
    (upper.includes('404') && upper.includes('MODEL'));

  if (isModelNotFoundOrUnsupported) {
    return {
      status: 404,
      message,
      shouldFallback: true,
      isQuota: false,
      isAuthError: false,
    };
  }

  const isTransient =
    explicitStatus === 500 ||
    explicitStatus === 502 ||
    explicitStatus === 503 ||
    explicitStatus === 504 ||
    upper.includes('503') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('OVERLOADED') ||
    upper.includes('DEADLINE_EXCEEDED') ||
    upper.includes('ECONNRESET') ||
    upper.includes('ETIMEDOUT') ||
    upper.includes('FETCH FAILED') ||
    upper.includes('INTERNAL');

  if (isTransient) {
    return {
      status: explicitStatus && explicitStatus >= 500 ? explicitStatus : 503,
      message,
      shouldFallback: true,
      isQuota: false,
      isAuthError: false,
    };
  }

  const isMalformedOutput =
    err instanceof SyntaxError ||
    err instanceof TypeError ||
    upper.includes('EMPTY_MODEL_RESPONSE') ||
    upper.includes('UNRECOVERABLE_JSON') ||
    upper.includes('UNEXPECTED END OF JSON') ||
    upper.includes('UNEXPECTED TOKEN');

  if (isMalformedOutput) {
    return {
      status: 502,
      message,
      shouldFallback: true,
      isQuota: false,
      isAuthError: false,
    };
  }

  return {
    status: explicitStatus && explicitStatus >= 400 ? explicitStatus : 500,
    message,
    shouldFallback: false,
    isQuota: false,
    isAuthError: false,
  };
}

export class ModelHealthTracker {
  private cooldownUntil = new Map<string, number>();

  markRateLimited(model: string, retryAfterMs = 60_000, now = Date.now()): void {
    const until = now + Math.max(1_000, retryAfterMs);
    const prev = this.cooldownUntil.get(model) ?? 0;
    if (until > prev) {
      this.cooldownUntil.set(model, until);
    }
  }

  markSuccess(model: string): void {
    this.cooldownUntil.delete(model);
  }

  isCoolingDown(model: string, now = Date.now()): boolean {
    const until = this.cooldownUntil.get(model);
    if (!until) return false;
    if (now >= until) {
      this.cooldownUntil.delete(model);
      return false;
    }
    return true;
  }

  /**
   * Orders models by priority (strongest first), prioritizing healthy models first.
   * If all models are currently cooling down, keeps the ones whose cooldown expires soonest
   * as a final fallback so requests still recover cleanly.
   */
  getOrderedCandidates(chain: readonly string[], now = Date.now()): string[] {
    const healthy: string[] = [];
    const cooling: Array<{ model: string; until: number }> = [];

    for (const model of chain) {
      const until = this.cooldownUntil.get(model);
      if (!until || now >= until) {
        if (until) this.cooldownUntil.delete(model);
        healthy.push(model);
      } else {
        cooling.push({ model, until });
      }
    }

    cooling.sort((a, b) => a.until - b.until);
    return [...healthy, ...cooling.map((c) => c.model)];
  }

  reset(): void {
    this.cooldownUntil.clear();
  }
}

export const sharedModelTracker = new ModelHealthTracker();

export interface ThinkingAwareConfig {
  thinkingConfig?: { thinkingLevel: ThinkingLevel };
  temperature?: number;
  topP?: number;
  topK?: number;
  candidateCount?: number;
  [key: string]: unknown;
}

/**
 * Adapts GenerateContent config per model capability rules:
 * - Gemini 4 models (and gemini-helium) disallow deprecated sampling params
 *   (temperature/topP/topK/candidateCount); gemini-helium supports MINIMAL/LOW/MEDIUM/HIGH.
 * - gemini-3.5-flash-lite & gemini-3.1-flash-lite prefer ThinkingLevel.MINIMAL.
 */
export function adaptConfigForModel<T extends ThinkingAwareConfig>(
  model: string,
  baseConfig: T
): T {
  const next: ThinkingAwareConfig = { ...baseConfig };

  if (model === 'gemini-helium' || model.startsWith('gemini-4-')) {
    delete next.temperature;
    delete next.topP;
    delete next.topK;
    delete next.candidateCount;
    if (!next.thinkingConfig) {
      next.thinkingConfig = {
        thinkingLevel: model === 'gemini-helium' ? ThinkingLevel.LOW : ThinkingLevel.LOW,
      };
    } else if (model !== 'gemini-helium' && next.thinkingConfig.thinkingLevel === ThinkingLevel.MINIMAL) {
      next.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }
  } else if (
    model === 'gemini-3.5-flash-lite' ||
    model === 'gemini-3.1-flash-lite' ||
    model === 'gemini-3.1-flash-lite-preview'
  ) {
    const reqLevel = next.thinkingConfig?.thinkingLevel;
    next.thinkingConfig = {
      thinkingLevel: reqLevel === ThinkingLevel.MEDIUM ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
    };
  } else if (model.startsWith('gemini-3.1-pro') || model.startsWith('gemini-3-pro')) {
    const reqLevel = next.thinkingConfig?.thinkingLevel;
    next.thinkingConfig = {
      thinkingLevel:
        reqLevel === ThinkingLevel.MEDIUM || reqLevel === ThinkingLevel.HIGH
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW,
    };
  } else if (model.startsWith('gemini-3')) {
    const reqLevel = next.thinkingConfig?.thinkingLevel;
    next.thinkingConfig = {
      thinkingLevel: reqLevel === ThinkingLevel.MEDIUM ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
    };
  } else if (model.startsWith('gemini-2.5-')) {
    // thinkingLevel is only supported on Gemini 3 and Gemini 4 series models
    delete next.thinkingConfig;
  }

  return next as T;
}

export function buildTtsContentsForModel(
  model: string,
  cleanedText: string,
  style: string
) {
  if (model.startsWith('gemini-3.8-')) {
    return [
      {
        role: 'user',
        parts: [
          {
            text: cleanedText,
            speechMetadata: { style },
          },
        ],
      },
    ];
  }

  return [
    {
      role: 'user',
      parts: [
        {
          text: style ? `${style}: ${cleanedText}` : cleanedText,
        },
      ],
    },
  ];
}

export class AllModelsExhaustedError extends Error {
  status: number;
  attemptedModels: string[];

  constructor(message: string, status: number, attemptedModels: string[]) {
    super(message);
    this.name = 'AllModelsExhaustedError';
    this.status = status;
    this.attemptedModels = attemptedModels;
  }
}

export interface FallbackRunResult<T> {
  result: T;
  modelUsed: string;
  fallbackUsed: boolean;
  attemptedModels: string[];
}

async function runWithOptionalTimeout<T>(
  promise: Promise<T>,
  timeoutMs?: number
): Promise<T> {
  if (!timeoutMs || timeoutMs <= 0) return promise;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`DEADLINE_EXCEEDED: model request timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function generateWithModelFallback<T>(
  chain: readonly string[],
  runner: (model: string) => Promise<T>,
  options?: {
    tracker?: ModelHealthTracker;
    nowFn?: () => number;
    sleepFn?: (ms: number) => Promise<void>;
    timeoutMs?: number;
    maxAttempts?: number;
    onFallback?: (fromModel: string, toModel: string | null, reason: ClassifiedGeminiError) => void;
  }
): Promise<FallbackRunResult<T>> {
  const tracker = options?.tracker ?? sharedModelTracker;
  const nowFn = options?.nowFn ?? (() => Date.now());
  const sleepFn =
    options?.sleepFn ??
    ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  const ordered = tracker.getOrderedCandidates(chain, nowFn());
  const candidates =
    options?.maxAttempts && options.maxAttempts > 0
      ? ordered.slice(0, options.maxAttempts)
      : ordered;
  const attemptedModels: string[] = [];
  let lastClassified: ClassifiedGeminiError | null = null;
  let allQuota = true;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    attemptedModels.push(model);

    try {
      const result = await runWithOptionalTimeout(runner(model), options?.timeoutMs);
      tracker.markSuccess(model);
      return {
        result,
        modelUsed: model,
        fallbackUsed: i > 0 || model !== chain[0],
        attemptedModels,
      };
    } catch (err) {
      const classified = classifyGeminiError(err);
      lastClassified = classified;

      if (!classified.isQuota) {
        allQuota = false;
      }

      if (classified.isAuthError || !classified.shouldFallback) {
        throw err;
      }

      if (classified.isQuota) {
        tracker.markRateLimited(model, classified.retryAfterMs ?? 60_000, nowFn());
      } else if (classified.status === 404) {
        // Model unavailable/unsupported on this key/endpoint: avoid retrying every few seconds
        tracker.markRateLimited(model, 300_000, nowFn());
      } else {
        // Transient/timeout/malformed error: keep off hot path for 60s so next request stays fast
        tracker.markRateLimited(model, 60_000, nowFn());
      }

      const nextModel = candidates[i + 1] ?? null;
      options?.onFallback?.(model, nextModel, classified);

      if (nextModel && !classified.isQuota) {
        await sleepFn(40);
      }
    }
  }

  const finalStatus = allQuota ? 429 : (lastClassified?.status ?? 503);
  throw new AllModelsExhaustedError(
    lastClassified?.message || 'All Gemini models in fallback chain failed.',
    finalStatus,
    attemptedModels
  );
}
