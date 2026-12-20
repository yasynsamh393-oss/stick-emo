import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractAndRepairJson,
  unwrapIdeasArray,
  validateProducePayload,
  validateScriptPayload,
} from './aiResponseParser';
import { buildIdeaGenerationRulebookPrompt, buildProduceRulebookPrompt } from './sceneRules';

test('extractAndRepairJson handles markdown code fences, prose preamble, trailing commas, and truncated arrays/objects', () => {
  const fenced = `إليك النتيجة المطلوبة:
\`\`\`json
{
  "shots": [
    { "label": "البداية", "set": "cairo_street", },
  ],
}
\`\`\``;
  const parsed = extractAndRepairJson(fenced) as { shots: Array<{ label: string }> };
  assert.equal(parsed.shots.length, 1);
  assert.equal(parsed.shots[0].label, 'البداية');

  // Truncated mid-way inside 2nd shot
  const truncatedProduce = `{
  "tone": "room",
  "characterCast": [{ "name": "البطل" }],
  "shots": [
    { "label": "لقطة 1", "set": "ahwa_baladi", "sfxName": "pop", "actors": [{ "name": "البطل", "x": 350, "y": 1200, "dir": 1, "pose": "stand", "eyes": "open", "mouth": "smile" }] },
    { "label": "لقطة 2 ناقصة", "set": "cairo_stre`;
  const repaired = validateProducePayload(extractAndRepairJson(truncatedProduce));
  assert.equal((repaired.shots as unknown[]).length, 1);
});

test('unwrapIdeasArray accepts direct arrays or wrapped objects and rejects empty arrays', () => {
  const wrapped = unwrapIdeasArray({ ideas: [{ id: '1', title: 'فكرة' }] });
  assert.equal(wrapped.length, 1);
  assert.equal(wrapped[0].id, '1');

  assert.throws(() => unwrapIdeasArray({ ideas: [] }), /EMPTY_MODEL_RESPONSE/);
  assert.throws(() => unwrapIdeasArray([]), /EMPTY_MODEL_RESPONSE/);
});

test('validateScriptPayload cleans stray emotion tags from plain lines and auto-aligns missing ttsLines', () => {
  const res = validateScriptPayload({
    lines: ['[surprise] الجملة الأولى', 'الجملة الثانية'],
    ttsLines: ['[amusement] الجملة الأولى'],
  });
  assert.deepEqual(res.lines, ['الجملة الأولى', 'الجملة الثانية']);
  assert.equal(res.ttsLines.length, 2);
  assert.ok(res.ttsLines[1].includes('الجملة الثانية'));

  assert.throws(() => validateScriptPayload({ lines: [], ttsLines: [] }), /EMPTY_MODEL_RESPONSE/);
});

test('validateProducePayload rejects zero-shot payloads and supports array or wrapped project', () => {
  assert.throws(() => validateProducePayload({ tone: 'room', shots: [] }), /EMPTY_MODEL_RESPONSE/);
  const arr = validateProducePayload([{ label: 'شوت', set: 'cairo_street', actors: [] }]);
  assert.equal((arr.shots as unknown[]).length, 1);
});

test('buildProduceRulebookPrompt with focusSets drastically trims irrelevant scenes while keeping selected ones', () => {
  const full = buildProduceRulebookPrompt();
  const focused = buildProduceRulebookPrompt(['dentist_clinic', 'space_station']);
  assert.ok(focused.includes('dentist_clinic'));
  assert.ok(focused.includes('space_station'));
  assert.ok(focused.length < full.length * 0.25);

  const ideaRulebook = buildIdeaGenerationRulebookPrompt();
  assert.ok(ideaRulebook.includes('dentist_clinic'));
  assert.ok(ideaRulebook.includes('space_station'));
});
