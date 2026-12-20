import test from 'node:test';
import assert from 'node:assert/strict';
import { ThinkingLevel } from '@google/genai';
import {
  AllModelsExhaustedError,
  DEFAULT_TEXT_MODEL_CHAIN,
  DEFAULT_TTS_MODEL_CHAIN,
  ModelHealthTracker,
  adaptConfigForModel,
  buildTtsContentsForModel,
  classifyGeminiError,
  generateWithModelFallback,
  resolveModelChain,
} from './geminiFallback';

test('resolveModelChain orders defaults strongest-first and filters deprecated models', () => {
  assert.deepEqual(resolveModelChain(DEFAULT_TEXT_MODEL_CHAIN), [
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
  ]);
  assert.deepEqual(resolveModelChain(DEFAULT_TTS_MODEL_CHAIN), [
    'gemini-3.8-flash-lite-tts',
    'gemini-3.8-flash-tts',
    'gemini-2.5-flash-preview-tts',
    'gemini-2.5-pro-preview-tts',
  ]);
  // Deprecated models are stripped even if passed in env override
  const overridden = resolveModelChain(
    DEFAULT_TEXT_MODEL_CHAIN,
    'gemini-2.0-flash, gemini-1.5-pro, gemini-4-hydrogen'
  );
  assert.equal(overridden[0], 'gemini-4-hydrogen');
  assert.equal(overridden.includes('gemini-2.0-flash'), false);
  assert.equal(overridden.includes('gemini-1.5-pro'), false);
});

test('classifyGeminiError detects 429 quota, 503 transient, 404 unsupported, and 403 auth errors', () => {
  const quota = classifyGeminiError(new Error('429 RESOURCE_EXHAUSTED: Please retry in 25s'));
  assert.equal(quota.isQuota, true);
  assert.equal(quota.shouldFallback, true);
  assert.equal(quota.status, 429);
  assert.equal(quota.retryAfterMs, 25_000);

  const unavailable = classifyGeminiError(new Error('503 Service Unavailable: overloaded'));
  assert.equal(unavailable.shouldFallback, true);
  assert.equal(unavailable.status, 503);

  const auth = classifyGeminiError(new Error('403 PERMISSION_DENIED'));
  assert.equal(auth.isAuthError, true);
  assert.equal(auth.shouldFallback, false);
});

test('ModelHealthTracker skips cooling-down models until cooldown expires', () => {
  const tracker = new ModelHealthTracker();
  const chain = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  tracker.markRateLimited('gemini-4-hydrogen', 30_000, 1000);

  assert.deepEqual(tracker.getOrderedCandidates(chain, 5000), [
    'gemini-3.1-flash-lite',
    'gemini-4-hydrogen',
  ]);

  // After 30s passes, primary recovers and returns to front of queue
  assert.deepEqual(tracker.getOrderedCandidates(chain, 32_000), [
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
  ]);
});

test('generateWithModelFallback automatically falls back across multiple models on 429/404 and remembers cooldown', async () => {
  const tracker = new ModelHealthTracker();
  const chain = ['gemini-4-hydrogen', 'gemini-3.1-pro-preview', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];
  const now = 10_000;
  const calls: string[] = [];

  const first = await generateWithModelFallback(
    chain,
    async (model) => {
      calls.push(model);
      if (model === 'gemini-4-hydrogen') {
        throw new Error('429 RESOURCE_EXHAUSTED: quota exceeded');
      }
      if (model === 'gemini-3.1-pro-preview') {
        throw new Error('404 NOT_FOUND: model not available');
      }
      return `ok-from-${model}`;
    },
    { tracker, nowFn: () => now, sleepFn: async () => {} }
  );

  assert.equal(first.result, 'ok-from-gemini-3.1-flash-lite');
  assert.equal(first.modelUsed, 'gemini-3.1-flash-lite');
  assert.equal(first.fallbackUsed, true);
  assert.deepEqual(calls, ['gemini-4-hydrogen', 'gemini-3.1-pro-preview', 'gemini-3.1-flash-lite']);

  // Immediate follow-up request goes straight to healthy fallback without wasting a 429 call
  const secondCalls: string[] = [];
  const second = await generateWithModelFallback(
    chain,
    async (model) => {
      secondCalls.push(model);
      return `direct-${model}`;
    },
    { tracker, nowFn: () => now + 2000, sleepFn: async () => {} }
  );
  assert.equal(second.modelUsed, 'gemini-3.1-flash-lite');
  assert.deepEqual(secondCalls, ['gemini-3.1-flash-lite']);
});

test('generateWithModelFallback throws AllModelsExhaustedError when every model hits 429', async () => {
  const tracker = new ModelHealthTracker();
  await assert.rejects(
    () =>
      generateWithModelFallback(
        ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        async () => {
          throw new Error('429 RESOURCE_EXHAUSTED');
        },
        { tracker, sleepFn: async () => {} }
      ),
    (err: unknown) => {
      assert.ok(err instanceof AllModelsExhaustedError);
      assert.equal(err.status, 429);
      assert.deepEqual(err.attemptedModels, ['gemini-4-hydrogen', 'gemini-3.1-flash-lite']);
      return true;
    }
  );
});

test('adaptConfigForModel adapts thinkingConfig and strips unsupported params per Gemini series', () => {
  const hydrogenCfg = adaptConfigForModel('gemini-4-hydrogen', {
    temperature: 1.0,
    topP: 0.9,
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  });
  assert.equal('temperature' in hydrogenCfg, false);
  assert.equal('topP' in hydrogenCfg, false);
  assert.equal(hydrogenCfg.thinkingConfig?.thinkingLevel, ThinkingLevel.LOW);

  const heliumCfg = adaptConfigForModel('gemini-helium', {
    temperature: 0.9,
    topP: 0.8,
    topK: 40,
    candidateCount: 2,
    thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
  });
  assert.equal('temperature' in heliumCfg, false);
  assert.equal('topP' in heliumCfg, false);
  assert.equal('topK' in heliumCfg, false);
  assert.equal('candidateCount' in heliumCfg, false);
  assert.equal(heliumCfg.thinkingConfig?.thinkingLevel, ThinkingLevel.MINIMAL);

  const lite35Cfg = adaptConfigForModel('gemini-3.5-flash-lite', {
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  });
  assert.equal(lite35Cfg.thinkingConfig?.thinkingLevel, ThinkingLevel.MINIMAL);

  const liteCfg = adaptConfigForModel('gemini-3.1-flash-lite-preview', {
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  });
  assert.equal(liteCfg.thinkingConfig?.thinkingLevel, ThinkingLevel.MINIMAL);

  const flash3Cfg = adaptConfigForModel('gemini-3-flash-preview', {
    thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
  });
  assert.equal(flash3Cfg.thinkingConfig?.thinkingLevel, ThinkingLevel.LOW);

  const gen25Cfg = adaptConfigForModel('gemini-2.5-flash', {
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  });
  assert.equal('thinkingConfig' in gen25Cfg, false);
});

test('buildTtsContentsForModel uses speechMetadata only on Gemini 3.8 TTS and falls back on malformed JSON', async () => {
  const g38 = buildTtsContentsForModel('gemini-3.8-flash-tts', 'أهلاً', 'funny');
  assert.ok('speechMetadata' in g38[0].parts[0]);

  const g25 = buildTtsContentsForModel('gemini-2.5-flash-preview-tts', 'أهلاً', 'funny');
  assert.equal('speechMetadata' in g25[0].parts[0], false);

  const tracker = new ModelHealthTracker();
  const res = await generateWithModelFallback(
    ['gemini-4-hydrogen', 'gemini-3-flash-preview'],
    async (model) => {
      if (model === 'gemini-4-hydrogen') {
        return JSON.parse('{bad-json');
      }
      return { ok: true };
    },
    { tracker, sleepFn: async () => {} }
  );
  assert.equal(res.modelUsed, 'gemini-3-flash-preview');
  assert.equal(res.fallbackUsed, true);
});

test('generateWithModelFallback fails fast on timeoutMs and respects maxAttempts cap', async () => {
  const tracker = new ModelHealthTracker();
  const calls: string[] = [];

  const res = await generateWithModelFallback(
    ['slow-model', 'fast-model', 'unused-model'],
    async (model) => {
      calls.push(model);
      if (model === 'slow-model') {
        await new Promise((r) => setTimeout(r, 120));
        return 'too-late';
      }
      return 'fast-ok';
    },
    { tracker, timeoutMs: 25, maxAttempts: 2, sleepFn: async () => {} }
  );

  assert.equal(res.result, 'fast-ok');
  assert.equal(res.modelUsed, 'fast-model');
  assert.deepEqual(calls, ['slow-model', 'fast-model']);

  // Verify maxAttempts stops after N attempts instead of walking all 12 models
  const attempts: string[] = [];
  await assert.rejects(
    () =>
      generateWithModelFallback(
        ['m1', 'm2', 'm3', 'm4'],
        async (m) => {
          attempts.push(m);
          throw new Error('503 OVERLOADED');
        },
        { tracker: new ModelHealthTracker(), maxAttempts: 2, sleepFn: async () => {} }
      ),
    (err: unknown) => err instanceof AllModelsExhaustedError && attempts.length === 2
  );
});

