import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addShotToProject,
  createFreeStudioProject,
  deleteShotFromProject,
  duplicateShotInProject,
  updateShotDuration,
} from './projectOps';
import { ensureXmlSafeSvg } from './exporter';

test('createFreeStudioProject builds an editable starter project', () => {
  const proj = createFreeStudioProject(3);
  assert.equal(proj.shots.length, 1);
  assert.equal(proj.duration, 3);
  assert.equal(proj.shots[0].actors.length, 1);
  assert.ok((proj.shots[0].customElements?.length ?? 0) >= 1);
});

test('addShotToProject, duplicateShotInProject, updateShotDuration, and deleteShotFromProject keep monotonic timeline', () => {
  const p0 = createFreeStudioProject(3);
  const added = addShotToProject(p0);
  assert.equal(added.project.shots.length, 2);
  assert.equal(added.project.duration, 6);
  assert.deepEqual(
    added.project.shots.map((s) => [s.index, s.start, s.end]),
    [
      [1, 0, 3],
      [2, 3, 6],
    ]
  );

  const dup = duplicateShotInProject(added.project, added.project.shots[0].id);
  assert.equal(dup.project.shots.length, 3);
  assert.equal(dup.project.duration, 9);

  const resized = updateShotDuration(dup.project, dup.newShotId, 5);
  assert.equal(resized.duration, 11);
  assert.deepEqual(
    resized.shots.map((s) => [s.index, s.start, s.end]),
    [
      [1, 0, 3],
      [2, 3, 8],
      [3, 8, 11],
    ]
  );

  const deleted = deleteShotFromProject(resized, dup.newShotId);
  assert.equal(deleted.project.shots.length, 2);
  assert.equal(deleted.project.duration, 6);
});

test('ensureXmlSafeSvg escapes unescaped ampersands for strict SVG XML rasterization', () => {
  const safe = ensureXmlSafeSvg('<text>Q & A &amp; Fun</text>');
  assert.ok(safe.includes('Q &amp; A &amp; Fun'));
  assert.ok(safe.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
});

test('moveShotInProject, duplicateActorInShot, duplicateElementInShot, and stagePointToWorldPoint work accurately', async () => {
  const {
    moveShotInProject,
    duplicateActorInShot,
    duplicateElementInShot,
    stagePointToWorldPoint,
  } = await import('./projectOps');

  const p0 = createFreeStudioProject(2);
  const p1 = addShotToProject(p0).project;
  const firstId = p1.shots[0].id;
  const moved = moveShotInProject(p1, firstId, 'down');
  assert.equal(moved.shots[1].id, firstId);
  assert.equal(moved.shots[0].index, 1);
  assert.equal(moved.shots[1].index, 2);
  assert.equal(moved.shots[0].start, 0);
  assert.equal(moved.shots[1].start, 3);

  const dupActorShot = duplicateActorInShot(moved.shots[0], 0);
  assert.equal(dupActorShot.actors.length, 2);
  assert.notEqual(dupActorShot.actors[0].id, dupActorShot.actors[1].id);

  const dupElShot = duplicateElementInShot(moved.shots[1], 0);
  assert.equal(dupElShot.customElements?.length, 2);

  const ptCenter = stagePointToWorldPoint(
    165,
    293.333,
    { left: 0, top: 0, width: 330, height: 586.666 },
    { x: 540, y: 1000, z: 2, r: 0 }
  );
  assert.ok(Math.abs(ptCenter.x - 540) <= 2);
  assert.ok(Math.abs(ptCenter.y - 1000) <= 2);
});

test('scaleProjectDuration proportionally scales shot lengths and SFX cue timestamps', async () => {
  const { scaleProjectDuration } = await import('./projectOps');
  const p0 = createFreeStudioProject(4);
  const p1 = {
    ...addShotToProject(p0).project,
    cues: [
      { t: 0, name: 'pop' as const, gainDb: -4 },
      { t: 3.5, name: 'ding' as const, gainDb: -3 },
    ],
  };
  // p1 has shots of 4s and 3s => 7s total. Scale to 14s (2x)
  const scaled = scaleProjectDuration(p1, 14);
  assert.equal(scaled.duration, 14);
  assert.equal(scaled.shots[0].end - scaled.shots[0].start, 8);
  assert.equal(scaled.shots[1].end - scaled.shots[1].start, 6);
  assert.equal(scaled.cues[1].t, 7);
});

test('serializeProjectToText and parseProjectFromText roundtrip project cleanly and understand manual text edits', async () => {
  const { serializeProjectToText, parseProjectFromText } = await import('./projectOps');
  const p0 = createFreeStudioProject(3);
  const p1 = addShotToProject({ ...p0, title: 'مغامرة القهوة' }).project;
  const text = serializeProjectToText(p1);
  assert.ok(text.includes('=== STICKMAN REEL PROJECT v1 ==='));
  assert.ok(text.includes('مغامرة القهوة'));

  // Wrap in markdown fences and ensure parser extracts cleanly
  const parsed = parseProjectFromText(`\`\`\`json\n${text}\n\`\`\``);
  assert.equal(parsed.project.title, 'مغامرة القهوة');
  assert.equal(parsed.project.shots.length, 2);
  assert.equal(parsed.project.duration, 6);

  // Manual durationSec edit inside text should recompute monotonic timeline
  const editedText = text.replace('"durationSec": 3', '"durationSec": 5.5');
  const reparsed = parseProjectFromText(editedText);
  assert.equal(reparsed.project.shots[0].start, 0);
  assert.equal(reparsed.project.shots[0].end, 5.5);
  assert.equal(reparsed.project.shots[1].start, 5.5);
  assert.equal(reparsed.project.shots[1].end, 8.5);
  assert.equal(reparsed.project.duration, 8.5);

  assert.throws(() => parseProjectFromText('   '), /الصق نص المشروع/);
  assert.throws(() => parseProjectFromText('not valid project text'), /تعذر فهم النص/);
});


