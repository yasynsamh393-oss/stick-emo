import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAiProduceResponse, sanitizeIdeaToCatalog } from './aiContinuity';
import {
  buildIdeaGenerationRulebookPrompt,
  buildIdeaSystemInstruction,
  buildProduceRulebookPrompt,
  buildProduceSystemInstruction,
} from './sceneRules';

test('normalizeAiProduceResponse locks character visual identity across shots and differentiates distinct characters', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'test',
    hashtags: ['#test'],
    characterCast: [
      { name: 'البطل', cap: '#c8231f' },
      { name: 'السواق', mustache: '#1f1b18', cap: '#2b2d42' },
    ],
    shots: [
      {
        label: 'البداية',
        framing: 'wide',
        actionSummary: 'كلام في الموقف',
        soundSummary: 'بوب',
        set: 'microbus_stop',
        sfxName: 'pop',
        actors: [
          { name: 'البطل', x: 500, y: 1200, dir: 1, pose: 'stand', eyes: 'open', mouth: 'smile' },
          { name: 'السواق', x: 510, y: 1200, dir: -1, pose: 'stand', eyes: 'angry', mouth: 'frown' },
        ],
      },
      {
        label: 'الحوار',
        framing: 'medium',
        actionSummary: 'السواق بيرد',
        soundSummary: 'تيك',
        set: 'microbus_inside',
        sfxName: 'tap',
        actors: [
          // AI forgot السواق's mustache & cap in shot 2
          { name: 'السواق', x: 540, y: 1140, dir: -1, pose: 'drive', eyes: 'side', mouth: 'flat' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 10, title: 'اختبار' });
  // Character 1 & 2 in shot 1 should be separated horizontally (not overlapping at 500 & 510)
  const sh1A0 = proj.shots[0].actors[0];
  const sh1A1 = proj.shots[0].actors[1];
  assert.ok(Math.abs(sh1A1.x - sh1A0.x) >= 130);
  // السواق must retain mustache & cap in Shot 2 even though AI omitted them in Shot 2
  const sh2Driver = proj.shots[1].actors[0];
  assert.equal(sh2Driver.acc.mustache, '#1f1b18');
  assert.equal(sh2Driver.acc.cap, '#2b2d42');
});

test('normalizeAiProduceResponse enforces lockstep co-motion between flying microbus and its driver/passenger riders', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'الميكروباص طار',
    hashtags: ['#كوميديا'],
    shots: [
      {
        label: 'الميكروباص بيطير!',
        framing: 'wide',
        actionSummary: 'الميكروباص بيطير في السماء فوق السحاب بالسواق والراكب',
        soundSummary: 'ووش',
        set: 'cairo_street',
        sfxName: 'whoosh',
        sceneElements: [
          // AI placed a tiny static microbus at y=1315 and a rocket flame while riders floated separately!
          { prefab: 'microbus_vehicle', x: 300, y: 1315, scale: 0.7, layer: 'bg' },
          { prefab: 'rocket_flame', x: 100, y: 1200, layer: 'bg' },
        ],
        actors: [
          { name: 'السواق', x: 700, y: 400, s: 1.4, dir: -1, pose: 'drive', eyes: 'happy', mouth: 'grin', prop: 'steering_wheel' },
          { name: 'البطل', x: 420, y: 410, s: 1.4, dir: 1, pose: 'sit', eyes: 'wide', mouth: 'scream' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, {
    mode: 'wordless',
    duration: 8,
    title: 'ميكروباص بيطير',
  });
  const shot = proj.shots[0];
  assert.equal(shot.set, 'cairo_sky');
  const mb = shot.customElements?.find((e) => e.prefab === 'microbus_vehicle');
  assert.ok(mb);
  assert.ok((mb.scale ?? 1) >= 1.65);
  assert.ok((mb.yEnd ?? mb.y) < mb.y - 300);
  assert.ok((mb.rotEnd ?? 0) < -5);
  assert.equal(shot.effect?.type, 'speedLines');

  const mbDx = (mb.xEnd ?? mb.x) - mb.x;
  const mbDy = (mb.yEnd ?? mb.y) - mb.y;
  const driver = shot.actors[0];
  const passenger = shot.actors[1];

  // Lockstep delta: both riders move identically with the microbus across X and Y
  assert.equal((driver.xEnd ?? driver.x) - driver.x, mbDx);
  assert.equal((driver.yEnd ?? driver.y) - driver.y, mbDy);
  assert.equal((passenger.xEnd ?? passenger.x) - passenger.x, mbDx);
  assert.equal((passenger.yEnd ?? passenger.y) - passenger.y, mbDy);

  // Riders are scaled down to cabin window proportions, hide legs behind chassis, and do not collide horizontally
  assert.ok((driver.s ?? 1) <= 0.6 && (passenger.s ?? 1) <= 0.6);
  assert.equal(driver.hiddenLegs, true);
  assert.equal(passenger.hiddenLegs, true);
  assert.ok(Math.abs(driver.x - passenger.x) >= 120, 'Rider heads must stay separated in separate windows');
  assert.ok((passenger.yEnd ?? passenger.y) < 900);
});

test('normalizeAiProduceResponse allows solo actor with wings to fly freely when no vehicle is present', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'طيران فردي',
    hashtags: [],
    shots: [
      {
        label: 'بيطير بأجنحة',
        framing: 'wide',
        actionSummary: 'البطل بيطير في السماء بأجنحة',
        soundSummary: 'ووش',
        set: 'cairo_sky',
        sfxName: 'whoosh',
        actors: [
          { name: 'البطل', x: 450, y: 460, xEnd: 650, yEnd: 320, dir: 1, pose: 'armsUp', prop: 'wings', eyes: 'wide', mouth: 'O' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 6 });
  assert.ok(proj.shots[0].actors[0].y < 900);
});

test('normalizeAiProduceResponse detects symptoms and respects selected constraints + zero coordinates', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: '',
    hashtags: [],
    shots: [
      {
        label: 'دوخة وسخونية',
        framing: 'closeup',
        actionSummary: 'البطل دايخ وعنده سخونية شديدة',
        soundSummary: 'دنج',
        set: 'bedroom_night',
        sfxName: 'ding',
        sceneElements: [{ prefab: 'flying_clouds', x: 0, y: 0, layer: 'bg' }],
        actors: [{ name: 'البطل', x: 540, y: 1200, dir: 1, pose: 'slump', eyes: 'tired', mouth: 'wavy' }],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, {
    mode: 'wordless',
    duration: 8,
    constraints: { selectedProps: ['thermometer'], selectedSets: ['clinic_hospital'] },
  });
  assert.equal(proj.shots[0].set, 'clinic_hospital');
  assert.equal(proj.shots[0].actors[0].prop, 'thermometer');
  assert.ok((proj.shots[0].actors[0].acc.dizzy ?? 0) > 0);
  assert.ok((proj.shots[0].actors[0].acc.fever ?? 0) > 0);
  assert.equal(proj.shots[0].customElements?.[0].x, 0);
  assert.equal(proj.shots[0].customElements?.[0].y, 0);
});

test('normalizeAiProduceResponse casts scene-appropriate counterpart characters automatically in wide/medium shots', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'في العيادة والميكروباص',
    hashtags: [],
    shots: [
      {
        label: 'كشف سريع',
        framing: 'wide',
        actionSummary: 'المريض في العيادة',
        soundSummary: 'بوب',
        set: 'clinic_hospital',
        sfxName: 'pop',
        actors: [{ name: 'البطل', x: 350, y: 1200, dir: 1, pose: 'sit', eyes: 'tired', mouth: 'wavy' }],
      },
      {
        label: 'الأجرة',
        framing: 'wide',
        actionSummary: 'الراكب جوه الميكروباص',
        soundSummary: 'تيك',
        set: 'microbus_inside',
        sfxName: 'tap',
        actors: [{ name: 'البطل', x: 680, y: 1140, dir: -1, pose: 'give', eyes: 'open', mouth: 'flat' }],
      },
      {
        label: 'تفاصيل',
        framing: 'closeup',
        actionSummary: 'وش البطل لوحده',
        soundSummary: 'بوب',
        set: 'clinic_hospital',
        sfxName: 'pop',
        actors: [{ name: 'البطل', x: 540, y: 1200, dir: 1, pose: 'shock', eyes: 'wide', mouth: 'O' }],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 12 });
  // Clinic wide shot must cast الدكتور with glasses+syringe facing the patient
  assert.equal(proj.shots[0].actors.length, 2);
  assert.equal(proj.shots[0].actors[1].name, 'الدكتور');
  assert.equal(proj.shots[0].actors[1].prop, 'syringe');
  assert.ok(proj.shots[0].actors[1].acc.glasses);

  // Microbus inside wide shot must cast السواق with mustache+steering_wheel
  assert.equal(proj.shots[1].actors.length, 2);
  assert.equal(proj.shots[1].actors[1].name, 'السواق');
  assert.equal(proj.shots[1].actors[1].prop, 'steering_wheel');
  assert.ok(proj.shots[1].actors[1].acc.mustache);

  // Closeup solo shot must NOT inject extra actors
  assert.equal(proj.shots[2].actors.length, 1);
});

test('idea and produce rulebook prompts include scene cast rules and visual motion guidelines', () => {
  const ideaRules = buildIdeaGenerationRulebookPrompt();
  const produceRules = buildProduceRulebookPrompt();
  assert.ok(ideaRules.includes('clinic_hospital'));
  assert.ok(ideaRules.includes('cairo_sky'));
  assert.ok(ideaRules.includes('suggestedCharacters'));
  assert.ok(produceRules.includes('الدكتور'));
  assert.ok(produceRules.includes('السواق'));
});

test('normalizeAiProduceResponse fixes floating ahwa_baladi actors, missing chair, hand mismatch, table Y, and label headroom', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'في القهوة',
    hashtags: [],
    shots: [
      {
        label: 'القهوجي بيقدم الشاي',
        framing: 'wide',
        actionSummary: 'القهوجي بيقدم الشاي للزبون',
        soundSummary: 'كلينك',
        set: 'ahwa_baladi',
        sfxName: 'clink',
        camX: 540,
        camY: 1320,
        camStartZ: 1.9,
        sceneElements: [
          { prefab: 'ahwa_table', x: 540, y: 1340, layer: 'bg' },
        ],
        actors: [
          {
            name: 'القهوجي',
            x: 340,
            y: 740,
            dir: 1,
            pose: 'give',
            eyes: 'happy',
            mouth: 'open',
            prop: 'tea_glass',
            propHand: 'handL',
          },
          {
            name: 'الزبون',
            x: 740,
            y: 740,
            dir: -1,
            pose: 'sit',
            eyes: 'open',
            mouth: 'O',
          },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 6 });
  const shot = proj.shots[0];
  const waiter = shot.actors[0];
  const customer = shot.actors[1];

  // Neither actor floats at y=740; both are grounded cleanly near floor y=1150..1255
  assert.ok(waiter.y >= 1150 && waiter.y <= 1255, `Expected grounded waiter Y, got ${waiter.y}`);
  assert.ok(customer.y >= 1150 && customer.y <= 1255, `Expected grounded customer Y, got ${customer.y}`);

  // Waiter holding tea_glass while giving uses extended handR
  assert.equal(waiter.propHand, 'handR');

  // Sitting customer receives a wooden_chair underneath him automatically
  const chair = shot.customElements?.find((el) => el.prefab === 'wooden_chair');
  assert.ok(chair, 'Expected automatic wooden_chair behind sitting customer');
  assert.ok(Math.abs(chair.x - customer.x) < 40);

  // ahwa_table is raised from 1340 to waist height (1205..1245) in fg
  const table = shot.customElements?.find((el) => el.prefab === 'ahwa_table');
  assert.ok(table);
  assert.equal(table.layer, 'fg');
  assert.ok(table.y >= 1205 && table.y <= 1245);

  // Camera headroom keeps actor cap/head top well below the top label banner (screenY >= 240)
  const minActorTopY = Math.min(...shot.actors.map((a) => a.y - 400 * (a.s ?? 1.15)));
  const headScreenY = 960 + (minActorTopY - shot.camStart.y) * shot.camStart.z;
  assert.ok(headScreenY >= 240, `Expected headScreenY >= 240 to clear top banner, got ${headScreenY}`);
});

test('normalizeAiProduceResponse couples riders onto magic_carpet with visible legs and strips exterior vehicles from interior sets', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'بساط سحري',
    hashtags: [],
    shots: [
      {
        label: 'طيران بالبساط',
        framing: 'wide',
        actionSummary: 'البطل وصاحبه راكبين فوق البساط السحري بيطيروا في السما',
        soundSummary: 'ووش',
        set: 'cairo_sky',
        sfxName: 'whoosh',
        sceneElements: [{ prefab: 'magic_carpet', x: 300, y: 1050, xEnd: 740, yEnd: 460 }],
        actors: [
          { name: 'البطل', x: 200, y: 900, dir: 1, pose: 'sit', eyes: 'happy', mouth: 'grin' },
          { name: 'صاحبه', x: 800, y: 600, dir: -1, pose: 'armsUp', eyes: 'wide', mouth: 'O' },
        ],
      },
      {
        label: 'جوه الميكروباص',
        framing: 'wide',
        actionSummary: 'دفع الأجرة',
        soundSummary: 'بوب',
        set: 'microbus_inside',
        sfxName: 'pop',
        sceneElements: [{ prefab: 'microbus_vehicle', x: 540, y: 1200 }],
        actors: [
          { name: 'السواق', x: 280, y: 1140, dir: 1, pose: 'drive', eyes: 'open', mouth: 'flat', prop: 'steering_wheel' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 8 });
  const carpetShot = proj.shots[0];
  const carpet = carpetShot.customElements?.find((e) => e.prefab === 'magic_carpet');
  assert.ok(carpet);
  const dx = (carpet.xEnd ?? carpet.x) - carpet.x;
  const dy = (carpet.yEnd ?? carpet.y) - carpet.y;
  for (const rider of carpetShot.actors) {
    assert.equal(rider.hiddenLegs, false);
    assert.equal((rider.xEnd ?? rider.x) - rider.x, dx);
    assert.equal((rider.yEnd ?? rider.y) - rider.y, dy);
  }

  // Interior microbus shot must strip hallucinated exterior microbus_vehicle shell
  const interiorShot = proj.shots[1];
  assert.equal(
    interiorShot.customElements?.some((e) => e.prefab === 'microbus_vehicle') ?? false,
    false
  );
});

test('sanitizeIdeaToCatalog rejects out-of-catalog places/items and system instructions cover all models', () => {
  const dirtyGroundIdea = {
    id: 'raw-1',
    title: 'رحلة المغارة الغريبة',
    format: 'كوميدي',
    labels: ['يا ساتر'],
    hook: 'دخل كهف بركاني على كوكب زحل',
    escalation: 'لقى وحش صخري عملاق',
    punchline: 'طلع كابوس',
    suggestedSet: 'alien_volcano_cave',
    suggestedElements: ['microbus_vehicle', 'giant_dragon', 'magic_carpet'],
    suggestedProps: ['lightsaber', 'tea_glass'],
    suggestedSymptoms: ['laser_eyes', 'dizzy'],
    suggestedCharacters: [],
  };

  const cleanedGround = sanitizeIdeaToCatalog(dirtyGroundIdea, 'wordless', 30);
  assert.equal(cleanedGround.suggestedSet, 'cairo_street');
  assert.deepEqual(cleanedGround.suggestedElements, ['microbus_vehicle', 'magic_carpet']);
  assert.deepEqual(cleanedGround.suggestedProps, ['tea_glass']);
  assert.deepEqual(cleanedGround.suggestedSymptoms, ['dizzy']);
  assert.ok(cleanedGround.suggestedCharacters.length >= 1);

  const dirtyFlyingIdea = {
    ...dirtyGroundIdea,
    id: 'raw-2',
    escalation: 'ركب تنين طاير في السماء',
  };
  const cleanedFlying = sanitizeIdeaToCatalog(dirtyFlyingIdea, 'wordless', 30);
  assert.equal(cleanedFlying.suggestedSet, 'cairo_sky');

  const ideaSys = buildIdeaSystemInstruction();
  const produceSys = buildProduceSystemInstruction();
  assert.ok(ideaSys.includes('restaurant_koshary') && ideaSys.includes('magic_carpet'));
  assert.ok(produceSys.includes('اقتران الراكب بالمركبة') && produceSys.includes('microbus_vehicle'));
});

test('normalizeAiProduceResponse preserves outfits and new accessories across shots and couples riders onto helicopter', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'فرح وطيران',
    hashtags: [],
    characterCast: [
      {
        name: 'العريس',
        outfit: 'suit',
        outfitColor: '#1e293b',
        tarboosh: '#991b1b',
        sunglasses: '#0f172a',
        bowtie: '#b91c1c',
      },
      {
        name: 'صاحبه',
        outfit: 'hoodie',
        outfitColor: '#dc2626',
        backpack: '#b45309',
      },
    ],
    shots: [
      {
        label: 'قاعة الفرح',
        framing: 'wide',
        actionSummary: 'العريس واقف في الكوشة',
        soundSummary: 'بوب',
        set: 'wedding_hall',
        sfxName: 'pop',
        actors: [
          { name: 'العريس', x: 400, y: 1200, dir: 1, pose: 'stand', eyes: 'happy', mouth: 'grin' },
        ],
      },
      {
        label: 'إنزال هليكوبتر',
        framing: 'wide',
        actionSummary: 'العريس وصاحبه راكبين طيارة هليكوبتر بتطير في السما',
        soundSummary: 'ووش',
        set: 'cairo_sky',
        sfxName: 'whoosh',
        sceneElements: [
          { prefab: 'helicopter', x: 350, y: 980, xEnd: 720, yEnd: 480, layer: 'bg' },
        ],
        actors: [
          // Omitted outfits/accessories in Shot 2 intentionally to verify continuity preservation
          { name: 'العريس', x: 200, y: 1200, dir: 1, pose: 'wave', eyes: 'happy', mouth: 'grin' },
          { name: 'صاحبه', x: 800, y: 1200, dir: -1, pose: 'armsUp', eyes: 'wide', mouth: 'O' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 10 });
  const shot2 = proj.shots[1];
  const groom2 = shot2.actors[0];
  const friend2 = shot2.actors[1];

  assert.equal(groom2.acc.outfit, 'suit');
  assert.equal(groom2.acc.outfitColor, '#1e293b');
  assert.equal(groom2.acc.tarboosh, '#991b1b');
  assert.equal(groom2.acc.sunglasses, '#0f172a');
  assert.equal(friend2.acc.outfit, 'hoodie');
  assert.equal(friend2.acc.backpack, '#b45309');

  const heli = shot2.customElements?.find((e) => e.prefab === 'helicopter');
  assert.ok(heli);
  const dx = (heli.xEnd ?? heli.x) - heli.x;
  const dy = (heli.yEnd ?? heli.y) - heli.y;
  assert.equal((groom2.xEnd ?? groom2.x) - groom2.x, dx);
  assert.equal((groom2.yEnd ?? groom2.y) - groom2.y, dy);
  assert.equal((friend2.xEnd ?? friend2.x) - friend2.x, dx);
  assert.equal((friend2.yEnd ?? friend2.y) - friend2.y, dy);
});

test('all SET_CATALOG items have SCENE_CAST_RULES and sanitizeIdeaToCatalog accepts new wedding/pyramids/props', async () => {
  const { SET_CATALOG } = await import('./catalog');
  const { SCENE_CAST_RULES } = await import('./sceneRules');
  for (const s of SET_CATALOG) {
    assert.ok(SCENE_CAST_RULES[s.value], `Missing SCENE_CAST_RULES entry for ${s.value}`);
  }

  const cleaned = sanitizeIdeaToCatalog(
    {
      id: 'new-1',
      title: 'فرح في الهرم',
      format: 'فرح',
      labels: ['الكوشة'],
      hook: 'العريس جاهز',
      escalation: 'البوكيه طار',
      punchline: 'الألعاب النارية ضربت',
      suggestedSet: 'wedding_hall',
      suggestedElements: ['wedding_stage', 'pyramid_monument', 'invalid_thing'],
      suggestedProps: ['flower_bouquet', 'magic_wand', 'laser_sword'],
      suggestedCharacters: ['العريس', 'العروسة'],
    },
    'wordless',
    28
  );

  assert.equal(cleaned.suggestedSet, 'wedding_hall');
  assert.deepEqual(cleaned.suggestedElements, ['wedding_stage', 'pyramid_monument']);
  assert.deepEqual(cleaned.suggestedProps, ['flower_bouquet', 'magic_wand']);
});

test('enforceCameraComposition prevents horizontal edge clipping and tracks closeup/detail focal subjects without frozen cameras', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'كاميرا بشرية',
    hashtags: [],
    shots: [
      {
        label: 'حوار متباعد',
        framing: 'wide',
        actionSummary: 'كلام بين اتنين بعاد',
        soundSummary: 'بوب',
        set: 'public_park',
        sfxName: 'pop',
        camX: 540,
        camY: 1050,
        camStartZ: 1.85,
        camEndZ: 1.85,
        camEndX: 540,
        camEndY: 1050,
        actors: [
          { name: 'البطل', x: 180, y: 1200, dir: -1, pose: 'stand', eyes: 'open', mouth: 'smile' },
          { name: 'صاحبه', x: 900, y: 1200, dir: 1, pose: 'stand', eyes: 'open', mouth: 'flat' },
        ],
      },
      {
        label: 'صدمة البطل',
        framing: 'closeup',
        actionSummary: 'البطل مصدوم',
        soundSummary: 'جاسب',
        set: 'public_park',
        sfxName: 'gasp',
        camX: 780,
        camY: 1050,
        camStartZ: 1.8,
        actors: [
          { name: 'البطل', x: 280, y: 1200, dir: 1, pose: 'shock', eyes: 'wide', mouth: 'scream' },
        ],
      },
      {
        label: 'تفاصيل المنبه',
        framing: 'detail',
        actionSummary: 'المنبه بيرن',
        soundSummary: 'ألارم',
        set: 'bedroom_night',
        sfxName: 'alarm',
        camX: 850,
        camY: 600,
        camStartZ: 2.3,
        blanketCover: true,
        actors: [
          {
            name: 'البطل',
            x: 520,
            y: 1120,
            dir: -1,
            pose: 'lie',
            eyes: 'closed',
            mouth: 'flat',
            prop: 'alarm_clock',
            propHand: 'world',
            propX: 205,
            propY: 1125,
          },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 9 });
  const shWide = proj.shots[0];
  const visHalfW = 540 / shWide.camStart.z;
  assert.ok(180 - 95 >= shWide.camStart.x - visHalfW, 'Left actor must not be chopped off left edge');
  assert.ok(900 + 95 <= shWide.camStart.x + visHalfW, 'Right actor must not be chopped off right edge');
  assert.ok(
    shWide.camEnd.z !== shWide.camStart.z || shWide.camEnd.y !== shWide.camStart.y,
    'Camera should have gentle subtle motion instead of being frozen'
  );
  assert.equal(shWide.actors[0].dir, 1);
  assert.equal(shWide.actors[1].dir, -1);

  const shClose = proj.shots[1];
  assert.ok(Math.abs(shClose.camStart.x - 280) <= 130);

  const shDetail = proj.shots[2];
  assert.ok(Math.abs(shDetail.camStart.x - 205) <= 130);
  assert.ok(shDetail.shakeAt !== undefined, 'Alarm shot should trigger impact shake');
});

test('normalizeAiProduceResponse fixes moonwalking/treadmill locomotion, hand-prop physics, and bogus steering_wheel', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'حركة وأدوات',
    hashtags: [],
    shots: [
      {
        label: 'مشي وموبايل',
        framing: 'wide',
        actionSummary: 'البطل ماشي شمال وصاحبه بياكل',
        soundSummary: 'تيك',
        set: 'cairo_street',
        sfxName: 'tap',
        actors: [
          { name: 'البطل', x: 740, xEnd: 460, y: 1200, dir: 1, pose: 'walk', eyes: 'open', mouth: 'flat', prop: 'phone', propHand: 'handR' },
          { name: 'صاحبه', x: 300, y: 1200, dir: 1, pose: 'eat', eyes: 'happy', mouth: 'open', prop: 'ice_cream', propHand: 'handL' },
          { name: 'تالت', x: 540, y: 1200, dir: 1, pose: 'walk', eyes: 'open', mouth: 'flat', prop: 'steering_wheel' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 6 });
  const a0 = proj.shots[0].actors[0];
  const a1 = proj.shots[0].actors[1];
  const a2 = proj.shots[0].actors[2];

  assert.equal(a0.dir, -1, 'Actor walking left must face left (no moonwalking)');
  assert.equal(a1.propHand, 'handR', 'Eating pose holds food in extended mouth handR');
  assert.equal(a2.prop, 'none', 'Bogus steering_wheel stripped when walking without vehicle');
  assert.ok(a2.xEnd !== undefined && a2.xEnd > a2.x, 'Walk pose without xEnd receives real displacement');
});

test('normalizeAiProduceResponse grounds furniture cleanly, rescues sky prefabs off floor, strips mismatched covers, and applies scene lighting', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'تنظيف الأثاث والإضاءة',
    hashtags: [],
    shots: [
      {
        label: 'حفل وغلطات',
        framing: 'wide',
        actionSummary: 'فرح في الصبح',
        soundSummary: 'كلينك',
        set: 'beach_sea',
        sfxName: 'clink',
        blanketCover: true,
        deskCover: true,
        lightDark: 0.72,
        sceneElements: [
          { prefab: 'ac_unit', x: 540, y: 1320, layer: 'fg' },
          { prefab: 'dinning_table', x: 340, y: 1380, layer: 'bg' },
          { prefab: 'dinning_table', x: 350, y: 1380, layer: 'bg' },
        ],
        actors: [
          { name: 'البطل', x: 340, y: 1200, dir: -1, pose: 'stand', eyes: 'happy', mouth: 'grin', hiddenLegs: true },
          { name: 'صاحبه', x: 740, y: 1200, dir: 1, pose: 'sit', eyes: 'open', mouth: 'smile' },
        ],
      },
      {
        label: 'عيادة وسرير',
        framing: 'wide',
        actionSummary: 'المريض على السرير والدكتور بيكشف',
        soundSummary: 'بوب',
        set: 'clinic_hospital',
        sfxName: 'pop',
        sceneElements: [{ prefab: 'hospital_bed', x: 380, y: 600, layer: 'fg' }],
        actors: [
          { name: 'المريض', x: 800, y: 1200, dir: -1, pose: 'lie', eyes: 'tired', mouth: 'flat' },
          { name: 'الدكتور', x: 390, y: 1200, dir: 1, pose: 'point', eyes: 'open', mouth: 'open', prop: 'syringe', propHand: 'handL' },
        ],
      },
      {
        label: 'سهر بالموبايل',
        framing: 'wide',
        actionSummary: 'البطل سهران على الموبايل في الضلمة',
        soundSummary: 'تاب',
        set: 'bedroom_night',
        sfxName: 'tap',
        blanketCover: true,
        actors: [
          { name: 'البطل', x: 600, y: 1145, dir: -1, pose: 'phone', eyes: 'tired', mouth: 'smile', prop: 'phone', propHand: 'handR' },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 12 });
  const shBeach = proj.shots[0];
  assert.equal(shBeach.blanketCover, false, 'Mismatched blanketCover stripped from beach_sea');
  assert.equal(shBeach.deskCover, false, 'Mismatched deskCover stripped from beach_sea');
  assert.equal(shBeach.actors[0].hiddenLegs, false, 'Standing hero keeps visible legs once invalid blanket stripped');
  assert.ok(shBeach.light.dark <= 0.34, 'Bright daylight beach set must not be muddy/dark');

  const ac = shBeach.customElements?.find((e) => e.prefab === 'ac_unit');
  assert.ok(ac && ac.y < 600 && ac.layer === 'bg', 'AC unit rescued off floor up onto upper wall');

  const tables = shBeach.customElements?.filter((e) => e.prefab === 'dinning_table') ?? [];
  assert.equal(tables.length, 1, 'Duplicate stacked table deduplicated');
  assert.equal(tables[0].layer, 'fg');
  assert.ok(tables[0].y >= 1205 && tables[0].y <= 1245);
  assert.ok(Math.abs(tables[0].x - 540) < 40, 'Colliding table centered cleanly between the two actors');

  const shClinic = proj.shots[1];
  const bed = shClinic.customElements?.find((e) => e.prefab === 'hospital_bed');
  assert.ok(bed && bed.y >= 1215 && bed.y <= 1265);
  const patient = shClinic.actors[0];
  const doctor = shClinic.actors[1];
  assert.ok(Math.abs(patient.x - bed.x) < 40, 'Lying patient aligned cleanly onto hospital bed');
  assert.ok(Math.abs(doctor.x - bed.x) >= 200, 'Doctor stays cleanly separated from bed');
  assert.equal(doctor.propHand, 'handR', 'Pointing doctor holds syringe in extended handR');

  const shNight = proj.shots[2];
  assert.equal(shNight.blanketCover, true);
  assert.equal(shNight.actors[0].propHand, 'handL', 'Phone pose raises phone in handL');
  assert.equal(shNight.light.color, '#4aa3ff', 'Night phone scene emits blue screen light');
  assert.equal(shNight.light.followProp, true);
});

test('all AI rulebooks and script instructions include 100% of expanded sets, poses, props, outfits, prefabs, and SFX', async () => {
  const {
    SET_CATALOG,
    POSE_CATALOG,
    PROP_CATALOG,
    OUTFIT_CATALOG,
    SCENE_PREFAB_CATALOG,
    SFX_CATALOG,
  } = await import('./catalog');
  const {
    SCENE_CAST_RULES,
    buildScriptSystemInstruction,
  } = await import('./sceneRules');

  const ideaSys = buildIdeaSystemInstruction();
  const ideaRules = buildIdeaGenerationRulebookPrompt();
  const scriptSys = buildScriptSystemInstruction();
  const produceSys = buildProduceSystemInstruction();

  const validSetIds = new Set(SET_CATALOG.map((s) => s.value));
  const validPoseIds = new Set(POSE_CATALOG.map((p) => p.value));
  const validPropIds = new Set(PROP_CATALOG.map((p) => p.value));
  const validOutfitIds = new Set(OUTFIT_CATALOG.map((o) => o.value));
  const validPrefabIds = new Set(SCENE_PREFAB_CATALOG.map((e) => e.value));

  for (const s of SET_CATALOG) {
    assert.ok(ideaSys.includes(s.value), `ideaSys missing set ${s.value}`);
    assert.ok(ideaRules.includes(s.value), `ideaRules missing set ${s.value}`);
    assert.ok(scriptSys.includes(s.value), `scriptSys missing set ${s.value}`);
    assert.ok(produceSys.includes(s.value), `produceSys missing set ${s.value}`);

    const rule = SCENE_CAST_RULES[s.value];
    assert.ok(rule && validSetIds.has(rule.set));
    for (const el of rule.recommendedElements) {
      assert.ok(validPrefabIds.has(el), `Invalid recommended element ${el} in ${s.value}`);
    }
    for (const role of rule.roles) {
      assert.ok(validPoseIds.has(role.defaultPose), `Invalid defaultPose ${role.defaultPose} in ${s.value}`);
      assert.ok(validPropIds.has(role.defaultProp), `Invalid defaultProp ${role.defaultProp} in ${s.value}`);
      if (role.acc.outfit) {
        assert.ok(validOutfitIds.has(role.acc.outfit), `Invalid outfit ${role.acc.outfit} in ${s.value}`);
      }
    }
  }

  for (const p of POSE_CATALOG) {
    assert.ok(ideaSys.includes(p.value), `ideaSys missing pose ${p.value}`);
    assert.ok(ideaRules.includes(p.value), `ideaRules missing pose ${p.value}`);
    assert.ok(scriptSys.includes(p.value), `scriptSys missing pose ${p.value}`);
    assert.ok(produceSys.includes(p.value), `produceSys missing pose ${p.value}`);
  }

  for (const pr of PROP_CATALOG.filter((x) => x.value !== 'none')) {
    assert.ok(ideaSys.includes(pr.value), `ideaSys missing prop ${pr.value}`);
    assert.ok(produceSys.includes(pr.value), `produceSys missing prop ${pr.value}`);
  }

  for (const out of OUTFIT_CATALOG.filter((x) => x.value !== 'none')) {
    assert.ok(ideaSys.includes(out.value), `ideaSys missing outfit ${out.value}`);
    assert.ok(produceSys.includes(out.value), `produceSys missing outfit ${out.value}`);
  }

  for (const sf of SFX_CATALOG) {
    assert.ok(ideaSys.includes(sf.value), `ideaSys missing sfx ${sf.value}`);
    assert.ok(ideaRules.includes(sf.value), `ideaRules missing sfx ${sf.value}`);
    assert.ok(scriptSys.includes(sf.value), `scriptSys missing sfx ${sf.value}`);
    assert.ok(produceSys.includes(sf.value), `produceSys missing sfx ${sf.value}`);
  }
});

test('normalizeAiProduceResponse supports new poses (selfie, cookStir, moonwalk, poseEnd) and new SFX cues', () => {
  const raw = {
    tone: 'room',
    captionSuggestion: 'تجربة الحركات والمؤثرات الجديدة',
    hashtags: [],
    shots: [
      {
        label: 'فضاء وليزر',
        framing: 'wide',
        actionSummary: 'رائد الفضاء بيعمل مون ووك وبيضرب ليزر',
        soundSummary: 'ليزر',
        set: 'space_station',
        sfxName: 'laser_zap',
        sfxName2: 'applause',
        actors: [
          {
            name: 'رائد الفضاء',
            x: 420,
            y: 1200,
            dir: 1,
            pose: 'moonwalk',
            poseEnd: 'victoryDance',
            eyes: 'happy',
            mouth: 'grin',
            outfit: 'astronaut_suit',
            outfitColor: '#3b82f6',
            prop: 'phone',
            propHand: 'handR',
          },
          {
            name: 'الشيف',
            x: 720,
            y: 1200,
            dir: -1,
            pose: 'cookStir',
            eyes: 'open',
            mouth: 'smile',
            prop: 'frying_pan',
            propHand: 'handL',
          },
        ],
      },
      {
        label: 'سيلفي النصر',
        framing: 'medium',
        actionSummary: 'بياخد سيلفي',
        soundSummary: 'كاش',
        set: 'gaming_cyber',
        sfxName: 'cash_register',
        actors: [
          {
            name: 'رائد الفضاء',
            x: 540,
            y: 1200,
            dir: 1,
            pose: 'selfie',
            eyes: 'happy',
            mouth: 'grin',
            prop: 'phone',
            propHand: 'handR',
          },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, { mode: 'wordless', duration: 10 });
  const sh1 = proj.shots[0];
  assert.equal(sh1.set, 'space_station');
  assert.ok(sh1.shakeAt !== undefined, 'laser_zap shot should trigger impact shake');
  const astro = sh1.actors[0];
  assert.equal(astro.pose, 'moonwalk');
  assert.equal(astro.poseEnd, 'victoryDance');
  assert.ok(astro.xEnd !== undefined && astro.xEnd < astro.x, 'Moonwalk glides backwards when xEnd omitted');
  assert.equal(sh1.actors[1].propHand, 'handR', 'cookStir uses handR for stirring prop');

  const sh2 = proj.shots[1];
  assert.equal(sh2.actors[0].propHand, 'handL', 'selfie uses handL for phone');
  assert.equal(sh2.actors[0].acc.outfit, 'astronaut_suit');

  assert.equal(proj.cues.length, 3);
  assert.deepEqual(
    proj.cues.map((c) => c.name),
    ['laser_zap', 'applause', 'cash_register']
  );
});

test('browser FFmpeg-free fallbacks detect silences, encode stereo WAV, and pick video recorder mime cleanly', async () => {
  const { detectSilencesFromPcm, encodeStereoWavBytesFromChannels } = await import('./clientVoiceAnalyzer');
  const { chooseSupportedRecorderMimeType, isFfmpegUnavailableError } = await import('./exporter');

  const sr = 1000;
  const pcm = new Float32Array(2000);
  for (let i = 0; i < 600; i++) pcm[i] = 0.25 * Math.sin(i * 0.2);
  // 0.6s..1.2s silent gap (>= 0.18s)
  for (let i = 1200; i < 2000; i++) pcm[i] = 0.25 * Math.sin(i * 0.2);

  const silences = detectSilencesFromPcm(pcm, sr, -35, 0.18);
  assert.equal(silences.length, 1);
  assert.ok(silences[0].start >= 0.58 && silences[0].end <= 1.24);

  const wav = encodeStereoWavBytesFromChannels(pcm, pcm, 48000);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
  assert.equal(wav.length, 44 + pcm.length * 4);

  const mp4Choice = chooseSupportedRecorderMimeType((m) => m.startsWith('video/mp4'));
  assert.equal(mp4Choice.ext, 'mp4');
  const webmChoice = chooseSupportedRecorderMimeType((m) => m === 'video/webm;codecs=vp9,opus');
  assert.equal(webmChoice.ext, 'webm');

  assert.equal(isFfmpegUnavailableError(500, { error: 'spawn ffmpeg ENOENT' }), true);
  assert.equal(isFfmpegUnavailableError(503, { code: 'FFMPEG_UNAVAILABLE' }), true);
  assert.equal(isFfmpegUnavailableError(400, { error: 'bad input' }), false);
});

test('long-form 15-min (900s) timing, 16:9 SVG rendering, fantasy/pyramids catalog, giant/dwarf scale, and 12 TTS voices', async () => {
  const { calculateWordBudget, formatDurationLabel, getWordlessShotRange } = await import('./timing');
  const { GEMINI_TTS_VOICES, FAST_PRODUCER_MODEL_CHAIN } = await import('./geminiFallback');
  const { FLAGSHIP_EPIC_REEL, PRESET_WORDLESS_IDEAS, PRESET_VOICEOVER_IDEAS } = await import('./presets');
  const { renderProjectFrame } = await import('./stickEngine');
  const { ensureXmlSafeSvg, getRecommendedExportFps } = await import('./exporter');

  assert.equal(GEMINI_TTS_VOICES.length, 24);
  assert.equal(FAST_PRODUCER_MODEL_CHAIN.length, 14);
  assert.ok(PRESET_WORDLESS_IDEAS.length >= 18);
  assert.ok(PRESET_VOICEOVER_IDEAS.length >= 16);

  const budget900 = calculateWordBudget(900);
  assert.ok(budget900.maxLines >= 70 && budget900.maxWords > 1000);
  const range900 = getWordlessShotRange(900);
  assert.ok(range900.min >= 60 && range900.max <= 100);
  assert.equal(formatDurationLabel(900), '15 دقيقة');
  assert.equal(formatDurationLabel(150), '2د 30ث');
  assert.equal(getRecommendedExportFps(900), 6);
  assert.equal(getRecommendedExportFps(30), 24);

  const wideSvg = ensureXmlSafeSvg('<rect width="10" height="10"/>', 1280, 720, '16:9');
  assert.ok(wideSvg.includes('viewBox="0 0 1920 1080"'));

  const normalized = normalizeAiProduceResponse(
    {
      tone: 'room',
      captionSuggestion: 'test',
      hashtags: ['#test'],
      characterCast: [
        { name: 'العملاق', outfit: 'giant_fur', s: 1.85 },
        { name: 'القزم', outfit: 'dwarf_apron', s: 0.68 },
      ],
      shots: [
        {
          label: 'بناء الهرم',
          framing: 'wide',
          actionSummary: 'بناء',
          soundSummary: 'نحت',
          set: 'pyramid_construction',
          sfxName: 'thud',
          sceneElements: [{ prefab: 'giant_pyramid_wip', x: 750, y: 1220 }],
          actors: [
            { name: 'العملاق', x: 380, y: 1210, dir: 1, pose: 'carryHeavy', eyes: 'wide', mouth: 'O', s: 1.85, prop: 'giant_club', propHand: 'handR' },
            { name: 'القزم', x: 680, y: 1210, dir: -1, pose: 'think', eyes: 'happy', mouth: 'grin', s: 0.68, prop: 'chisel_mallet', propHand: 'handR' },
          ],
        },
      ],
    },
    { mode: 'wordless', duration: 300, videoFormat: 'long', aspectRatio: '16:9' }
  );

  assert.equal(normalized.videoFormat, 'long');
  assert.equal(normalized.aspectRatio, '16:9');
  assert.ok((normalized.shots[0].actors[0].s ?? 0) >= 1.8, 'Giant scale should stay >= 1.8');
  assert.ok((normalized.shots[0].actors[1].s ?? 99) <= 0.72, 'Dwarf scale should stay <= 0.72');

  for (const sh of FLAGSHIP_EPIC_REEL.shots) {
    const mid = (sh.start + sh.end) / 2;
    const f = renderProjectFrame(FLAGSHIP_EPIC_REEL, mid, { aspectRatio: '16:9' });
    assert.ok(f.svgInner.length > 500);
    assert.ok(!f.svgInner.includes('NaN'), `Shot ${sh.id} rendered NaN`);
    assert.ok(!f.svgInner.includes('undefined'), `Shot ${sh.id} rendered undefined`);
  }
});

test('530-line director rulebook is embedded in system instructions and Pro/Hydrogen chain ranks strongest models first', async () => {
  const { DIRECTOR_MASTER_RULES_LINES, SCRIPTWRITER_MASTER_RULES_LINES } = await import('./directorRulebook');
  const { buildScriptSystemInstruction } = await import('./sceneRules');
  const { PRODUCER_DIRECTOR_MODEL_CHAIN, adaptConfigForModel } = await import('./geminiFallback');
  const { ThinkingLevel } = await import('@google/genai');

  assert.ok(
    DIRECTOR_MASTER_RULES_LINES.length >= 500,
    `Expected >= 500 director rules, got ${DIRECTOR_MASTER_RULES_LINES.length}`
  );
  assert.ok(SCRIPTWRITER_MASTER_RULES_LINES.length >= 50);

  const produceSys = buildProduceSystemInstruction();
  assert.ok(produceSys.includes('RULE 021 [AIRPORT-NOT-SKY]'));
  assert.ok(produceSys.includes('DIRECTIVE 530'));

  const scriptSys = buildScriptSystemInstruction();
  assert.ok(scriptSys.includes('SCRIPT-01:'));

  const ideaSys = buildIdeaSystemInstruction();
  assert.ok(ideaSys.includes('SCRIPT-01:'));

  // Strongest fast-capable models come BEFORE flash-lite in PRODUCER_DIRECTOR_MODEL_CHAIN
  assert.equal(PRODUCER_DIRECTOR_MODEL_CHAIN[0], 'gemini-helium');
  assert.equal(PRODUCER_DIRECTOR_MODEL_CHAIN[1], 'gemini-4-hydrogen');
  assert.equal(PRODUCER_DIRECTOR_MODEL_CHAIN[2], 'gemini-3.1-pro-preview');
  assert.equal(PRODUCER_DIRECTOR_MODEL_CHAIN[3], 'gemini-3-pro-preview');
  assert.ok(PRODUCER_DIRECTOR_MODEL_CHAIN.length >= 14);

  const proCfg = adaptConfigForModel('gemini-3.1-pro-preview', {
    thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
  });
  assert.equal(proCfg.thinkingConfig?.thinkingLevel, ThinkingLevel.MEDIUM);
});

test('splitTextIntoTtsChunks and stitchWavChunks stitch 2,000-word 15-min scripts into continuous 24kHz WAV with exact timings', async () => {
  const { splitTextIntoTtsChunks, stitchWavChunks } = await import('./wavUtils');
  const { countWords } = await import('./timing');

  // Build ~2,000-word 80-line script (25 words per line * 80 lines = 2,000 words)
  const sampleLine = Array.from({ length: 25 }, (_, i) => `كلمة${i + 1}`).join(' ');
  const fullScript = Array.from({ length: 80 }, (_, idx) => `[excitement] سطر ${idx + 1} ${sampleLine}`).join('\n');

  const chunks = splitTextIntoTtsChunks(fullScript, 175, 1350);
  assert.ok(chunks.length >= 10, `Expected >= 10 TTS chunks for 2,000 words, got ${chunks.length}`);
  const totalChunkLines = chunks.reduce((sum, c) => sum + c.lines.length, 0);
  assert.equal(totalChunkLines, 80);
  for (const ch of chunks) {
    assert.ok(countWords(ch.text) <= 190, `Chunk exceeded safe limit: ${countWords(ch.text)} words`);
    assert.ok(!ch.text.includes('[excitement]'), 'Emotion tags must be stripped before TTS');
  }

  // Synthesize fake 1-second 24kHz mono PCM chunks and stitch with 0.25s gaps
  const makeFakePcm = (seconds: number, sampleRate = 24000) => {
    const n = Math.round(seconds * sampleRate);
    return new Uint8Array(n * 2);
  };

  const stitched = stitchWavChunks(
    chunks.slice(0, 4).map((c) => ({
      audioBytes: makeFakePcm(2.0, 24000),
      sampleRate: 24000,
      lines: c.lines,
    })),
    0.25
  );

  // 4 chunks * 2.0s + 3 gaps * 0.25s = 8.75s
  assert.ok(Math.abs(stitched.duration - 8.75) < 0.02, `Expected 8.75s stitched duration, got ${stitched.duration}`);
  assert.equal(String.fromCharCode(...stitched.wavBytes.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...stitched.wavBytes.slice(8, 12)), 'WAVE');
  assert.ok(stitched.lineTimings.length > 0);
  for (let i = 1; i < stitched.lineTimings.length; i++) {
    assert.ok(stitched.lineTimings[i].start >= stitched.lineTimings[i - 1].start);
  }
});

test('16:9 airport_terminal regression prevents cairo_sky float above plane and keeps Giant + hero heads below caption pill', async () => {
  const { enforceCameraComposition } = await import('./aiContinuity');

  // Exact scenario from user screenshot ("الطيارات خارج الصالة")
  const raw = {
    tone: 'room',
    captionSuggestion: 'المطار',
    hashtags: [],
    shots: [
      {
        label: 'الطيارات خارج الصالة',
        framing: 'wide',
        actionSummary: 'المسافر واقف في صالة المطار بيتفرج على الطيارات خارج الصالة',
        soundSummary: 'همهمة المطار',
        set: 'cairo_sky', // AI hallucinated sky set!
        sfxName: 'pop',
        camX: 540,
        camY: 960,
        camStartZ: 1.32,
        sceneElements: [
          { prefab: 'airplane_jet', x: 540, y: 490, scale: 1.4, layer: 'bg' },
        ],
        actors: [
          {
            name: 'المسافر',
            x: 540,
            y: 720,
            s: 1.15,
            dir: 1,
            pose: 'stand',
            eyes: 'open',
            mouth: 'flat',
            prop: 'wings',
          },
        ],
      },
    ],
  };

  const proj = normalizeAiProduceResponse(raw, {
    mode: 'wordless',
    duration: 4,
    aspectRatio: '16:9',
  });

  const sh = proj.shots[0];
  assert.equal(sh.set, 'airport_terminal', 'Airport terminal cue must override cairo_sky');
  assert.ok(sh.actors[0].y >= 1150, `Expected grounded actor Y >= 1150, got ${sh.actors[0].y}`);
  assert.equal(sh.actors[0].prop, 'none', 'Stray angel wings stripped on grounded terminal shot');

  // Verify 16:9 screen coordinates for head top & feet (viewH=1080, zoomMul=0.94)
  const actor = sh.actors[0];
  const minTopY = actor.y - 420 * (actor.s ?? 1.15);
  const footY = actor.y + 25;
  const effZ = sh.camStart.z * 0.94;
  const headScreenY = 540 + (minTopY - sh.camStart.y) * effZ;
  const footScreenY = 540 + (footY - sh.camStart.y) * effZ;
  assert.ok(headScreenY >= 175, `16:9 headScreenY=${headScreenY.toFixed(1)} must clear top caption pill (>=175)`);
  assert.ok(footScreenY <= 1055, `16:9 footScreenY=${footScreenY.toFixed(1)} must stay inside 1080p height`);

  // Verify Giant (s=1.85) on 16:9 also clears top caption AND keeps shoes visible
  const giantCam = enforceCameraComposition(
    { x: 540, y: 1040, z: 1.32 },
    [{ x: 380, y: 1200, s: 1.85 }, { x: 720, y: 1200, s: 0.68 }],
    'wide',
    true,
    { aspectRatio: '16:9' }
  );
  const giantTop = 1200 - 420 * 1.85;
  const giantEffZ = giantCam.z * 0.94;
  const giantHeadY = 540 + (giantTop - giantCam.y) * giantEffZ;
  const giantFootY = 540 + (1225 - giantCam.y) * giantEffZ;
  assert.ok(giantHeadY >= 175, `16:9 Giant headScreenY=${giantHeadY.toFixed(1)} must clear caption (>=175)`);
  assert.ok(giantFootY <= 1055, `16:9 Giant footScreenY=${giantFootY.toFixed(1)} must stay inside frame (<=1055)`);
});

test('packJpegFramesBinary and unpackJpegFramesBinary roundtrip variable-sized JPEG chunks cleanly', async () => {
  const { packJpegFramesBinary, unpackJpegFramesBinary } = await import('./binaryFrames');
  const f1 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  const f2 = new Uint8Array([0xff, 0xd8, 4, 5]);
  const f3 = new Uint8Array(512).fill(0xab);

  const packed = packJpegFramesBinary([f1, f2, f3]);
  const unpacked = unpackJpegFramesBinary(packed);
  assert.equal(unpacked.length, 3);
  assert.deepEqual(Array.from(unpacked[0]), Array.from(f1));
  assert.deepEqual(Array.from(unpacked[1]), Array.from(f2));
  assert.deepEqual(Array.from(unpacked[2]), Array.from(f3));

  assert.throws(() => unpackJpegFramesBinary(new Uint8Array([1, 2])));
  assert.throws(() => unpackJpegFramesBinary(packed.subarray(0, packed.length - 10)));
});

test('cleanArabicTextField and movie/idea/script normalizers remove leaked English words while keeping Arabic and digits', async () => {
  const { cleanArabicTextField, cleanArabicHashtag, validateScriptPayload } = await import('./aiResponseParser');
  const { renderProjectFrame } = await import('./stickEngine');
  const { FLAGSHIP_WORDLESS_REEL } = await import('./presets');

  assert.equal(cleanArabicTextField('المنبه: 1760 vs 2026'), 'المنبه: 1760 ضد 2026');
  assert.equal(cleanArabicTextField('BOOM!'), 'بوم');
  assert.equal(cleanArabicTextField('OFF'), 'مقفول');
  assert.equal(cleanArabicTextField('Giant'), 'العملاق');
  assert.equal(cleanArabicTextField('تحدى في pyramid_construction اليوم (laughs)'), 'تحدى في اليوم');
  assert.equal(cleanArabicTextField('06:00'), '06:00');
  assert.equal(cleanArabicHashtag('#comedy_funny'), '');
  assert.equal(cleanArabicHashtag('#كوميديا_مصرية'), '#كوميديا_مصرية');

  const script = validateScriptPayload({
    lines: ['[surprise] البطل شاف التنين (gasps) وقال WAIT!'],
    ttsLines: ['[surprise] البطل شاف التنين (gasps) وقال WAIT!'],
  });
  assert.equal(script.lines[0], 'البطل شاف التنين وقال استنى');
  assert.ok(script.ttsLines[0].startsWith('[surprise] '));
  assert.ok(!/WAIT|gasps/i.test(script.ttsLines[0]));

  const idea = sanitizeIdeaToCatalog(
    {
      title: 'العملاق vs القزم',
      format: 'توقع vs واقع',
      labels: ['Day 1', 'OPEN'],
      suggestedSet: 'giants_kingdom',
      suggestedCharacters: ['Giant', 'Dwarf'],
    },
    'wordless',
    30
  );
  assert.equal(idea.title, 'العملاق ضد القزم');
  assert.equal(idea.format, 'توقع ضد واقع');
  assert.deepEqual(idea.labels, ['يوم 1', 'مفتوح']);
  assert.deepEqual(idea.suggestedCharacters, ['العملاق', 'القزم']);

  const movie = normalizeAiProduceResponse(
    {
      tone: 'room',
      captionSuggestion: 'فيديو جامد pyramid_construction',
      hashtags: ['#funny', '#ستيك_مان'],
      characterCast: [{ name: 'Hero' }, { name: 'Princess' }],
      shots: [
        {
          label: 'Scene 1 - BOOM',
          framing: 'wide',
          actionSummary: 'البطل يجري (running)',
          soundSummary: 'Pop / Tick',
          set: 'cairo_street',
          effectType: 'pop',
          effectText: 'WAIT!',
          sfxName: 'pop',
          actors: [
            { name: 'Hero', x: 380, y: 1200, dir: 1, pose: 'run', eyes: 'wide', mouth: 'open', prop: 'alarm_clock', propText: 'OFF' },
          ],
          sceneElements: [
            { prefab: 'taxi_vehicle', x: 700, y: 1310, label: 'TAXI' },
          ],
        },
      ],
    },
    { mode: 'wordless', duration: 20, title: 'تحدي 1 vs 2' }
  );
  assert.equal(movie.title, 'تحدي 1 ضد 2');
  assert.equal(movie.shots[0].label, 'مشهد 1 - بوم');
  assert.equal(movie.shots[0].effect?.text, 'استنى');
  assert.equal(movie.shots[0].actors[0].name, 'البطل');
  assert.equal(movie.shots[0].actors[0].propText, 'مقفول');
  assert.equal(movie.shots[0].customElements?.[0].label, 'تاكسي');
  assert.deepEqual(movie.hashtags, ['#ستيك_مان']);

  // Verify rendered SVG for taxi, atm, shopping_bag, and preset reel contains no hardcoded TAXI/ATM/SALE/OFF English text
  const frame = renderProjectFrame(FLAGSHIP_WORDLESS_REEL, 20.0);
  assert.ok(!/>OFF</.test(frame.svgInner));
  assert.ok(!/>TAXI</.test(frame.svgInner));
  assert.ok(!/>SALE</.test(frame.svgInner));
  assert.ok(!/>ATM</.test(frame.svgInner));

  const taxiFrame = renderProjectFrame(movie, 2.0);
  assert.ok(taxiFrame.svgInner.includes('تاكسي'));
  assert.ok(!/>TAXI</.test(taxiFrame.svgInner));
});

test('strict voiceover alignment rules (SCRIPT-LOCK-01..10), deterministic voice-line enforcer, and crowded Egyptian scenes', async () => {
  const { renderProjectFrame } = await import('./stickEngine');
  const { buildProduceSystemInstruction } = await import('./sceneRules');
  const produceSys = buildProduceSystemInstruction();
  assert.ok(produceSys.includes('SCRIPT-LOCK-01'));
  assert.ok(produceSys.includes('SCRIPT-LOCK-07'));
  assert.ok(produceSys.includes('SCRIPT-LOCK-10'));
  assert.ok(produceSys.includes('قانون الالتزام الصارم بسكربت الصوت والواقعية'));
  assert.ok(!produceSys.includes('لاافتات'));

  // AI drifts to living_room_tv with bland pose=stand and prop=none despite explicit voiceover line
  const aligned = normalizeAiProduceResponse(
    {
      tone: 'street',
      captionSuggestion: 'الميكروباص',
      hashtags: ['#مصر'],
      shots: [
        {
          label: 'زحمة المواصلات',
          framing: 'wide',
          actionSummary: 'واقف',
          soundSummary: 'زحمة',
          set: 'living_room_tv',
          sfxName: 'traffic',
          actors: [
            { name: 'كريم', x: 450, y: 1200, dir: 1, pose: 'stand', eyes: 'open', mouth: 'flat', prop: 'none' },
          ],
        },
        {
          label: 'في الشارع',
          framing: 'wide',
          actionSummary: 'ماشي',
          soundSummary: 'دوشة',
          set: 'office_desk',
          sfxName: 'steps',
          actors: [
            { name: 'كريم', x: 450, y: 1200, dir: 1, pose: 'stand', eyes: 'open', mouth: 'flat', prop: 'none' },
          ],
        },
      ],
    },
    {
      mode: 'voiceover',
      duration: 12,
      voiceLines: [
        'ركبت الموكرباص وبدور على الأجرة واتفاجئت إنها خلصت!',
        'نزلت الشارع في الزحمة وطلعت الموبايل وفضلت أجري!',
      ],
    }
  );

  assert.equal(aligned.shots[0].set, 'microbus_inside');
  assert.equal(aligned.shots[0].actors[0].prop, 'money');
  assert.equal(aligned.shots[0].actors[0].pose, 'shock');
  assert.equal(aligned.shots[0].actors[0].eyes, 'wide');
  assert.equal(aligned.shots[0].actors[0].mouth, 'O');

  assert.equal(aligned.shots[1].set, 'cairo_street');
  assert.equal(aligned.shots[1].actors[0].prop, 'phone');
  assert.equal(aligned.shots[1].actors[0].pose, 'run');

  // Verify all 12 crowded Egyptian/public sets render cleanly with rich detail & no English leaks
  const crowdedSets = [
    'cairo_street',
    'microbus_inside',
    'microbus_stop',
    'metro_station',
    'metro_inside',
    'ahwa_baladi',
    'wedding_hall',
    'football_pitch',
    'airport_terminal',
    'train_station',
    'bakery_oven',
    'ramadan_street',
  ] as const;

  for (const setId of crowdedSets) {
    const project = normalizeAiProduceResponse(
      {
        tone: 'room',
        captionSuggestion: 'زحمة',
        hashtags: ['#مصر'],
        shots: [
          {
            label: 'مشهد مزدحم',
            framing: 'wide',
            actionSummary: 'حركة وزحمة',
            soundSummary: 'دوشة',
            set: setId,
            sfxName: 'pop',
            actors: [
              { name: 'كريم', x: 520, y: 1180, dir: 1, pose: 'wave', eyes: 'open', mouth: 'smile', prop: 'none' },
            ],
          },
        ],
      },
      { mode: 'wordless', duration: 6, title: 'زحمة' }
    );
    const frame = renderProjectFrame(project, 1.5, { aspectRatio: '9:16' });
    assert.ok(frame.svgInner.length > 1500, `Expected rich SVG for crowded set ${setId}, got ${frame.svgInner.length}`);
    assert.ok(!frame.svgInner.includes('NaN'), `NaN found in ${setId}`);
    assert.ok(!frame.svgInner.includes('undefined'), `undefined found in ${setId}`);
    assert.ok(!/>(TAXI|ATM|SALE|OFF|OPEN)</.test(frame.svgInner), `English leak found in ${setId}`);
  }
});
