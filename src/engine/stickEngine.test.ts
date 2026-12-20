import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWordBudget,
  countWords,
  buildSpeechSegmentsFromSilences,
  mapLinesToSegments,
  retimeShotsToVoice,
  getWordlessShotRange,
} from './timing';
import {
  stick,
  P,
  mixPose,
  renderProjectFrame,
  renderShotSvg,
  sanitizeSceneSvg,
  drawSet,
} from './stickEngine';
import { renderSfxMix, encodeStereoWav, synthesizeSfx, SR } from './sfxEngine';
import {
  FLAGSHIP_MICROBUS_REEL,
  FLAGSHIP_WORDLESS_REEL,
  FLAGSHIP_VOICEOVER_REEL,
} from './presets';

test('calculateWordBudget matches exact 30s, 45s, 60s guidelines', () => {
  const b30 = calculateWordBudget(30);
  assert.equal(b30.minWords, 65);
  assert.equal(b30.maxWords, 75);
  assert.equal(b30.minLines, 8);
  assert.equal(b30.maxLines, 11);

  const b45 = calculateWordBudget(45);
  assert.equal(b45.minWords, 100);
  assert.equal(b45.maxWords, 110);

  const b60 = calculateWordBudget(60);
  assert.equal(b60.minWords, 135);
  assert.equal(b60.maxWords, 150);
});

test('getWordlessShotRange scales shot count by duration', () => {
  assert.deepEqual(getWordlessShotRange(30), { min: 10, max: 13 });
  assert.deepEqual(getWordlessShotRange(45), { min: 14, max: 17 });
  assert.deepEqual(getWordlessShotRange(60), { min: 18, max: 22 });
});

test('countWords strips Google TTS emotion brackets properly', () => {
  const line = '[shock] [disbelief] دي آخر مرة 😳 أشوف فيها مرتبي سليم.';
  assert.equal(countWords(line), 8);
});

test('buildSpeechSegmentsFromSilences & mapLinesToSegments produce monotonic timings', () => {
  const segs = buildSpeechSegmentsFromSilences(10.0, [
    { start: 2.1, end: 2.5 },
    { start: 5.4, end: 5.9 },
  ]);
  assert.equal(segs.length, 3);
  assert.deepEqual(segs[0], { start: 0, end: 2.1 });
  assert.deepEqual(segs[1], { start: 2.5, end: 5.4 });
  assert.deepEqual(segs[2], { start: 5.9, end: 10.0 });

  const mapped = mapLinesToSegments(
    ['السطر الأول', 'السطر الثاني أطول شوية', 'السطر الثالث', 'السطر الرابع الأخير'],
    segs,
    10.0
  );
  assert.equal(mapped.length, 4);
  for (let i = 0; i < mapped.length; i++) {
    assert.ok(mapped[i].end > mapped[i].start);
    if (i > 0) {
      assert.ok(mapped[i].start >= mapped[i - 1].end - 0.01);
    }
  }
});

test('retimeShotsToVoice sets total duration to voice + 0.6s tail', () => {
  const { shots, duration } = retimeShotsToVoice(
    FLAGSHIP_VOICEOVER_REEL.shots,
    FLAGSHIP_VOICEOVER_REEL.lineTimings!,
    24.0
  );
  assert.equal(duration, 24.6);
  assert.equal(shots[0].start, 0);
  assert.equal(shots[shots.length - 1].end, 24.6);
});

test('stick engine draws round head, accessories, and resolves IK targets cleanly', () => {
  const { svg, last } = stick({
    ...P.facepalm(),
    x: 540,
    y: 1200,
    dir: -1,
    face: { eyes: 'wide', mouth: 'scream' },
    acc: { cap: '#c8231f', glasses: '#3a3632', mustache: '#888' },
  });
  assert.ok(svg.includes('<circle'));
  assert.ok(svg.includes('#c8231f'));
  assert.ok(Number.isFinite(last.handL[0]) && Number.isFinite(last.handR[1]));
  assert.ok(last.headR === 96);

  const blended = mixPose(P.stand(), P.shock(), 0.5);
  assert.equal(blended.lean, -5);
});

test('renderProjectFrame renders all three flagship reels without NaN or empty SVG', () => {
  for (const reel of [FLAGSHIP_WORDLESS_REEL, FLAGSHIP_VOICEOVER_REEL, FLAGSHIP_MICROBUS_REEL]) {
    const f0 = renderProjectFrame(reel, 0);
    assert.ok(f0.svgInner.includes('headG'));
    assert.ok(!f0.svgInner.includes('NaN'));
    assert.equal(f0.label, reel.shots[0].label);

    const fMid = renderProjectFrame(reel, reel.duration * 0.5);
    assert.ok(!fMid.svgInner.includes('NaN'));
  }
});

test('new street/transit sets, poses, actor locomotion, and sanitizeSceneSvg work properly', () => {
  for (const s of ['microbus_inside', 'microbus_stop', 'metro_station', 'metro_inside', 'ahwa_baladi', 'supermarket', 'clinic_hospital'] as const) {
    const setSvg = drawSet(s, 0.5, 1.2);
    assert.ok(setSvg.length > 100);
    assert.ok(!setSvg.includes('NaN'));
  }

  for (const poseName of ['wave', 'drive', 'give', 'jump', 'fall', 'eat', 'typeFast', 'holdRail', 'kick', 'clap'] as const) {
    const pose = P[poseName](0.4);
    const res = stick({ ...pose, x: 540, y: 1200 });
    assert.ok(res.svg.includes('<circle') && !res.svg.includes('NaN'));
  }

  const movingShot = FLAGSHIP_MICROBUS_REEL.shots[4]; // metro run x:220 -> xEnd:740
  const startFrame = renderShotSvg(movingShot, movingShot.start);
  const endFrame = renderShotSvg(movingShot, movingShot.end - 0.01);
  assert.ok(startFrame.svgInner.includes('translate(220'));
  assert.ok(!endFrame.svgInner.includes('translate(220'));

  const dirty = '<g onclick="alert(1)"><script>bad()</script><rect x="0" y="0" width="20" height="20"/></g>';
  const cleaned = sanitizeSceneSvg(dirty);
  assert.ok(!cleaned.includes('<script'));
  assert.ok(!cleaned.includes('onclick'));
  assert.ok(cleaned.includes('<rect'));
});

test('wooden_chair, ahwa_table, and all new sets/prefabs/props render without NaN', async () => {
  const { drawSceneElement, drawProp } = await import('./stickEngine');
  const chairSvg = drawSceneElement(
    { id: 'c1', layer: 'bg', prefab: 'wooden_chair', x: 740, y: 1238, scale: 1 },
    0.5,
    1.0
  );
  assert.ok(chairSvg.includes('<rect') && !chairSvg.includes('NaN'));

  for (const s of ['restaurant_koshary', 'pharmacy_shop', 'gym_club', 'barber_shop'] as const) {
    const svg = drawSet(s, 0.5, 1.0);
    assert.ok(svg.length > 100 && !svg.includes('NaN'), `Set ${s} failed`);
  }

  for (const prefab of [
    'bicycle',
    'magic_carpet',
    'nile_felucca',
    'airplane_jet',
    'koshary_pot',
    'school_desk',
    'hospital_bed',
    'tv_stand',
    'fan_stand',
    'ac_unit',
  ] as const) {
    const svg = drawSceneElement(
      { id: `el-${prefab}`, layer: 'bg', prefab, x: 540, y: 1200, scale: 1 },
      0.4,
      1.2
    );
    assert.ok(svg.includes('<') && !svg.includes('NaN'), `Prefab ${prefab} failed`);
  }

  for (const prop of [
    'helmet',
    'stethoscope',
    'book',
    'newspaper',
    'wrench',
    'megaphone',
    'ice_cream',
    'fan_hand',
  ] as const) {
    const svg = drawProp(prop, 500, 1000, { t: 0.5 });
    assert.ok(svg.includes('<') && !svg.includes('NaN'), `Prop ${prop} failed`);
  }
});

test('sfxEngine synthesizes normalized audio and valid stereo WAV header', () => {
  const popBuf = synthesizeSfx('pop');
  assert.equal(popBuf.length, Math.floor(SR * 0.12));

  const mix = renderSfxMix(3.0, 'night', [
    { t: 0.1, name: 'tick', gainDb: -3 },
    { t: 1.0, name: 'clink', gainDb: 0 },
    { t: 2.0, name: 'alarm', gainDb: -2, d: 0.8 },
  ]);
  assert.equal(mix.length, SR * 3);

  const wav = encodeStereoWav(mix);
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
  assert.equal(wav.length, 44 + mix.length * 4);
});

test('fastExport omits feTurbulence filters and escapes XML special chars safely', async () => {
  const { ensureXmlSafeSvg } = await import('./exporter');
  const fFast = renderProjectFrame(FLAGSHIP_MICROBUS_REEL, 0.5, { fastExport: true });
  assert.ok(!fFast.svgInner.includes('<feTurbulence'));
  assert.ok(fFast.svgInner.includes('headG'));

  const xml = ensureXmlSafeSvg(fFast.svgInner, 720, 1280);
  assert.ok(xml.includes('width="720" height="1280"'));
  assert.ok(xml.includes('viewBox="0 0 1080 1920"'));

  const trickyShot = {
    ...FLAGSHIP_WORDLESS_REEL.shots[0],
    customElements: [
      {
        id: 'x1',
        layer: 'bg' as const,
        prefab: 'vendor_cart' as const,
        x: 500,
        y: 1200,
        label: 'فول & طعمية <طازة>',
      },
    ],
    effect: { type: 'thought' as const, text: '5 < 10 & مهم' },
  };
  const rendered = renderShotSvg(trickyShot, 0.2, { fastExport: true });
  assert.ok(rendered.svgInner.includes('فول &amp; طعمية &lt;طازة&gt;'));
  assert.ok(rendered.svgInner.includes('5 &lt; 10 &amp; مهم'));
});

test('all 11 outfits, 9 new accessories, 10 new sets, 15 new prefabs, and 14 new props render without NaN', async () => {
  const { drawSceneElement, drawProp } = await import('./stickEngine');
  const outfits = [
    'none',
    'tshirt',
    'hoodie',
    'suit',
    'labcoat',
    'galabeya',
    'apron',
    'jersey',
    'vest',
    'police_uniform',
    'dress',
  ] as const;

  for (const outfit of outfits) {
    const res = stick({
      ...P.stand(),
      x: 540,
      y: 1200,
      acc: {
        outfit,
        outfitColor: '#2563eb',
        tarboosh: '#991b1b',
        crown: '#f59e0b',
        turban: '#e2e8f0',
        sunglasses: '#0f172a',
        headphones: '#ef4444',
        bowtie: '#b91c1c',
        scarf: '#dc2626',
        medicalMask: '#bae6fd',
        backpack: '#b45309',
      },
    });
    assert.ok(res.svg.includes('<circle') && !res.svg.includes('NaN'), `Outfit ${outfit} failed`);
  }

  const newSets = [
    'wedding_hall',
    'football_pitch',
    'airport_terminal',
    'train_station',
    'bakery_oven',
    'classroom_school',
    'cinema_theater',
    'desert_pyramids',
    'police_station',
    'ramadan_street',
  ] as const;

  for (const s of newSets) {
    const svg = drawSet(s, 0.5, 1.0);
    assert.ok(svg.length > 100 && !svg.includes('NaN'), `New set ${s} failed`);
  }

  const newPrefabs = [
    'ambulance_vehicle',
    'bus_vehicle',
    'helicopter',
    'luggage_cart',
    'dinning_table',
    'gym_bench',
    'football_goal',
    'bakery_counter',
    'wedding_stage',
    'pyramid_monument',
    'fanous_lantern',
    'cinema_screen',
    'spotlight_beam',
    'rain_cloud',
    'fireworks_burst',
  ] as const;

  for (const prefab of newPrefabs) {
    const svg = drawSceneElement(
      { id: `np-${prefab}`, layer: 'bg', prefab, x: 540, y: 1100, scale: 1.2 },
      0.5,
      1.0
    );
    assert.ok(svg.includes('<') && !svg.includes('NaN'), `New prefab ${prefab} failed`);
  }

  const newProps = [
    'dumbbell',
    'scissors',
    'football',
    'oud_guitar',
    'frying_pan',
    'rolling_pin',
    'pizza_box',
    'gift_box',
    'flower_bouquet',
    'flashlight',
    'magic_wand',
    'passport',
    'remote_control',
    'magnifying_glass',
  ] as const;

  for (const prop of newProps) {
    const svg = drawProp(prop, 520, 1020, { t: 0.5 });
    assert.ok(svg.includes('<') && !svg.includes('NaN'), `New prop ${prop} failed`);
  }
});

test('exhaustive check: all 84 sets, 152 props, 41 outfits, 52 prefabs, 21 SFX, and SCENE_CAST_RULES render cleanly', async () => {
  const {
    SET_CATALOG,
    PROP_CATALOG,
    OUTFIT_CATALOG,
    SCENE_PREFAB_CATALOG,
    SFX_CATALOG,
  } = await import('./catalog');
  const { SCENE_CAST_RULES } = await import('./sceneRules');
  const { drawSceneElement, drawProp } = await import('./stickEngine');

  assert.ok(SET_CATALOG.length >= 84, `Expected >=84 sets, got ${SET_CATALOG.length}`);
  assert.ok(PROP_CATALOG.length >= 152, `Expected >=152 props, got ${PROP_CATALOG.length}`);
  assert.ok(OUTFIT_CATALOG.length >= 41, `Expected >=41 outfits, got ${OUTFIT_CATALOG.length}`);
  assert.ok(SFX_CATALOG.length >= 21, `Expected >=21 SFX, got ${SFX_CATALOG.length}`);

  for (const s of SET_CATALOG) {
    assert.ok(SCENE_CAST_RULES[s.value], `Missing SCENE_CAST_RULES for ${s.value}`);
    const svg = drawSet(s.value, 0.5, 1.0);
    assert.ok(svg.length > 60 && !svg.includes('NaN'), `Set ${s.value} produced invalid SVG`);
  }

  for (const p of PROP_CATALOG) {
    const svg = drawProp(p.value, 540, 1000, { t: 0.5, progress: 0.5, text: 'اختبار' });
    if (p.value === 'none') {
      assert.equal(svg, '');
    } else {
      assert.ok(svg.includes('<') && !svg.includes('NaN'), `Prop ${p.value} produced invalid SVG`);
    }
  }

  for (const o of OUTFIT_CATALOG) {
    const res = stick({
      ...P.stand(),
      x: 540,
      y: 1200,
      acc: { outfit: o.value, outfitColor: o.defaultColor },
    });
    assert.ok(res.svg.includes('<circle') && !res.svg.includes('NaN'), `Outfit ${o.value} failed`);
  }

  for (const el of SCENE_PREFAB_CATALOG) {
    const svg = drawSceneElement(
      { id: `ex-${el.value}`, layer: 'bg', prefab: el.value, x: 540, y: 1150, scale: 1 },
      0.5,
      1.0
    );
    assert.ok(typeof svg === 'string' && !svg.includes('NaN'), `Prefab ${el.value} failed`);
  }

  for (const sfx of SFX_CATALOG) {
    const buf = synthesizeSfx(sfx.value, { d: 0.6 }, 1);
    assert.ok(buf.length > 0, `SFX ${sfx.value} empty`);
    let energy = 0;
    for (let i = 0; i < buf.length; i++) {
      assert.ok(Number.isFinite(buf[i]), `SFX ${sfx.value} non-finite sample at ${i}`);
      energy += Math.abs(buf[i]);
    }
    assert.ok(energy > 0.1, `SFX ${sfx.value} silent`);
  }
});

test('exhaustive check: all 75 animations in POSE_CATALOG animate, blend, and normalize cleanly', async () => {
  const { POSE_CATALOG } = await import('./catalog');
  const { mixPose } = await import('./stickEngine');
  const { normalizeAiProduceResponse } = await import('./aiContinuity');

  assert.equal(POSE_CATALOG.length, 75, `Expected 75 poses, got ${POSE_CATALOG.length}`);
  const uniqueValues = new Set(POSE_CATALOG.map((p) => p.value));
  assert.equal(uniqueValues.size, 75, 'POSE_CATALOG must contain 75 unique poses');

  for (const entry of POSE_CATALOG) {
    assert.ok(entry.category.length > 0, `Pose ${entry.value} missing category`);
    for (const t of [0.0, 0.35, 0.7]) {
      const poseSpec = P[entry.value](t, 1.4);
      const rendered = stick({ ...poseSpec, x: 540, y: 1200, dir: 1, t });
      assert.ok(
        rendered.svg.includes('<circle') && !rendered.svg.includes('NaN'),
        `Pose ${entry.value} at t=${t} produced invalid SVG`
      );
      const blended = mixPose(P.stand(t), poseSpec, 0.5);
      const renderedBlend = stick({ ...blended, x: 540, y: 1200, dir: 1, t });
      assert.ok(
        renderedBlend.svg.includes('<circle') && !renderedBlend.svg.includes('NaN'),
        `Blended pose ${entry.value} produced invalid SVG`
      );
    }
  }

  const normalized = normalizeAiProduceResponse(
    {
      title: 'اختبار الحركات الجديدة',
      ambient: 'room',
      cues: [],
      shots: [
        {
          dur: 3,
          set: 'cairo_street',
          banner: 'تسلل ورقص',
          cam: [{ x: 540, y: 960, z: 1.0 }],
          actors: [
            { name: 'البطل', x: 300, y: 1200, dir: 1, pose: 'sneak', poseEnd: 'victoryDance', eyes: 'open', mouth: 'smile' },
            { name: 'صاحبه', x: 760, y: 1200, dir: -1, pose: 'selfie', eyes: 'happy', mouth: 'grin', prop: 'phone' },
          ],
        },
      ],
    },
    { duration: 3, mode: 'wordless' }
  );

  const [aHero, aFriend] = normalized.shots[0].actors;
  assert.equal(aHero.pose, 'sneak');
  assert.equal(aHero.poseEnd, 'victoryDance');
  assert.ok(aHero.xEnd !== undefined && aHero.xEnd > aHero.x, 'sneak auto-displaces forward');
  assert.equal(aFriend.pose, 'selfie');
  assert.equal(aFriend.propHand, 'handL', 'selfie holds phone on raised handL');
});

test('long-video ambient bed tiling (900s), 180s sfx mix, and export fps scaling stay fast and finite', async () => {
  const { synthesizeAmbientBed } = await import('./sfxEngine');
  const { getRecommendedExportFps } = await import('./exporter');

  const t0 = performance.now();
  const bed900 = synthesizeAmbientBed('room', 900);
  const elapsedMs = performance.now() - t0;
  assert.equal(bed900.length, SR * 900);
  assert.ok(elapsedMs < 4000, `900s tiled ambient bed took too long: ${elapsedMs.toFixed(0)}ms`);
  assert.ok(Number.isFinite(bed900[0]) && Number.isFinite(bed900[bed900.length - 1]));

  const mix180 = renderSfxMix(180, 'night', [
    { t: 1.5, name: 'pop', gainDb: -2 },
    { t: 95.0, name: 'whoosh', gainDb: -4 },
    { t: 175.0, name: 'ding', gainDb: -1 },
  ]);
  assert.equal(mix180.length, SR * 180);
  assert.ok(Number.isFinite(mix180[Math.floor(SR * 95)]));

  assert.equal(getRecommendedExportFps(60), 24);
  assert.equal(getRecommendedExportFps(180), 12);
  assert.equal(getRecommendedExportFps(420), 8);
  assert.equal(getRecommendedExportFps(900), 6);
});



