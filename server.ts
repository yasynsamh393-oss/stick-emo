import 'dotenv/config';
import express from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import http from 'http';
import fs from 'fs';
import { createRequire } from 'module';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import {
  calculateWordBudget,
  countWords,
  estimateNarrationSeconds,
  getWordlessShotRange,
  buildSpeechSegmentsFromSilences,
  mapLinesToSegments,
} from './src/engine/timing.ts';
import { renderSfxMix, encodeStereoWav } from './src/engine/sfxEngine.ts';
import { unpackJpegFramesBinary } from './src/engine/binaryFrames.ts';
import {
  CHARACTER_TEMPLATES,
  PROP_CATALOG,
  SET_CATALOG,
  SYMPTOM_PRESETS,
} from './src/engine/catalog.ts';
import {
  normalizeAiProduceResponse,
  sanitizeIdeaToCatalog,
} from './src/engine/aiContinuity.ts';
import {
  buildIdeaGenerationRulebookPrompt,
  buildIdeaSystemInstruction,
  buildProduceRulebookPrompt,
  buildProduceSystemInstruction,
  buildScriptSystemInstruction,
} from './src/engine/sceneRules.ts';
import {
  extractAndRepairJson,
  unwrapIdeasArray,
  validateProducePayload,
  validateScriptPayload,
} from './src/engine/aiResponseParser.ts';
import {
  AllModelsExhaustedError,
  DEFAULT_TTS_MODEL_CHAIN,
  FAST_PRODUCER_MODEL_CHAIN,
  GEMINI_TTS_VOICES,
  PRODUCER_DIRECTOR_MODEL_CHAIN,
  TTS_FALLBACK_VOICES,
  adaptConfigForModel,
  buildTtsContentsForModel,
  generateWithModelFallback,
  resolveModelChain,
} from './src/engine/geminiFallback.ts';
import {
  splitTextIntoTtsChunks,
  stitchWavChunks,
} from './src/engine/wavUtils.ts';
import type {
  AmbientTone,
  AspectRatio,
  IdeaConstraints,
  LineTiming,
  ReelMode,
  SetType,
  SfxCue,
  VideoFormat,
} from './src/types/stickman.ts';

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);

function collectBinaryCandidates(
  pkgNames: string[],
  systemPaths: string[],
  fallbackCmd: string
): string[] {
  const candidates: string[] = [];
  for (const pkgName of pkgNames) {
    try {
      const loaded = require(pkgName) as string | { path?: string } | undefined;
      const candidate = typeof loaded === 'string' ? loaded : loaded?.path;
      if (candidate && fs.existsSync(candidate)) {
        try {
          fs.chmodSync(candidate, 0o755);
        } catch {
          // ignore if filesystem is read-only
        }
        candidates.push(candidate);
      }
    } catch {
      // try next package candidate
    }
  }
  for (const sysPath of systemPaths) {
    try {
      if (fs.existsSync(sysPath) && !candidates.includes(sysPath)) {
        candidates.push(sysPath);
      }
    } catch {
      // ignore
    }
  }
  if (!candidates.includes(fallbackCmd)) {
    candidates.push(fallbackCmd);
  }
  return candidates;
}

const FFMPEG_CANDIDATES = collectBinaryCandidates(
  ['ffmpeg-static', '@ffmpeg-installer/ffmpeg'],
  ['/usr/bin/ffmpeg', '/usr/local/bin/ffmpeg'],
  'ffmpeg'
);
const FFPROBE_CANDIDATES = collectBinaryCandidates(
  ['ffprobe-static', '@ffprobe-installer/ffprobe'],
  ['/usr/bin/ffprobe', '/usr/local/bin/ffprobe'],
  'ffprobe'
);

let workingFfmpegBin: string | null = null;
let ffmpegHealthyCache: boolean | null = null;

async function isFfmpegAvailable(): Promise<boolean> {
  if (ffmpegHealthyCache !== null) return ffmpegHealthyCache;
  for (const bin of FFMPEG_CANDIDATES) {
    try {
      await execFileAsync(bin, ['-version'], { maxBuffer: 1024 * 1024 });
      workingFfmpegBin = bin;
      ffmpegHealthyCache = true;
      return true;
    } catch {
      // try next candidate
    }
  }
  ffmpegHealthyCache = false;
  return false;
}

function isFfmpegMissingErr(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException)?.code;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    code === 'FFMPEG_UNAVAILABLE' ||
    code === 'ENOENT' ||
    code === 'EACCES' ||
    /ffmpeg|ffprobe|ENOENT/i.test(msg)
  );
}

async function execCandidateBinary(candidates: string[], preferred: string | null, args: string[]) {
  const ordered = preferred
    ? [preferred, ...candidates.filter((c) => c !== preferred)]
    : candidates;
  let lastErr: unknown;
  for (const bin of ordered) {
    try {
      if (bin.startsWith('/') && fs.existsSync(bin)) {
        try {
          fs.chmodSync(bin, 0o755);
        } catch {
          // ignore read-only fs
        }
      }
      return await execFileAsync(bin, args, { maxBuffer: 24 * 1024 * 1024 });
    } catch (err: unknown) {
      lastErr = err;
      const code = (err as NodeJS.ErrnoException)?.code;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        code === 'ENOENT' ||
        code === 'EACCES' ||
        code === 'EPERM' ||
        /ENOENT|EACCES|spawn .*ffmpeg|spawn .*ffprobe|not found/i.test(msg)
      ) {
        continue;
      }
      throw err;
    }
  }
  const missingErr = new Error(
    lastErr instanceof Error ? lastErr.message : 'FFmpeg/FFprobe binary unavailable'
  ) as NodeJS.ErrnoException;
  missingErr.code = 'FFMPEG_UNAVAILABLE';
  throw missingErr;
}

async function runFfmpeg(args: string[]) {
  return execCandidateBinary(FFMPEG_CANDIDATES, workingFfmpegBin, args);
}

async function runFfprobe(args: string[]) {
  return execCandidateBinary(FFPROBE_CANDIDATES, null, args);
}

const PORT = Number(process.env.PORT) || 3000;

let cachedAiClient: GoogleGenAI | null = null;
let cachedAiKey: string | null = null;
let cachedAudioAiClient: GoogleGenAI | null = null;
let cachedAudioAiKey: string | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedAiKey = apiKey;
  }
  return cachedAiClient;
}

function getAudioAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  if (!cachedAudioAiClient || cachedAudioAiKey !== apiKey) {
    cachedAudioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedAudioAiKey = apiKey;
  }
  return cachedAudioAiClient;
}

function stripWavHeaderIfPresent(buf: Buffer): { pcm: Uint8Array; sampleRate?: number } {
  if (
    buf.length > 44 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WAVE'
  ) {
    const sampleRate = buf.readUInt32LE(24);
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const chunkId = buf.toString('ascii', offset, offset + 4);
      const chunkSize = buf.readUInt32LE(offset + 4);
      if (chunkId === 'data') {
        const start = offset + 8;
        const end = Math.min(buf.length, start + chunkSize);
        return {
          pcm: new Uint8Array(buf.buffer, buf.byteOffset + start, end - start),
          sampleRate: sampleRate > 0 ? sampleRate : 24000,
        };
      }
      offset += 8 + chunkSize + (chunkSize % 2);
    }
    return {
      pcm: new Uint8Array(buf.buffer, buf.byteOffset + 44, buf.length - 44),
      sampleRate: sampleRate > 0 ? sampleRate : 24000,
    };
  }
  return { pcm: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) };
}

function formatApiError(err: unknown): { status: number; message: string } {
  if (err instanceof AllModelsExhaustedError) {
    const modelsLabel = err.attemptedModels.join(' ← ');
    if (err.status === 429) {
      return {
        status: 429,
        message: `تم تجربة كل بدائل Gemini المتاحة (${modelsLabel}) وجميعها وصلت لحد الاستخدام المؤقت. حاول مرة أخرى بعد قليل.`,
      };
    }
    return {
      status: err.status,
      message: `تعذر الاستجابة من كل نماذج Gemini (${modelsLabel}). حاول مرة أخرى بعد لحظات.`,
    };
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (isFfmpegMissingErr(err)) {
    return { status: 503, message: 'أداة FFmpeg غير متاحة على الخادم، سيتم استخدام المعالجة البديلة في المتصفح.' };
  }
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 400, message: 'مفتاح GEMINI_API_KEY غير مضبوط في إعدادات البيئة.' };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return { status: 403, message: 'تم رفض الصلاحية لمفتاح Gemini API. تأكد من المفتاح في Settings > Secrets.' };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'تم تجاوز حد الاستخدام المؤقت لـ Gemini API. حاول مرة أخرى بعد قليل.' };
  }
  return { status: 500, message: msg || 'حدث خطأ غير متوقع في الخادم.' };
}

function getTextModelChain(): string[] {
  return resolveModelChain(PRODUCER_DIRECTOR_MODEL_CHAIN, process.env.GEMINI_TEXT_FALLBACK_MODELS);
}

function getIdeasModelChain(): string[] {
  return resolveModelChain(FAST_PRODUCER_MODEL_CHAIN, process.env.GEMINI_TEXT_FALLBACK_MODELS);
}

function getTtsModelChain(): string[] {
  return resolveModelChain(DEFAULT_TTS_MODEL_CHAIN, process.env.GEMINI_TTS_FALLBACK_MODELS);
}

const VALID_SETS = SET_CATALOG.map((s) => s.value);

function formatConstraintsSummary(constraints?: Partial<IdeaConstraints>): string {
  if (!constraints) return '';
  const parts: string[] = [];
  if (constraints.selectedSets?.length) {
    const labels = constraints.selectedSets.map(
      (id) => SET_CATALOG.find((s) => s.value === id)?.label || id
    );
    parts.push(`المشاهد والمناظر المختارة: ${labels.join('، ')}`);
  }
  if (constraints.selectedProps?.length) {
    const labels = constraints.selectedProps.map(
      (id) => PROP_CATALOG.find((p) => p.value === id)?.label || id
    );
    parts.push(`الأغراض والأدوات المختارة: ${labels.join('، ')}`);
  }
  if (constraints.selectedSymptoms?.length) {
    const labels = constraints.selectedSymptoms.map(
      (id) => SYMPTOM_PRESETS.find((sp) => sp.id === id)?.label || id
    );
    parts.push(`الأعراض والحالات المختارة: ${labels.join('، ')}`);
  }
  if (constraints.selectedCharacters?.length) {
    const labels = constraints.selectedCharacters.map(
      (id) => CHARACTER_TEMPLATES.find((c) => c.id === id)?.label || id
    );
    parts.push(`الشخصيات المختارة: ${labels.join('، ')}`);
  }
  return parts.join('\n');
}

const ALLOWED_EMOTIONS = [
  'admiration', 'awe', 'aggression', 'amusement', 'anger', 'anxiety', 'apology',
  'approval', 'boredom', 'calm', 'celebration', 'concern', 'contempt', 'contentment',
  'curiosity', 'determination', 'disapproval', 'disbelief', 'disgust', 'embarrassment',
  'empathy', 'enthusiasm', 'excitement', 'fear', 'frustration', 'gratitude', 'hope',
  'humor', 'interest', 'joy', 'longing', 'love', 'nervousness', 'nostalgia', 'pride',
  'relief', 'sadness', 'sarcasm', 'satisfaction', 'shock', 'surprise', 'suspense',
  'sympathy', 'tenderness', 'tiredness', 'trust', 'uncertainty', 'urgency',
  'vulnerability', 'warning', 'whispers', 'wonder', 'laughs', 'sighs', 'cries', 'gasps',
];

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (true) {
        const idx = nextIdx++;
        if (idx >= items.length) break;
        results[idx] = await worker(items[idx], idx);
      }
    })
  );
  return results;
}

interface StreamResponder {
  progress: (phase: string, current: number, total: number, message: string) => void;
  done: (payload: Record<string, unknown>) => unknown;
  fail: (status: number, message: string) => unknown;
}

function createStreamResponder(res: express.Response, streamProgress: boolean): StreamResponder {
  let headersOpened = false;
  const openStream = () => {
    if (headersOpened || !streamProgress) return;
    headersOpened = true;
    res.status(200);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
  };

  return {
    progress(phase, current, total, message) {
      if (!streamProgress) return;
      openStream();
      const percent = total > 0 ? Math.min(99, Math.max(2, Math.round((current / total) * 100))) : 5;
      res.write(`${JSON.stringify({ type: 'progress', phase, current, total, percent, message })}\n`);
    },
    done(payload) {
      if (!streamProgress) {
        return res.json(payload);
      }
      openStream();
      res.write(`${JSON.stringify({ type: 'done', data: payload })}\n`);
      return res.end();
    },
    fail(status, message) {
      if (!streamProgress || !headersOpened) {
        return res.status(status).json({ error: message });
      }
      res.write(`${JSON.stringify({ type: 'error', status, error: message })}\n`);
      return res.end();
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '150mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Generate 10 wordless ideas or 12 viral voiceover ideas (2 parallel batches + streaming progress)
  app.post('/api/ideas', async (req, res) => {
    const streamProgress = Boolean(req.body?.streamProgress);
    const responder = createStreamResponder(res, streamProgress);
    try {
      const {
        mode,
        duration,
        videoFormat = 'reel',
        constraints,
        mixHint,
        avoidTitles,
        varietySeed,
      }: {
        mode: ReelMode;
        duration: number;
        videoFormat?: VideoFormat;
        constraints?: Partial<IdeaConstraints>;
        mixHint?: string;
        avoidTitles?: string[];
        varietySeed?: number;
      } = req.body;

      const ai = getAiClient();
      const safeDur = Math.max(15, Math.min(900, Number(duration) || 30));
      const isLongForm = videoFormat === 'long' || safeDur > 120;

      const CREATIVE_IDEA_THEMES = [
        'بناء الأهرامات وقصر الفرعون ومغامرات الفراعنة والعمال',
        'مملكة العمالقة والأقزام وفروق الحجم الكوميدية',
        'الأميرة والتنين والوحش والفرسان',
        'الساحر وبوابة الزمن والغابة المسحورة',
        'خزنة الكنوز والمنجنيق والعرش الملكي',
        'فرح ومناسبات وهدايا وكوشة',
        'سفر ومطارات وقطارات وشنط ضايعة',
        'أهرامات ومغامرات خيالية وبساط سحري وهليكوبتر',
        'رياضة وتحديات جيم وكورة ومباريات',
        'فرن ومطعم وعزومة أكل وشاورما وعربية فول',
        'تحقيقات بوليس وعدسة مكبرة وكشاف وإسعاف',
        'رمضان وفوانيس وعود وسينما وسهر ليل',
        'مواصلات القاهرة والمدرسة والحلاقة اليومية',
        'فضاء ورواد وأشعة ليزر',
        'أعماق البحر والغواصة وسفينة القراصنة',
        'قاعة المحكمة واستوديو البث والبودكاست',
        'سايبر جيمنج وملاهي وسيرك وحفلات',
        'جبل تلج وتخييم غابات وحديقة حيوان',
        'بنك وإنترفيو وتخرج ومكتب عمل',
        'بوتيك ومجوهرات وموبايلات وسوبرماركت',
        'ميكانيكي ومغسلة سيارات وموقع بناء ومطافي',
      ];
      const seedIdx = Math.abs(Math.trunc(Number(varietySeed) || 0)) % CREATIVE_IDEA_THEMES.length;
      const rotatedFocusA = `${CREATIVE_IDEA_THEMES[seedIdx]} و ${CREATIVE_IDEA_THEMES[(seedIdx + 3) % CREATIVE_IDEA_THEMES.length]} و ${CREATIVE_IDEA_THEMES[(seedIdx + 7) % CREATIVE_IDEA_THEMES.length]}`;
      const rotatedFocusB = `${CREATIVE_IDEA_THEMES[(seedIdx + 1) % CREATIVE_IDEA_THEMES.length]} و ${CREATIVE_IDEA_THEMES[(seedIdx + 5) % CREATIVE_IDEA_THEMES.length]} و ${CREATIVE_IDEA_THEMES[(seedIdx + 11) % CREATIVE_IDEA_THEMES.length]}`;
      const avoidBlock =
        Array.isArray(avoidTitles) && avoidTitles.length > 0
          ? `ممنوع تكرار أو إعادة صياغة أي عنوان من: ${avoidTitles
              .slice(-18)
              .map((t) => String(t).trim())
              .filter(Boolean)
              .join(' | ')}`
          : '';

      const extraConstraints = formatConstraintsSummary(constraints);
      const ideaRulebook = buildIdeaGenerationRulebookPrompt();
      const ideaSystemInstruction = buildIdeaSystemInstruction();
      const longArcNote = isLongForm
        ? `ملاحظة مهمة: هذا المشروع فيديو طويل مدته ${safeDur} ثانية (حوالي ${Math.max(2, Math.round(safeDur / 60))} دقيقة)، صمم كل فكرة كبناء متعدد الفصول والمواقع مع تصعيدات كبرى ونهاية ضخمة.`
        : '';

      responder.progress(
        'ideas',
        1,
        4,
        mode === 'voiceover'
          ? 'جاري ابتكار 12 فكرة فيرال بالتعليق...'
          : 'جاري ابتكار 10 أفكار صامتة مبتكرة...'
      );

      const logFallback = (batchLabel: string) => (fromModel: string, toModel: string | null, reason: { status: number; message: string }) => {
        console.warn(`[api/ideas:${mode}:${batchLabel}] ${fromModel} -> ${toModel ?? 'NONE'} (${reason.status}): ${reason.message.slice(0, 140)}`);
      };

      if (mode === 'wordless') {
        const range = getWordlessShotRange(safeDur);
        const wordlessSchema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              format: { type: Type.STRING },
              labels: { type: Type.ARRAY, items: { type: Type.STRING } },
              hook: { type: Type.STRING },
              escalation: { type: Type.STRING },
              punchline: { type: Type.STRING },
              suggestedSet: { type: Type.STRING },
              suggestedElements: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedCharacters: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedProps: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'id',
              'title',
              'format',
              'labels',
              'hook',
              'escalation',
              'punchline',
              'suggestedSet',
              'suggestedElements',
              'suggestedCharacters',
            ],
          },
        };

        const runWordlessBatch = (batchIndex: number, count: number, focusText: string) =>
          generateWithModelFallback(
            getIdeasModelChain(),
            async (model) => {
              const prompt = `أنت مخرج كوميدي مصري متخصص في أفلام وريلز الستيك مان الصامتة (بدون كلام).
أنشئ ${count} أفكار مبتكرة ومختلفة كلياً بالعامية المصرية لفيديو صامت مدته ${safeDur} ثانية (${range.min}-${range.max} لقطة) — المجموعة (${batchIndex + 1}/2).
${longArcNote}
اتجاه التنويع (جولة ${(Number(varietySeed) || 0) + 1}): ركّز على عوالم مثل: ${focusText}.
${avoidBlock}
${ideaRulebook}
لكل فكرة: موقع بصري واضح، طاقم شخصيات مناسب، أدوات وعناصر متحركة من الكتالوج، وتنتهي بضحكة تلف لأول فريم.
لا سياسة، لا سخرية من الدين، لا مشاهير أو علامات تجارية.
${constraints?.genre ? `النوع: ${constraints.genre}` : ''}
${constraints?.place ? `المكان: ${constraints.place}` : ''}
${constraints?.topic ? `الموضوع: ${constraints.topic}` : ''}
${constraints?.mustInclude ? `عناصر لازم تظهر: ${constraints.mustInclude}` : ''}
${constraints?.forbidden ? `ممنوعات: ${constraints.forbidden}` : ''}
${extraConstraints}
${mixHint ? `توجيه إضافي: ${mixHint}` : ''}`;

              const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: adaptConfigForModel(model, {
                  systemInstruction: ideaSystemInstruction,
                  thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                  responseMimeType: 'application/json',
                  responseSchema: wordlessSchema,
                }),
              });
              const rawText = (response.text ?? '').trim();
              return unwrapIdeasArray(extractAndRepairJson(rawText));
            },
            {
              timeoutMs: 11_000,
              maxAttempts: 14,
              onFallback: logFallback(`wl-${batchIndex + 1}`),
            }
          );

        let completedBatches = 0;
        const settled = await Promise.allSettled([
          runWordlessBatch(0, 5, rotatedFocusA).then((r) => {
            completedBatches += 1;
            responder.progress('ideas', completedBatches + 1, 4, `تم تجهيز المجموعة ${completedBatches} من 2...`);
            return r;
          }),
          runWordlessBatch(1, 5, rotatedFocusB).then((r) => {
            completedBatches += 1;
            responder.progress('ideas', completedBatches + 1, 4, `تم تجهيز المجموعة ${completedBatches} من 2...`);
            return r;
          }),
        ]);

        const fulfilled = settled.filter(
          (s): s is PromiseFulfilledResult<Awaited<ReturnType<typeof runWordlessBatch>>> =>
            s.status === 'fulfilled'
        );
        if (fulfilled.length === 0) {
          throw (settled[0] as PromiseRejectedResult).reason;
        }

        const merged = fulfilled.flatMap((f) => f.value.result);
        const ideas = merged
          .slice(0, 10)
          .map((item, idx) =>
            sanitizeIdeaToCatalog(
              { ...item, id: String(item.id || `wl-${Date.now()}-${idx}`) },
              'wordless',
              safeDur,
              constraints
            )
          );
        return responder.done({
          ideas,
          modelUsed: fulfilled[0].value.modelUsed,
          fallbackUsed: fulfilled.some((f) => f.value.fallbackUsed),
        });
      }

      // Voiceover mode: 12 viral ideas (2 parallel batches of 6)
      const voiceoverSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            genre: { type: Type.STRING },
            hookImage: { type: Type.STRING },
            hookLine: { type: Type.STRING },
            premise: { type: Type.STRING },
            escalation: { type: Type.STRING },
            twist: { type: Type.STRING },
            charactersAndPlaces: { type: Type.STRING },
            suggestedSet: { type: Type.STRING },
            suggestedElements: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedCharacters: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedProps: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'id',
            'title',
            'genre',
            'hookImage',
            'hookLine',
            'premise',
            'escalation',
            'twist',
            'charactersAndPlaces',
            'suggestedSet',
            'suggestedElements',
            'suggestedCharacters',
          ],
        },
      };

      const runVoiceoverBatch = (batchIndex: number, count: number, focusText: string) =>
        generateWithModelFallback(
          getIdeasModelChain(),
          async (model) => {
            const prompt = `أنت مطور محتوى مصري محترف لفيديوهات الستيك مان الفيرال (الريلز القصيرة والحكايات الطويلة حتى 15 دقيقة) بتعليق صوتي.
أنشئ ${count} أفكار فيرال متنوعة ومبتكرة بالعامية المصرية لفيديو مدته ${safeDur} ثانية — المجموعة (${batchIndex + 1}/2).
${longArcNote}
اتجاه التنويع (جولة ${(Number(varietySeed) || 0) + 1}): افتح عوالم مثل: ${focusText}.
${avoidBlock}
${ideaRulebook}
المعادلة السباعية: خطفة بصرية وجملة أولى <= 8 كلمات بدون سلام، بطل متعاطف، فجوة فضول، تصعيد، تويست يلف لأول فريم، وشخصيات ستيك مان 1-4 في كل لقطة.
القيود: النوع=${constraints?.genre || 'تلقائي'} | المكان=${constraints?.place || 'تلقائي'} | الموضوع=${constraints?.topic || 'تلقائي'} | لازم=${constraints?.mustInclude || 'لا شيء'} | ممنوع=${constraints?.forbidden || 'لا شيء'}.
${extraConstraints}
${mixHint ? `توجيه إضافي: ${mixHint}` : ''}`;

            const response = await ai.models.generateContent({
              model,
              contents: prompt,
              config: adaptConfigForModel(model, {
                systemInstruction: ideaSystemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                responseMimeType: 'application/json',
                responseSchema: voiceoverSchema,
              }),
            });
            const rawText = (response.text ?? '').trim();
            return unwrapIdeasArray(extractAndRepairJson(rawText));
          },
          {
            timeoutMs: 11_000,
            maxAttempts: 14,
            onFallback: logFallback(`vo-${batchIndex + 1}`),
          }
        );

      let completedBatches = 0;
      const settled = await Promise.allSettled([
        runVoiceoverBatch(0, 6, rotatedFocusA).then((r) => {
          completedBatches += 1;
          responder.progress('ideas', completedBatches + 1, 4, `تم تجهيز المجموعة ${completedBatches} من 2...`);
          return r;
        }),
        runVoiceoverBatch(1, 6, rotatedFocusB).then((r) => {
          completedBatches += 1;
          responder.progress('ideas', completedBatches + 1, 4, `تم تجهيز المجموعة ${completedBatches} من 2...`);
          return r;
        }),
      ]);

      const fulfilled = settled.filter(
        (s): s is PromiseFulfilledResult<Awaited<ReturnType<typeof runVoiceoverBatch>>> =>
          s.status === 'fulfilled'
      );
      if (fulfilled.length === 0) {
        throw (settled[0] as PromiseRejectedResult).reason;
      }

      const merged = fulfilled.flatMap((f) => f.value.result);
      const ideas = merged
        .slice(0, 12)
        .map((item, idx) =>
          sanitizeIdeaToCatalog(
            { ...item, id: String(item.id || `vo-${Date.now()}-${idx}`) },
            'voiceover',
            safeDur,
            constraints
          )
        );
      return responder.done({
        ideas,
        modelUsed: fulfilled[0].value.modelUsed,
        fallbackUsed: fulfilled.some((f) => f.value.fallbackUsed),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return responder.fail(status, message);
    }
  });

  // 2. Generate Voiceover Script (Plain + Google TTS with Emotions — parallel multi-chapter for long-form up to 15 min)
  app.post('/api/script', async (req, res) => {
    const streamProgress = Boolean(req.body?.streamProgress);
    const responder = createStreamResponder(res, streamProgress);
    try {
      const { idea, duration } = req.body;
      const safeDur = Math.max(15, Math.min(900, Number(duration) || 30));
      const ai = getAiClient();
      const scriptSystem = buildScriptSystemInstruction();

      const runScriptBatch = async (
        promptText: string,
        timeoutMs: number,
        thinkingLevel: ThinkingLevel = ThinkingLevel.MEDIUM
      ) =>
        generateWithModelFallback(
          getTextModelChain(),
          async (model) => {
            const response = await ai.models.generateContent({
              model,
              contents: promptText,
              config: adaptConfigForModel(model, {
                systemInstruction: scriptSystem,
                thinkingConfig: { thinkingLevel },
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    lines: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ttsLines: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['lines', 'ttsLines'],
                },
              }),
            });
            const rawText = (response.text ?? '').trim();
            return validateScriptPayload(extractAndRepairJson(rawText));
          },
          { timeoutMs, maxAttempts: 14 }
        );

      let finalLines: string[] = [];
      let finalTtsLines: string[] = [];
      let modelUsed = '';
      let fallbackUsed = false;

      if (safeDur <= 150) {
        responder.progress('script', 1, 2, 'جاري كتابة السكريبت بوسوم الأداء الصوتي...');
        const budget = calculateWordBudget(safeDur);
        const prompt = `اكتب سكريبت تعليق صوتي بالعامية المصرية لفيديو ستيك مان مدته ${safeDur} ثانية.
الفكرة: ${JSON.stringify(idea)}

قواعد صارمة:
- عدد الكلمات الإجمالي بين ${budget.minWords} و ${budget.maxWords} كلمة، مقسم على ${budget.minLines} إلى ${budget.maxLines} سطر.
- السطر الأول هو الخطفة (8 كلمات كحد أقصى)، بدون أي سلام أو مقدمة.
- كل سطر يصف حدثاً ملموساً يُرى في كادر ستيك مان واحد.
- النصف الثاني أسرع وأقصر.
- السطر الأخير هو القفلة ويلف على السطر الأول.
- ممنوع ذكر أشخاص حقيقيين أو علامات تجارية.
- أرجع مصفوفة lines (كل سطر نص عادي بدون أي وسوم أو إيموجي) ومصفوفة ttsLines بنفس العدد والترتيب، بحيث كل سطر في ttsLines يبدأ بـ 1 إلى 3 وسوم انفعالات من القائمة المسموحة فقط، مع إيموجي واحد طبيعي داخل الجملة نفسها.
- لا تكرر نفس الانفعال 3 مرات متتالية.
الوسوم المسموحة فقط: ${ALLOWED_EMOTIONS.map((e) => `[${e}]`).join(' ')}`;

        const resBatch = await runScriptBatch(prompt, 22_000, ThinkingLevel.LOW);
        finalLines = resBatch.result.lines;
        finalTtsLines = resBatch.result.ttsLines;
        modelUsed = resBatch.modelUsed;
        fallbackUsed = resBatch.fallbackUsed;
      } else {
        // Fast 2-step parallel pipeline: (1) compact chapter outline -> (2) parallel chapter writing (concurrency=5)
        const chapterCount = Math.min(6, Math.max(2, Math.ceil(safeDur / 150)));
        const chapterDur = safeDur / chapterCount;
        responder.progress('script', 0, chapterCount + 1, `جاري تخطيط ${chapterCount} فصول مترابطة للفيلم...`);

        const outlineRes = await generateWithModelFallback(
          getTextModelChain(),
          async (model) => {
            const response = await ai.models.generateContent({
              model,
              contents: `قسّم القصة التالية إلى ${chapterCount} فصول متصاعدة لفيلم ستيك مان مدته ${Math.round(safeDur / 60)} دقيقة (بالعامية المصرية العربية فقط بدون أي كلمة إنجليزية):
${JSON.stringify(idea)}
أرجع JSON فيه hookLine (جملة خطفة قصيرة <= 8 كلمات) ومصفوفة chapters من ${chapterCount} عنصر، لكل عنصر: chapter (رقم)، location (موقع مصري/أسطوري)، goal (حدث الفصل والتصعيد في جملتين).`,
              config: adaptConfigForModel(model, {
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    hookLine: { type: Type.STRING },
                    chapters: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          chapter: { type: Type.NUMBER },
                          location: { type: Type.STRING },
                          goal: { type: Type.STRING },
                        },
                        required: ['chapter', 'location', 'goal'],
                      },
                    },
                  },
                  required: ['hookLine', 'chapters'],
                },
              }),
            });
            return extractAndRepairJson((response.text ?? '').trim()) as {
              hookLine?: string;
              chapters?: Array<{ chapter?: number; location?: string; goal?: string }>;
            };
          },
          { timeoutMs: 14_000, maxAttempts: 12 }
        );

        const outlineChapters = Array.isArray(outlineRes.result.chapters)
          ? outlineRes.result.chapters
          : [];
        const hookLine = String(outlineRes.result.hookLine || '').trim();
        let completed = 1;
        responder.progress('script', completed, chapterCount + 1, `جاري كتابة الـ ${chapterCount} فصول بالتوازي...`);

        const chapterIndices = Array.from({ length: chapterCount }, (_, idx) => idx);
        const chapterResults = await runWithConcurrency(chapterIndices, 5, async (ch) => {
          const chBudget = calculateWordBudget(chapterDur);
          const isFirst = ch === 0;
          const isLast = ch === chapterCount - 1;
          const beat = outlineChapters[ch] || { location: 'موقع الحدث', goal: 'تصعيد الأحداث' };
          const fullOutlineSummary = outlineChapters
            .map((c, i) => `فصل ${i + 1} (${c.location || ''}): ${c.goal || ''}`)
            .join('\n');

          const chPrompt = `اكتب الفصل رقم ${ch + 1} من إجمالي ${chapterCount} فصول لسكريبت فيلم ستيك مان طويل مدته الكاملة ${safeDur} ثانية (${Math.round(safeDur / 60)} دقيقة).
الفكرة الكاملة للفيلم: ${JSON.stringify(idea)}
مخطط كل الفصول للاتساق الكامل:
${fullOutlineSummary}

تركيز هذا الفصل (${ch + 1}/${chapterCount}):
- المكان: ${beat.location}
- الحدث: ${beat.goal}
${
  isFirst
    ? `- هذا هو الفصل الافتتاحي (1/${chapterCount}): ابدأ السطر الأول مباشرة بهذه الخطفة أو ما يماثلها (<= 8 كلمات) بدون أي سلام أو مقدمة: "${hookLine}"`
    : isLast
      ? `- هذا هو الفصل الختامي (${chapterCount}/${chapterCount}): صعّد للمواجهة الكبرى ثم اقفل بتويست مضحك يلف ويرجع للسطر الافتتاحي:\n"${hookLine}"`
      : `- هذا فصل تصعيد وسط القصة (${ch + 1}/${chapterCount}): كمّل القصة بسلاسة من الفصل السابق ومهّد للفصل التالي بدون مقدمات مكررة.`
}

قواعد صارمة لهذا الفصل:
- اكتب لهذا الفصل وحده بين ${chBudget.minWords} و ${chBudget.maxWords} كلمة (تقريباً ${chBudget.minLines} إلى ${chBudget.maxLines} سطر) — التزم بالطول المطلوب دون اختصار!
- كل سطر يصف حدثاً ملموساً يُرى في كادر ستيك مان واحد.
- اكتب بالعامية المصرية العربية 100% وممنوع أي كلمة إنجليزية أو توجيه مسرحي بين أقواس داخل النصوص!
- أرجع مصفوفة lines (بدون وسوم أو إيموجي) ومصفوفة ttsLines بنفس العدد والترتيب، بحيث يبدأ كل سطر في ttsLines بـ 1 إلى 3 وسوم انفعالات من القائمة المسموحة فقط.
الوسوم المسموحة فقط: ${ALLOWED_EMOTIONS.map((e) => `[${e}]`).join(' ')}`;

          const resCh = await runScriptBatch(chPrompt, 24_000, ThinkingLevel.LOW);
          completed++;
          responder.progress(
            'script',
            completed,
            chapterCount + 1,
            `اكتمل الفصل ${completed - 1} من ${chapterCount}...`
          );
          return resCh;
        });

        for (const resCh of chapterResults) {
          modelUsed = resCh.modelUsed || modelUsed;
          if (resCh.fallbackUsed) fallbackUsed = true;
          finalLines.push(...resCh.result.lines);
          finalTtsLines.push(...resCh.result.ttsLines);
        }
      }

      const plainText = finalLines.join('\n');
      const ttsText = finalTtsLines.join('\n');

      return responder.done({
        script: {
          plainText,
          ttsText,
          lines: finalLines,
          wordCount: countWords(plainText),
          estimatedSeconds: estimateNarrationSeconds(plainText),
        },
        modelUsed,
        fallbackUsed,
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return responder.fail(status, message);
    }
  });

  // 3. Produce a full playable ReelProject (supports 15s-120s reels AND fast parallel batched long-form up to 15m/900s)
  app.post('/api/produce', async (req, res) => {
    const streamProgress = Boolean(req.body?.streamProgress);
    const responder = createStreamResponder(res, streamProgress);
    try {
      const {
        mode,
        duration,
        videoFormat = 'reel',
        aspectRatio = '9:16',
        title,
        idea,
        voiceLines,
        lineTimings,
        constraints,
      } = req.body as {
        mode: ReelMode;
        duration: number;
        videoFormat?: VideoFormat;
        aspectRatio?: AspectRatio;
        title?: string;
        idea?: unknown;
        voiceLines?: string[];
        lineTimings?: LineTiming[];
        constraints?: Partial<IdeaConstraints>;
      };

      const safeDur = Math.max(12, Math.min(900, Number(duration) || 30));
      const resolvedFormat: VideoFormat = videoFormat === 'long' || safeDur > 120 ? 'long' : 'reel';
      const resolvedAspect: AspectRatio = aspectRatio === '16:9' ? '16:9' : '9:16';
      const ai = getAiClient();
      const wordlessRange = getWordlessShotRange(safeDur);
      const targetShots =
        mode === 'voiceover' && Array.isArray(voiceLines) && voiceLines.length > 0
          ? voiceLines.length
          : Math.round((wordlessRange.min + wordlessRange.max) / 2);

      const extraConstraints = formatConstraintsSummary(constraints);
      const ideaObj = (idea && typeof idea === 'object' ? idea : {}) as { suggestedSet?: string };
      const focusSets = Array.from(
        new Set<SetType>([
          ...(ideaObj.suggestedSet && VALID_SETS.includes(ideaObj.suggestedSet as SetType)
            ? [ideaObj.suggestedSet as SetType]
            : []),
          ...((constraints?.selectedSets || []).filter((s): s is SetType =>
            VALID_SETS.includes(s as SetType)
          )),
          'pyramid_construction',
          'giants_kingdom',
          'dragon_cavern',
          'princess_tower',
          'cairo_street',
          'clinic_hospital',
          'ahwa_baladi',
        ])
      ).slice(0, 10);
      const produceCastRulebook = buildProduceRulebookPrompt(focusSets);
      const produceSystemInstruction = buildProduceSystemInstruction();

      const actorSchema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          x: { type: Type.NUMBER },
          y: { type: Type.NUMBER },
          xEnd: { type: Type.NUMBER },
          yEnd: { type: Type.NUMBER },
          s: { type: Type.NUMBER },
          sEnd: { type: Type.NUMBER },
          dir: { type: Type.NUMBER },
          pose: { type: Type.STRING },
          poseEnd: { type: Type.STRING },
          poseSpeed: { type: Type.NUMBER },
          lean: { type: Type.NUMBER },
          head: { type: Type.NUMBER },
          eyes: { type: Type.STRING },
          mouth: { type: Type.STRING },
          mouthTalk: { type: Type.BOOLEAN },
          outfit: { type: Type.STRING },
          outfitColor: { type: Type.STRING },
          cap: { type: Type.STRING },
          glasses: { type: Type.STRING },
          mustache: { type: Type.STRING },
          hair: { type: Type.STRING },
          beard: { type: Type.STRING },
          tie: { type: Type.STRING },
          hijab: { type: Type.STRING },
          tarboosh: { type: Type.STRING },
          crown: { type: Type.STRING },
          turban: { type: Type.STRING },
          sunglasses: { type: Type.STRING },
          headphones: { type: Type.STRING },
          bowtie: { type: Type.STRING },
          scarf: { type: Type.STRING },
          medicalMask: { type: Type.STRING },
          backpack: { type: Type.STRING },
          sweat: { type: Type.NUMBER },
          tear: { type: Type.NUMBER },
          blush: { type: Type.NUMBER },
          drool: { type: Type.NUMBER },
          lids: { type: Type.NUMBER },
          dizzy: { type: Type.NUMBER },
          fever: { type: Type.NUMBER },
          prop: { type: Type.STRING },
          propHand: { type: Type.STRING },
          propX: { type: Type.NUMBER },
          propY: { type: Type.NUMBER },
          propText: { type: Type.STRING },
        },
        required: ['name', 'x', 'y', 'dir', 'pose', 'eyes', 'mouth'],
      };

      const shotSchema = {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          framing: { type: Type.STRING },
          actionSummary: { type: Type.STRING },
          soundSummary: { type: Type.STRING },
          set: { type: Type.STRING },
          timeProgress: { type: Type.NUMBER },
          camStartZ: { type: Type.NUMBER },
          camEndZ: { type: Type.NUMBER },
          camX: { type: Type.NUMBER },
          camY: { type: Type.NUMBER },
          camEndX: { type: Type.NUMBER },
          camEndY: { type: Type.NUMBER },
          camStartR: { type: Type.NUMBER },
          camEndR: { type: Type.NUMBER },
          shake: { type: Type.BOOLEAN },
          blanketCover: { type: Type.BOOLEAN },
          deskCover: { type: Type.BOOLEAN },
          lightColor: { type: Type.STRING },
          lightDark: { type: Type.NUMBER },
          lightFollowProp: { type: Type.BOOLEAN },
          effectType: { type: Type.STRING },
          effectText: { type: Type.STRING },
          sfxName: { type: Type.STRING },
          sfxName2: { type: Type.STRING },
          sfxGainDb: { type: Type.NUMBER },
          sceneElements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                layer: { type: Type.STRING },
                prefab: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                xEnd: { type: Type.NUMBER },
                yEnd: { type: Type.NUMBER },
                scale: { type: Type.NUMBER },
                rot: { type: Type.NUMBER },
                rotEnd: { type: Type.NUMBER },
                label: { type: Type.STRING },
                color: { type: Type.STRING },
                svg: { type: Type.STRING },
              },
              required: ['prefab', 'x', 'y'],
            },
          },
          actors: {
            type: Type.ARRAY,
            items: actorSchema,
          },
        },
        required: ['label', 'framing', 'actionSummary', 'soundSummary', 'set', 'actors', 'sfxName'],
      };

      const castItemSchema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: { type: Type.STRING },
          outfit: { type: Type.STRING },
          outfitColor: { type: Type.STRING },
          cap: { type: Type.STRING },
          glasses: { type: Type.STRING },
          mustache: { type: Type.STRING },
          hair: { type: Type.STRING },
          beard: { type: Type.STRING },
          tie: { type: Type.STRING },
          hijab: { type: Type.STRING },
          tarboosh: { type: Type.STRING },
          crown: { type: Type.STRING },
          turban: { type: Type.STRING },
          sunglasses: { type: Type.STRING },
          headphones: { type: Type.STRING },
          bowtie: { type: Type.STRING },
          scarf: { type: Type.STRING },
          medicalMask: { type: Type.STRING },
          backpack: { type: Type.STRING },
          s: { type: Type.NUMBER },
        },
        required: ['name'],
      };

      const BATCH_SIZE = 24;
      const firstBatchCount = targetShots > 26 ? BATCH_SIZE : targetShots;
      const totalBatches =
        targetShots > 26 ? 1 + Math.ceil((targetShots - firstBatchCount) / BATCH_SIZE) : 1;
      const ratioHint =
        resolvedAspect === '16:9'
          ? 'تنسيق الكادر: 16:9 عريض (وسّع تمركز الشخصيات والمشاهد بشكل متوازن في العرض الأفقي).'
          : 'تنسيق الكادر: 9:16 عمودي.';

      responder.progress(
        'produce',
        0,
        totalBatches,
        totalBatches > 1
          ? `جاري تصميم طاقم الشخصيات والدفعة 1 من ${totalBatches}...`
          : 'جاري إخراج المشاهد والكاميرا...'
      );

      const firstVoiceSlice =
        Array.isArray(voiceLines) && voiceLines.length > 0
          ? voiceLines.slice(0, firstBatchCount)
          : [];

      const firstPrompt = `حوّل الفكرة التالية إلى خطة إنتاج متماسكة${
        targetShots > 26
          ? ` (الفصل 1: أول ${firstBatchCount} لقطة من إجمالي ${targetShots} لقطة لفيلم مدته ${safeDur} ثانية)`
          : ` من ${targetShots} لقطة بالضبط، مدتها الإجمالية ${safeDur} ثانية`
      }.
العنوان: ${title || 'فيديو ستيك مان'} | الوضع: ${mode === 'voiceover' ? 'بتعليق صوتي' : 'صامت SFX'} | ${ratioHint}
الفكرة: ${JSON.stringify(idea)}
${extraConstraints ? `اختيارات المستخدم الإلزامية:\n${extraConstraints}` : ''}
${firstVoiceSlice.length ? `سطور التعليق الصوتي لهذا الفصل بالترتيب (لقطة لكل سطر):\n${firstVoiceSlice.map((l: string, i: number) => `${i + 1}. ${l}`).join('\n')}` : ''}

${produceCastRulebook}

التزم حرفياً بكل معرّفات الكتالوج وقواعد الراكب/المركبة وفروق الأحجام (العملاق s=1.85، الوحش s=1.72، القزم s=0.68) وتنويع الكاميرا والإضاءة والمؤثرات الصوتية المحددة في تعليمات النظام، والتزام صارم 1-لـ-1 بكل سطر في voiceLines (نفس المكان، نفس الشخصيات، نفس الفعل، نفس الأداة، نفس الانفعال — ممنوع الاختراع أو الحذف أو الدمج)، مع واقعية حية وزحمة في الميكروباص وشارع القاهرة والمشاهد العامة، واكتب كل النصوص الظاهرة للمشاهد (label, actionSummary, soundSummary, captionSuggestion, hashtags, effectText, propText, أسماء الشخصيات) بالعربية المصرية 100% بدون أي كلمة إنجليزية، وأعد النتيجة JSON نظيفاً يبدأ بـ characterCast ثم shots.`;

      const { result: firstRaw, modelUsed, fallbackUsed } = await generateWithModelFallback(
        getTextModelChain(),
        async (model) => {
          const response = await ai.models.generateContent({
            model,
            contents: firstPrompt,
            config: adaptConfigForModel(model, {
              systemInstruction: produceSystemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  tone: { type: Type.STRING },
                  captionSuggestion: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  characterCast: { type: Type.ARRAY, items: castItemSchema },
                  shots: { type: Type.ARRAY, items: shotSchema },
                },
                required: ['tone', 'captionSuggestion', 'hashtags', 'characterCast', 'shots'],
              },
            }),
          });
          const rawText = (response.text ?? '').trim();
          return validateProducePayload(extractAndRepairJson(rawText));
        },
        { timeoutMs: 32_000, maxAttempts: 14 }
      );

      let combinedShots = Array.isArray(firstRaw.shots) ? [...firstRaw.shots] : [];
      let usedFallbackAny = fallbackUsed;
      let completedBatches = 1;
      responder.progress(
        'produce',
        completedBatches,
        totalBatches,
        totalBatches > 1
          ? `اكتمل الفصل 1 من ${totalBatches} — جاري إخراج باقي الفصول بالتوازي...`
          : 'جاري توحيد الاستمرارية والكاميرا...'
      );

      if (targetShots > 26) {
        const castSummary = JSON.stringify(firstRaw.characterCast || []);
        const openingShot = combinedShots[0] as
          | { label?: string; set?: string; actionSummary?: string }
          | undefined;
        const batchJobs: Array<{ startIdx: number; batchCount: number; chapterNum: number }> = [];
        for (let startIdx = firstBatchCount; startIdx < targetShots; startIdx += BATCH_SIZE) {
          batchJobs.push({
            startIdx,
            batchCount: Math.min(BATCH_SIZE, targetShots - startIdx),
            chapterNum: Math.floor(startIdx / BATCH_SIZE) + 1,
          });
        }

        // Run continuation batches in parallel (concurrency=5) with LOW thinking after Batch 1 locks characterCast
        const batchOutputs = await runWithConcurrency(batchJobs, 5, async (job) => {
          const { startIdx, batchCount, chapterNum } = job;
          const batchLines =
            Array.isArray(voiceLines) && voiceLines.length > 0
              ? voiceLines.slice(startIdx, startIdx + batchCount)
              : [];
          const isFinalBatch = startIdx + batchCount >= targetShots;

          const contPrompt = `أكمل إنتاج الفيديو الطويل (الفصل ${chapterNum} من ${totalBatches}: اللقطات من ${startIdx + 1} إلى ${startIdx + batchCount} من إجمالي ${targetShots} لقطة${isFinalBatch ? ' — هذا الفصل الأخير وفيه الذروة والقفلة التي تلف وترجع للبداية' : ''}).
العنوان: ${title || 'فيلم ستيك مان'} | ${ratioHint}
الفكرة: ${JSON.stringify(idea)}
طاقم الشخصيات المثبّت (التزم بنفس الأسماء والملابس والأحجام s حرفياً): ${castSummary}
اللقطة الافتتاحية للربط الدائري: ${JSON.stringify({ label: openingShot?.label, set: openingShot?.set, actionSummary: openingShot?.actionSummary })}
${batchLines.length ? `سطور التعليق الصوتي لهذا الفصل بالترتيب (لقطة لكل سطر):\n${batchLines.map((l: string, i: number) => `${startIdx + i + 1}. ${l}`).join('\n')}` : ''}
أرجع JSON فيه مصفوفة shots تحتوي على ${batchCount} لقطة بالضبط مطابقة 1-لـ-1 لكل سطر صوتي في voiceLines (نفس المكان والفعل والأداة والشخصية والانفعال) ولمحاور الواقعية والزحمة وقواعد الدستور البصري و16:9/9:16 والكتالوج — وكل النصوص الظاهرة للمشاهد بالعربية المصرية 100% فقط.`;

          const batchRes = await generateWithModelFallback(
            getTextModelChain(),
            async (model) => {
              const response = await ai.models.generateContent({
                model,
                contents: contPrompt,
                config: adaptConfigForModel(model, {
                  systemInstruction: produceSystemInstruction,
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      shots: { type: Type.ARRAY, items: shotSchema },
                    },
                    required: ['shots'],
                  },
                }),
              });
              const rawText = (response.text ?? '').trim();
              const parsed = extractAndRepairJson(rawText) as { shots?: unknown[] };
              if (!Array.isArray(parsed?.shots) || parsed.shots.length === 0) {
                throw new Error('دفعة اللقطات عادت فارغة.');
              }
              return parsed.shots;
            },
            { timeoutMs: 26_000, maxAttempts: 14 }
          );
          completedBatches++;
          responder.progress(
            'produce',
            completedBatches,
            totalBatches,
            `اكتمل ${completedBatches} من ${totalBatches} فصول (${Math.round((completedBatches / totalBatches) * 100)}%)...`
          );
          return batchRes;
        });

        for (const batchRes of batchOutputs) {
          if (batchRes.fallbackUsed) usedFallbackAny = true;
          combinedShots = combinedShots.concat(batchRes.result);
        }
      }

      const rawCombined = {
        ...firstRaw,
        shots: combinedShots,
      };

      const project = normalizeAiProduceResponse(rawCombined, {
        mode,
        duration: safeDur,
        videoFormat: resolvedFormat,
        aspectRatio: resolvedAspect,
        title,
        idea,
        voiceLines,
        lineTimings,
        constraints,
      });

      return responder.done({ project, modelUsed, fallbackUsed: usedFallbackAny });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return responder.fail(status, message);
    }
  });

  // 4. Generate Voiceover Audio via Gemini TTS (parallel chunked synthesis + continuous 24kHz WAV stitching up to 15 min)
  app.post('/api/tts', async (req, res) => {
    const streamProgress = Boolean(req.body?.streamProgress);
    const responder = createStreamResponder(res, streamProgress);
    try {
      const { text, voiceName = 'Kore', style = 'Expressive Egyptian Arabic comedy storyteller, clear and natural' } =
        req.body;
      if (!text || !String(text).trim()) {
        return responder.fail(400, 'النص الصوتي فارغ.');
      }
      const ai = getAiClient();
      const audioAi = getAudioAiClient();
      const chunks = splitTextIntoTtsChunks(String(text), 130, 1050);
      if (chunks.length === 0) {
        return responder.fail(400, 'النص الصوتي فارغ.');
      }

      const validVoices = GEMINI_TTS_VOICES.map((v) => v.value);
      const selectedVoice = validVoices.includes(voiceName) ? voiceName : 'Kore';
      const voiceFallbacks = [
        selectedVoice,
        ...TTS_FALLBACK_VOICES.filter((v) => v !== selectedVoice),
      ];

      let completedChunks = 0;
      responder.progress('tts', 0, chunks.length, `جاري تجهيز ${chunks.length} مقطع صوتي بسرعة بالتوازي...`);

      const renderedChunks = await runWithConcurrency(chunks, 6, async (chunk) => {
        const chunkText = chunk.text.replace(/\s+/g, ' ').trim();

        const synthesizeViaModel = async (
          model: string,
          vName: string
        ): Promise<{ pcm: Uint8Array; sampleRate: number }> => {
          if (model.startsWith('gemini-3.8-')) {
            // Dedicated v1beta client + Interactions API for Gemini 3.8 TTS models
            const interaction = await audioAi.interactions.create({
              model,
              input: [
                {
                  type: 'text',
                  text: chunkText,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style,
                    },
                  ],
                },
              ],
              response_format: {
                type: 'audio',
                mime_type: 'audio/l16',
                sample_rate: 24000,
              },
              generation_config: {
                speech_config: [
                  {
                    language: 'ar-EG',
                    voice: vName,
                  },
                ],
              },
              store: false,
            });
            const audioData = interaction.output_audio?.data;
            if (!audioData) {
              throw new Error('لم يُرجع نموذج الصوت بيانات صوتية لأحد المقاطع.');
            }
            const audioBuf = Buffer.from(audioData, 'base64');
            const stripped = stripWavHeaderIfPresent(audioBuf);
            return {
              pcm: stripped.pcm,
              sampleRate: stripped.sampleRate ?? 24000,
            };
          }

          const response = await ai.models.generateContent({
            model,
            contents: buildTtsContentsForModel(model, chunkText, style),
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: vName,
                  },
                },
              },
            },
          });
          const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          const base64Audio = inlinePart?.data;
          if (!base64Audio) {
            throw new Error('لم يُرجع نموذج الصوت بيانات صوتية لأحد المقاطع.');
          }
          const audioBuf = Buffer.from(base64Audio, 'base64');
          const stripped = stripWavHeaderIfPresent(audioBuf);
          const rateMatch = String(inlinePart?.mimeType || '').match(/rate=(\d+)/i);
          const sampleRate = stripped.sampleRate ?? (rateMatch ? Number.parseInt(rateMatch[1], 10) : 24000);
          return { pcm: stripped.pcm, sampleRate };
        };

        const { result: audioRes, modelUsed, fallbackUsed } = await generateWithModelFallback(
          getTtsModelChain(),
          async (model) => {
            let lastVoiceErr: unknown;
            for (const vName of voiceFallbacks.slice(0, 3)) {
              try {
                return await synthesizeViaModel(model, vName);
              } catch (err) {
                lastVoiceErr = err;
                const msg = err instanceof Error ? err.message : String(err);
                if (!/voice|INVALID_ARGUMENT|400/i.test(msg)) {
                  throw err;
                }
              }
            }
            throw lastVoiceErr;
          },
          { timeoutMs: 22_000, maxAttempts: 6 }
        );

        completedChunks++;
        responder.progress(
          'tts',
          completedChunks,
          chunks.length,
          `تم توليد المقطع الصوتي ${completedChunks} من ${chunks.length}...`
        );

        return {
          audioBytes: audioRes.pcm,
          sampleRate: audioRes.sampleRate,
          lines: chunk.lines,
          modelUsed,
          fallbackUsed,
        };
      });

      const lastModelUsed = renderedChunks[renderedChunks.length - 1]?.modelUsed || '';
      const anyFallbackUsed = renderedChunks.some((c) => c.fallbackUsed);
      const stitched = stitchWavChunks(renderedChunks, 0.22);

      return responder.done({
        audioBase64: Buffer.from(stitched.wavBytes).toString('base64'),
        mimeType: 'audio/wav',
        duration: stitched.duration,
        lineTimings: stitched.lineTimings,
        chunkCount: renderedChunks.length,
        modelUsed: lastModelUsed,
        fallbackUsed: anyFallbackUsed,
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return responder.fail(status, message);
    }
  });

  // 5. Analyze uploaded/recorded voice audio: convert to 48kHz stereo WAV, get duration, detect silences & map lines
  app.post('/api/analyze-voice', async (req, res) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stickman-voice-'));
    try {
      const { audioBase64, mimeType, lines } = req.body as {
        audioBase64: string;
        mimeType?: string;
        lines: string[];
      };
      if (!audioBase64) {
        return res.status(400).json({ error: 'الملف الصوتي مفقود.' });
      }

      const ext = mimeType?.includes('webm')
        ? 'webm'
        : mimeType?.includes('mp3') || mimeType?.includes('mpeg')
          ? 'mp3'
          : mimeType?.includes('ogg')
            ? 'ogg'
            : mimeType?.includes('m4a') || mimeType?.includes('mp4')
              ? 'm4a'
              : 'wav';

      const inPath = path.join(tmpDir, `input.${ext}`);
      const wavPath = path.join(tmpDir, 'voice.wav');
      const base64Payload = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
      fs.writeFileSync(inPath, Buffer.from(base64Payload, 'base64'));

      // Convert to 48kHz stereo WAV as specified in section 3B.1
      await runFfmpeg([
        '-v',
        'error',
        '-y',
        '-i',
        inPath,
        '-ar',
        '48000',
        '-ac',
        '2',
        wavPath,
      ]);

      // Read exact duration with ffprobe (or fall back to exact WAV byte length)
      let duration = 1.0;
      try {
        const { stdout: probeOut } = await runFfprobe([
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'default=noprint_wrappers=1:nokey=1',
          wavPath,
        ]);
        duration = Math.max(0.5, Number.parseFloat(probeOut.trim()) || 1.0);
      } catch (probeErr) {
        if (!isFfmpegMissingErr(probeErr)) throw probeErr;
        const wavSize = fs.statSync(wavPath).size;
        duration = Math.max(0.5, (wavSize - 44) / (48000 * 2 * 2));
      }

      // Detect pauses with ffmpeg silencedetect=noise=-35dB:d=0.18 (Section 3B.2)
      const { stderr: silOut } = await runFfmpeg([
        '-i',
        wavPath,
        '-af',
        'silencedetect=noise=-35dB:d=0.18',
        '-f',
        'null',
        '-',
      ]).catch((e) => ({ stdout: '', stderr: String(e.stderr || '') }));

      const silences: Array<{ start: number; end: number }> = [];
      let pendingStart: number | null = null;
      for (const line of silOut.split('\n')) {
        const sMatch = line.match(/silence_start:\s*([\d.]+)/);
        if (sMatch) pendingStart = Number.parseFloat(sMatch[1]);
        const eMatch = line.match(/silence_end:\s*([\d.]+)/);
        if (eMatch && pendingStart !== null) {
          silences.push({ start: pendingStart, end: Number.parseFloat(eMatch[1]) });
          pendingStart = null;
        }
      }
      if (pendingStart !== null && pendingStart < duration) {
        silences.push({ start: pendingStart, end: duration });
      }

      const segments = buildSpeechSegmentsFromSilences(duration, silences);
      const mappedLines = mapLinesToSegments(lines || [], segments, duration);
      const wavBase64 = fs.readFileSync(wavPath).toString('base64');

      return res.json({
        duration: Number(duration.toFixed(2)),
        segments,
        lines: mappedLines,
        wavBase64,
      });
    } catch (err) {
      if (isFfmpegMissingErr(err)) {
        return res.status(503).json({
          code: 'FFMPEG_UNAVAILABLE',
          error: 'أداة FFmpeg غير متاحة على الخادم، سيتم التحليل داخل المتصفح.',
        });
      }
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  // 6. Export 9:16 H.264 MP4 — shared encoder helper + chunked endpoints + legacy single-POST endpoint
  const exportSessions = new Map<string, { tmpDir: string; framesDir: string; createdAt: number }>();

  const cleanupStaleExportSessions = () => {
    const cutoff = Date.now() - 15 * 60 * 1000;
    for (const [sid, sess] of exportSessions.entries()) {
      if (sess.createdAt < cutoff) {
        exportSessions.delete(sid);
        fs.rmSync(sess.tmpDir, { recursive: true, force: true });
      }
    }
  };

  const encodeFramesDirToMp4 = async (params: {
    tmpDir: string;
    framesDir: string;
    fps: number;
    duration: number;
    tone: AmbientTone;
    cues: SfxCue[];
    voiceBase64?: string;
  }): Promise<Buffer> => {
    const { tmpDir, framesDir, fps, duration, tone, cues, voiceBase64 } = params;
    const sfxPath = path.join(tmpDir, 'sfx.wav');
    const outPath = path.join(tmpDir, 'out.mp4');

    const writeSfxTask = (async () => {
      const monoSfx = renderSfxMix(duration, tone, cues);
      const sfxWavBytes = encodeStereoWav(monoSfx);
      await fs.promises.writeFile(sfxPath, Buffer.from(sfxWavBytes));
    })();

    if (voiceBase64) {
      const rawVoicePath = path.join(tmpDir, 'voice_raw.audio');
      const voiceWavPath = path.join(tmpDir, 'voice.wav');
      const rawV = voiceBase64.includes(',') ? voiceBase64.split(',')[1] : voiceBase64;
      const prepVoiceTask = (async () => {
        await fs.promises.writeFile(rawVoicePath, Buffer.from(rawV, 'base64'));
        await runFfmpeg([
          '-v',
          'error',
          '-y',
          '-i',
          rawVoicePath,
          '-ar',
          '48000',
          '-ac',
          '2',
          voiceWavPath,
        ]);
      })();

      await Promise.all([writeSfxTask, prepVoiceTask]);

      await runFfmpeg([
        '-v',
        'error',
        '-y',
        '-framerate',
        String(fps),
        '-i',
        path.join(framesDir, '%05d.jpg'),
        '-i',
        voiceWavPath,
        '-i',
        sfxPath,
        '-filter_complex',
        '[1:a]aresample=48000,apad[v];[2:a]volume=0.35[s];[v][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89[a]',
        '-map',
        '0:v',
        '-map',
        '[a]',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-tune',
        'fastdecode',
        '-crf',
        '23',
        '-bf',
        '0',
        '-g',
        '48',
        '-threads',
        '0',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-shortest',
        outPath,
      ]);
    } else {
      await writeSfxTask;
      await runFfmpeg([
        '-v',
        'error',
        '-y',
        '-framerate',
        String(fps),
        '-i',
        path.join(framesDir, '%05d.jpg'),
        '-i',
        sfxPath,
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-tune',
        'fastdecode',
        '-crf',
        '23',
        '-bf',
        '0',
        '-g',
        '48',
        '-threads',
        '0',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-af',
        'alimiter=limit=0.90',
        '-shortest',
        outPath,
      ]);
    }

    return fs.promises.readFile(outPath);
  };

  app.post('/api/export-mp4/start', async (_req, res) => {
    const ffmpegReady = await isFfmpegAvailable();
    if (!ffmpegReady) {
      return res.json({ sessionId: '', ffmpegReady: false });
    }
    cleanupStaleExportSessions();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stickman-export-'));
    const framesDir = path.join(tmpDir, 'frames');
    fs.mkdirSync(framesDir, { recursive: true });
    const sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    exportSessions.set(sessionId, { tmpDir, framesDir, createdAt: Date.now() });
    return res.json({ sessionId, ffmpegReady: true });
  });

  app.post(
    '/api/export-mp4/chunk-bin',
    express.raw({ type: 'application/octet-stream', limit: '64mb' }),
    async (req, res) => {
      try {
        const sessionId = String(req.query.sessionId || '');
        const startIndex = Math.max(0, Number.parseInt(String(req.query.startIndex || '0'), 10) || 0);
        const sess = exportSessions.get(sessionId);
        if (!sess) {
          return res.status(404).json({ error: 'انتهت جلسة التصدير. حاول مرة أخرى.' });
        }
        const bodyBuf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        const frames = unpackJpegFramesBinary(bodyBuf);
        await Promise.all(
          frames.map((frame, i) => {
            const file = path.join(sess.framesDir, `${String(startIndex + i).padStart(5, '0')}.jpg`);
            return fs.promises.writeFile(file, frame);
          })
        );
        return res.json({ ok: true, count: frames.length });
      } catch (err) {
        const { status, message } = formatApiError(err);
        return res.status(status).json({ error: message });
      }
    }
  );

  app.post('/api/export-mp4/chunk', async (req, res) => {
    try {
      const { sessionId, startIndex = 0, frames } = req.body as {
        sessionId: string;
        startIndex: number;
        frames: string[];
      };
      const sess = exportSessions.get(sessionId);
      if (!sess) {
        return res.status(404).json({ error: 'انتهت جلسة التصدير. حاول مرة أخرى.' });
      }
      if (!Array.isArray(frames) || frames.length === 0) {
        return res.status(400).json({ error: 'دفعة الإطارات فارغة.' });
      }
      await Promise.all(
        frames.map((frame, i) => {
          const raw = frame.includes(',') ? frame.split(',')[1] : frame;
          const file = path.join(sess.framesDir, `${String(startIndex + i).padStart(5, '0')}.jpg`);
          return fs.promises.writeFile(file, Buffer.from(raw, 'base64'));
        })
      );
      return res.json({ ok: true, count: frames.length });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/export-mp4/finish', async (req, res) => {
    const {
      sessionId,
      fps = 24,
      duration,
      tone = 'room',
      cues = [],
      voiceBase64,
    } = req.body as {
      sessionId: string;
      fps?: number;
      duration: number;
      tone: AmbientTone;
      cues: SfxCue[];
      voiceBase64?: string;
    };
    const sess = exportSessions.get(sessionId);
    if (!sess) {
      return res.status(404).json({ error: 'جلسة التصدير غير موجودة.' });
    }
    try {
      const frameFiles = fs.readdirSync(sess.framesDir);
      if (frameFiles.length === 0) {
        return res.status(400).json({ error: 'لا توجد إطارات للتصدير.' });
      }
      const mp4Buffer = await encodeFramesDirToMp4({
        tmpDir: sess.tmpDir,
        framesDir: sess.framesDir,
        fps,
        duration,
        tone,
        cues,
        voiceBase64,
      });
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', 'attachment; filename="stickman-reel.mp4"');
      return res.send(mp4Buffer);
    } catch (err) {
      if (isFfmpegMissingErr(err)) {
        return res.status(503).json({
          code: 'FFMPEG_UNAVAILABLE',
          error: 'أداة FFmpeg غير متاحة على الخادم، جاري التصدير عبر المتصفح.',
        });
      }
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    } finally {
      exportSessions.delete(sessionId);
      fs.rmSync(sess.tmpDir, { recursive: true, force: true });
    }
  });

  app.post('/api/export-mp4', async (req, res) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stickman-export-'));
    try {
      const {
        frames,
        fps = 24,
        duration,
        tone = 'room',
        cues = [],
        voiceBase64,
      } = req.body as {
        frames: string[];
        fps?: number;
        duration: number;
        tone: AmbientTone;
        cues: SfxCue[];
        voiceBase64?: string;
      };

      if (!Array.isArray(frames) || frames.length === 0) {
        return res.status(400).json({ error: 'لا توجد إطارات للتصدير.' });
      }

      const framesDir = path.join(tmpDir, 'frames');
      fs.mkdirSync(framesDir, { recursive: true });

      for (let i = 0; i < frames.length; i++) {
        const raw = frames[i].includes(',') ? frames[i].split(',')[1] : frames[i];
        const file = path.join(framesDir, `${String(i).padStart(5, '0')}.jpg`);
        fs.writeFileSync(file, Buffer.from(raw, 'base64'));
      }

      const mp4Buffer = await encodeFramesDirToMp4({
        tmpDir,
        framesDir,
        fps,
        duration,
        tone,
        cues,
        voiceBase64,
      });
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', 'attachment; filename="stickman-reel.mp4"');
      return res.send(mp4Buffer);
    } catch (err) {
      if (isFfmpegMissingErr(err)) {
        return res.status(503).json({
          code: 'FFMPEG_UNAVAILABLE',
          error: 'أداة FFmpeg غير متاحة على الخادم، جاري التصدير عبر المتصفح.',
        });
      }
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Stickman Comedy Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
