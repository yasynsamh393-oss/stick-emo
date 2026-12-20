import type {
  CharacterActorConfig,
  ReelProject,
  SceneElement,
  SceneElementPrefab,
  ShotConfig,
} from '../types/stickman';

export function recomputeShotTimeline(shots: ShotConfig[]): {
  shots: ShotConfig[];
  duration: number;
} {
  let cursor = 0;
  const normalized = shots.map((sh, idx) => {
    const dur = Math.max(0.5, Number((sh.end - sh.start).toFixed(2)) || 3);
    const start = Number(cursor.toFixed(2));
    const end = Number((cursor + dur).toFixed(2));
    cursor = end;
    return {
      ...sh,
      index: idx + 1,
      start,
      end,
    };
  });
  return {
    shots: normalized,
    duration: Number(Math.max(0.5, cursor).toFixed(2)),
  };
}

export function createDefaultActor(index = 0): CharacterActorConfig {
  const palette = ['#c8231f', '#1d4ed8', '#2a9d8f', '#d97706'];
  const outfits = ['hoodie', 'tshirt', 'suit', 'galabeya'] as const;
  return {
    id: `actor-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    name: index === 0 ? 'البطل' : `شخصية ${index + 1}`,
    x: index === 0 ? 440 : 680,
    y: 1200,
    s: 1.15,
    dir: index % 2 === 0 ? 1 : -1,
    pose: index === 0 ? 'walk' : 'stand',
    poseEnd: index === 0 ? 'wave' : undefined,
    eyes: 'open',
    mouth: 'smile',
    acc:
      index === 0
        ? { cap: palette[0], outfit: outfits[0], outfitColor: '#dc2626' }
        : {
            glasses: '#2b2623',
            outfit: outfits[index % outfits.length],
            outfitColor: palette[index % palette.length],
          },
    prop: 'none',
    propHand: 'handR',
  };
}

export function createDefaultSceneElement(prefab: SceneElementPrefab): SceneElement {
  const isVehicle =
    prefab === 'microbus_vehicle' ||
    prefab === 'bus_vehicle' ||
    prefab === 'ambulance_vehicle' ||
    prefab === 'helicopter' ||
    prefab === 'luggage_cart' ||
    prefab === 'toktok_vehicle' ||
    prefab === 'taxi_vehicle' ||
    prefab === 'metro_train' ||
    prefab === 'police_car' ||
    prefab === 'motorcycle' ||
    prefab === 'bicycle' ||
    prefab === 'magic_carpet' ||
    prefab === 'nile_felucca' ||
    prefab === 'airplane_jet';
  const isSkyEl =
    prefab === 'flying_clouds' ||
    prefab === 'rain_cloud' ||
    prefab === 'sun_moon' ||
    prefab === 'fireworks_burst' ||
    prefab === 'spotlight_beam' ||
    prefab === 'airplane_jet' ||
    prefab === 'helicopter' ||
    prefab === 'magic_carpet' ||
    prefab === 'ac_unit';

  const defaultY =
    prefab === 'airplane_jet' || prefab === 'helicopter'
      ? 520
      : prefab === 'magic_carpet'
        ? 760
        : isVehicle
          ? 1315
          : prefab === 'sun_moon' || prefab === 'fireworks_burst' || prefab === 'spotlight_beam'
            ? 380
            : prefab === 'flying_clouds' || prefab === 'rain_cloud' || prefab === 'ac_unit'
              ? 540
              : prefab === 'ahwa_table' ||
                  prefab === 'dinning_table' ||
                  prefab === 'school_desk' ||
                  prefab === 'bakery_counter' ||
                  prefab === 'gym_bench'
                ? 1220
                : prefab === 'wooden_chair' || prefab === 'koshary_pot' || prefab === 'fan_stand'
                  ? 1245
                  : prefab === 'hospital_bed' || prefab === 'football_goal'
                    ? 1210
                    : prefab === 'tv_stand' || prefab === 'cinema_screen'
                      ? 1050
                      : prefab === 'wedding_stage' || prefab === 'pyramid_monument'
                        ? 1190
                        : prefab === 'fanous_lantern'
                          ? 1160
                          : prefab === 'bench_seat' || prefab === 'atm_machine'
                            ? 1330
                            : prefab === 'turnstile_gate' || prefab === 'vendor_cart'
                              ? 1280
                              : 1260;

  return {
    id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    layer: prefab === 'ahwa_table' || prefab === 'dinning_table' ? 'fg' : 'bg',
    prefab,
    x: isVehicle
      ? 220
      : isSkyEl
        ? 760
        : prefab === 'ahwa_table' || prefab === 'dinning_table'
          ? 540
          : 700,
    y: defaultY,
    xEnd: isVehicle ? 820 : prefab === 'flying_clouds' || prefab === 'rain_cloud' ? 240 : undefined,
    yEnd: prefab === 'magic_carpet' ? 520 : undefined,
    scale:
      prefab === 'microbus_vehicle' || prefab === 'bus_vehicle' || prefab === 'ambulance_vehicle'
        ? 1.65
        : prefab === 'taxi_vehicle' ||
            prefab === 'police_car' ||
            prefab === 'airplane_jet' ||
            prefab === 'helicopter'
          ? 1.55
          : prefab === 'toktok_vehicle' ||
              prefab === 'nile_felucca' ||
              prefab === 'magic_carpet'
            ? 1.48
            : prefab === 'wedding_stage' || prefab === 'pyramid_monument'
              ? 1.1
              : 1,
    rot: 0,
    label:
      prefab === 'street_sign'
        ? 'رمسيس'
        : prefab === 'shop_storefront'
          ? 'بقالة'
          : prefab === 'koshary_pot'
            ? 'كشري سبايسي'
            : prefab === 'bus_vehicle'
              ? 'أتوبيس 105'
              : prefab === 'wedding_stage'
                ? 'ألف مبروك'
                : prefab === 'cinema_screen'
                  ? 'عرض حصري'
                  : undefined,
    svg:
      prefab === 'custom_svg'
        ? '<rect x="-60" y="-60" width="120" height="120" rx="16" fill="#f4a261" stroke="#151312" stroke-width="6"/><text x="0" y="10" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="26" fill="#151312">عنصر</text>'
        : undefined,
  };
}

export function createFreeStudioProject(initialDuration = 3): ReelProject {
  const dur = Math.max(1.5, Math.min(30, initialDuration));
  return {
    id: `free-${Date.now()}`,
    title: 'مشروع استوديو حر',
    mode: 'wordless',
    targetDuration: dur,
    duration: dur,
    tone: 'room',
    shots: [
      {
        id: 'free-sh-1',
        index: 1,
        start: 0,
        end: dur,
        label: 'مشهد حر #1',
        framing: 'wide',
        actionSummary: 'لقطة حرة جاهزة للتعديل بالكامل',
        soundSummary: 'بوب',
        set: 'cairo_street',
        camStart: { x: 540, y: 1040, z: 1.32, r: 0 },
        camEnd: { x: 540, y: 1030, z: 1.38, r: 0 },
        actors: [
          {
            id: 'free-actor-1',
            name: 'البطل',
            x: 340,
            y: 1200,
            xEnd: 620,
            s: 1.15,
            dir: 1,
            pose: 'walk',
            poseEnd: 'wave',
            eyes: 'happy',
            mouth: 'grin',
            acc: { cap: '#c8231f' },
            prop: 'none',
            propHand: 'handR',
          },
        ],
        customElements: [
          {
            id: 'free-el-1',
            layer: 'bg',
            prefab: 'street_sign',
            x: 770,
            y: 1120,
            scale: 0.9,
            label: 'الشارع',
          },
        ],
        light: { x: 540, y: 940, r: 950, color: '#ffd166', dark: 0.5, glow: 0.45 },
      },
    ],
    cues: [{ t: 0.1, name: 'pop', gainDb: -4 }],
    captionSuggestion: 'فيديو ستيك مان من الاستوديو الحر!',
    hashtags: ['#ستيك_مان', '#كوميديا'],
  };
}

export function addShotToProject(project: ReelProject): {
  project: ReelProject;
  newShotId: string;
} {
  const prev = project.shots[project.shots.length - 1];
  const newId = `sh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const clonedActors: CharacterActorConfig[] = prev
    ? prev.actors.map((a, idx) => ({
        ...a,
        id: `${newId}-a${idx}`,
        x: a.xEnd ?? a.x,
        y: a.yEnd ?? a.y,
        xEnd: undefined,
        yEnd: undefined,
        pose: a.poseEnd ?? a.pose,
        poseEnd: undefined,
      }))
    : [createDefaultActor(0)];

  const newShot: ShotConfig = {
    id: newId,
    index: project.shots.length + 1,
    start: project.duration,
    end: Number((project.duration + 3).toFixed(2)),
    label: `لقطة ${project.shots.length + 1}`,
    framing: prev?.framing ?? 'wide',
    actionSummary: 'لقطة جديدة',
    soundSummary: 'بوب',
    set: prev?.set ?? 'cairo_street',
    camStart: prev ? { ...prev.camEnd } : { x: 540, y: 1040, z: 1.35, r: 0 },
    camEnd: prev ? { ...prev.camEnd, z: Math.min(2.6, (prev.camEnd.z || 1.35) + 0.08) } : { x: 540, y: 1030, z: 1.42, r: 0 },
    actors: clonedActors,
    customElements: prev?.customElements
      ? prev.customElements.map((el, idx) => ({ ...el, id: `${newId}-el${idx}` }))
      : undefined,
    light: prev ? { ...prev.light } : { x: 540, y: 940, r: 950, color: '#ffd166', dark: 0.55, glow: 0.45 },
  };

  const timeline = recomputeShotTimeline([...project.shots, newShot]);
  return {
    project: {
      ...project,
      shots: timeline.shots,
      duration: timeline.duration,
      targetDuration: timeline.duration,
    },
    newShotId: newId,
  };
}

export function duplicateShotInProject(
  project: ReelProject,
  shotId: string
): { project: ReelProject; newShotId: string } {
  const idx = project.shots.findIndex((s) => s.id === shotId);
  if (idx === -1) return addShotToProject(project);
  const src = project.shots[idx];
  const newId = `sh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const copy: ShotConfig = {
    ...src,
    id: newId,
    label: `${src.label || 'لقطة'} (نسخة)`,
    camStart: { ...src.camStart },
    camEnd: { ...src.camEnd },
    light: { ...src.light },
    actors: src.actors.map((a, aIdx) => ({
      ...a,
      id: `${newId}-a${aIdx}`,
      acc: { ...a.acc },
    })),
    customElements: src.customElements?.map((el, eIdx) => ({
      ...el,
      id: `${newId}-el${eIdx}`,
    })),
    effect: src.effect ? { ...src.effect } : undefined,
  };

  const nextShots = [...project.shots];
  nextShots.splice(idx + 1, 0, copy);
  const timeline = recomputeShotTimeline(nextShots);
  return {
    project: {
      ...project,
      shots: timeline.shots,
      duration: timeline.duration,
      targetDuration: timeline.duration,
    },
    newShotId: newId,
  };
}

export function deleteShotFromProject(
  project: ReelProject,
  shotId: string
): { project: ReelProject; nextSelectedId: string } {
  if (project.shots.length <= 1) {
    return { project, nextSelectedId: project.shots[0]?.id ?? '' };
  }
  const idx = project.shots.findIndex((s) => s.id === shotId);
  const filtered = project.shots.filter((s) => s.id !== shotId);
  const timeline = recomputeShotTimeline(filtered);
  const nextIdx = Math.max(0, Math.min(idx, timeline.shots.length - 1));
  return {
    project: {
      ...project,
      shots: timeline.shots,
      duration: timeline.duration,
      targetDuration: timeline.duration,
    },
    nextSelectedId: timeline.shots[nextIdx]?.id ?? '',
  };
}

export function updateShotDuration(
  project: ReelProject,
  shotId: string,
  newDurationSec: number
): ReelProject {
  const clampedDur = Math.max(0.5, Math.min(120, Number(newDurationSec) || 1));
  const nextShots = project.shots.map((sh) =>
    sh.id === shotId ? { ...sh, end: sh.start + clampedDur } : sh
  );
  const timeline = recomputeShotTimeline(nextShots);
  return {
    ...project,
    shots: timeline.shots,
    duration: timeline.duration,
    targetDuration: timeline.duration,
  };
}

export function moveShotInProject(
  project: ReelProject,
  shotId: string,
  direction: 'up' | 'down'
): ReelProject {
  const idx = project.shots.findIndex((s) => s.id === shotId);
  if (idx === -1) return project;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= project.shots.length) return project;
  const nextShots = [...project.shots];
  const [moved] = nextShots.splice(idx, 1);
  nextShots.splice(targetIdx, 0, moved);
  const timeline = recomputeShotTimeline(nextShots);
  return {
    ...project,
    shots: timeline.shots,
    duration: timeline.duration,
    targetDuration: timeline.duration,
  };
}

export function duplicateActorInShot(shot: ShotConfig, actorIdx: number): ShotConfig {
  const src = shot.actors[actorIdx];
  if (!src) return shot;
  const copy: CharacterActorConfig = {
    ...src,
    id: `actor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `${src.name} (نسخة)`,
    x: Math.min(920, Math.round(src.x + 80)),
    xEnd: src.xEnd !== undefined ? Math.min(920, Math.round(src.xEnd + 80)) : undefined,
    acc: { ...src.acc },
  };
  return {
    ...shot,
    actors: [...shot.actors, copy],
  };
}

export function duplicateElementInShot(shot: ShotConfig, elIdx: number): ShotConfig {
  const list = shot.customElements || [];
  const src = list[elIdx];
  if (!src) return shot;
  const copy: SceneElement = {
    ...src,
    id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    x: Math.round(src.x + 60),
    y: Math.round(src.y + 30),
    xEnd: src.xEnd !== undefined ? Math.round(src.xEnd + 60) : undefined,
    yEnd: src.yEnd !== undefined ? Math.round(src.yEnd + 30) : undefined,
  };
  return {
    ...shot,
    customElements: [...list, copy],
  };
}

export function stagePointToWorldPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  cam: { x?: number; y?: number; z?: number; r?: number },
  aspectRatio?: '9:16' | '16:9'
): { x: number; y: number } {
  const viewW = aspectRatio === '16:9' ? 1920 : 1080;
  const viewH = aspectRatio === '16:9' ? 1080 : 1920;
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const vx = ((clientX - rect.left) / w) * viewW;
  const vy = ((clientY - rect.top) / h) * viewH;

  const dx = vx - viewW / 2;
  const dy = vy - viewH / 2;
  const rad = (-(cam.r ?? 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  const zoomMul = aspectRatio === '16:9' ? 0.94 : 1;
  const z = Math.max(0.2, (cam.z ?? 1) * zoomMul);

  return {
    x: Math.round((cam.x ?? 540) + rx / z),
    y: Math.round((cam.y ?? 960) + ry / z),
  };
}

export function scaleProjectDuration(
  project: ReelProject,
  targetTotalSec: number
): ReelProject {
  const minTotal = Math.max(0.5, project.shots.length * 0.5);
  const clampedTarget = Math.max(minTotal, Math.min(900, Number(targetTotalSec) || minTotal));
  const rawDurations = project.shots.map((sh) => Math.max(0.5, sh.end - sh.start || 3));
  const prevTotal = Math.max(0.5, rawDurations.reduce((acc, d) => acc + d, 0));
  const ratio = clampedTarget / prevTotal;

  const scaledShots = project.shots.map((sh, i) => {
    const dur = Number(Math.max(0.5, Math.min(120, rawDurations[i] * ratio)).toFixed(2));
    return {
      ...sh,
      start: 0,
      end: dur,
    };
  });

  const timeline = recomputeShotTimeline(scaledShots);
  const cueRatio = timeline.duration / prevTotal;
  const scaledCues = (project.cues || []).map((cue) => ({
    ...cue,
    t: Number(Math.max(0, Math.min(timeline.duration - 0.05, cue.t * cueRatio)).toFixed(2)),
  }));

  return {
    ...project,
    shots: timeline.shots,
    cues: scaledCues,
    duration: timeline.duration,
    targetDuration: timeline.duration,
  };
}

export interface SerializedProjectResult {
  project: ReelProject;
  voiceAudioBase64: string | null;
  voiceDuration: number | null;
}

export function serializeProjectToText(
  project: ReelProject,
  options?: {
    includeVoiceAudio?: boolean;
    voiceAudioBase64?: string | null;
    voiceDuration?: number | null;
  }
): string {
  const modeLabel = project.mode === 'voiceover' ? 'بتعليق صوتي' : 'صامت SFX';
  const payload: Record<string, unknown> = {
    format: 'stickman-reel-v1',
    id: project.id,
    title: project.title,
    mode: project.mode,
    ...(project.videoFormat ? { videoFormat: project.videoFormat } : {}),
    ...(project.aspectRatio ? { aspectRatio: project.aspectRatio } : {}),
    targetDuration: project.targetDuration,
    duration: project.duration,
    tone: project.tone,
    shots: project.shots.map((sh) => ({
      ...sh,
      durationSec: Number(Math.max(0.5, sh.end - sh.start).toFixed(2)),
    })),
    cues: project.cues,
    ...(project.voiceScript ? { voiceScript: project.voiceScript } : {}),
    ...(project.lineTimings && project.lineTimings.length > 0
      ? { lineTimings: project.lineTimings }
      : {}),
    ...(project.captionSuggestion ? { captionSuggestion: project.captionSuggestion } : {}),
    ...(project.hashtags && project.hashtags.length > 0 ? { hashtags: project.hashtags } : {}),
  };

  if (options?.includeVoiceAudio && options.voiceAudioBase64) {
    payload.voiceAudioBase64 = options.voiceAudioBase64;
    if (typeof options.voiceDuration === 'number') {
      payload.voiceDuration = options.voiceDuration;
    }
  }

  return [
    '=== STICKMAN REEL PROJECT v1 ===',
    `# العنوان: ${project.title || 'بدون عنوان'}`,
    `# الوضع: ${modeLabel} | المدة الكلية: ${project.duration.toFixed(1)} ث | عدد اللقطات: ${project.shots.length}`,
    '# لتحميل المشروع: الصق هذا النص كاملاً أو ارفع ملف TXT من نافذة "حفظ وتحميل المشروع".',
    '',
    JSON.stringify(payload, null, 2),
  ].join('\n');
}

function stripTextEnvelope(raw: string): string {
  let cleaned = raw.replace(/^\uFEFF/, '').trim();
  // Remove markdown code fences if present
  cleaned = cleaned
    .replace(/^```(?:json|text|txt)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Drop banner / comment lines outside JSON object
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export function parseProjectFromText(rawText: string): SerializedProjectResult {
  if (!rawText || !rawText.trim()) {
    throw new Error('الصق نص المشروع أو اختر ملفاً نصياً أولاً.');
  }

  const jsonCandidate = stripTextEnvelope(rawText);
  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(jsonCandidate);
  } catch {
    throw new Error(
      'تعذر فهم النص كمشروع صالح. تأكد من لصق نص المشروع كاملاً دون حذف الأقواس.'
    );
  }

  if (!parsedRaw || typeof parsedRaw !== 'object') {
    throw new Error('صيغة النص غير مدعومة.');
  }

  const root = parsedRaw as Record<string, unknown>;
  const data =
    root.project && typeof root.project === 'object'
      ? (root.project as Record<string, unknown>)
      : root;

  if (!Array.isArray(data.shots) || data.shots.length === 0) {
    throw new Error('النص لا يحتوي على لقطات صالحة لتحميل المشروع.');
  }

  const normalizedShots: ShotConfig[] = data.shots.map((item, idx) => {
    const raw = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const explicitDur =
      typeof raw.durationSec === 'number' && Number.isFinite(raw.durationSec)
        ? raw.durationSec
        : typeof raw.duration === 'number' && Number.isFinite(raw.duration)
          ? raw.duration
          : typeof raw.start === 'number' &&
              typeof raw.end === 'number' &&
              Number.isFinite(raw.end - raw.start) &&
              raw.end > raw.start
            ? raw.end - raw.start
            : 3;

    const dur = Math.max(0.5, Math.min(60, Number(explicitDur.toFixed(2))));

    const rawCamStart =
      raw.camStart && typeof raw.camStart === 'object'
        ? (raw.camStart as Record<string, unknown>)
        : {};
    const rawCamEnd =
      raw.camEnd && typeof raw.camEnd === 'object'
        ? (raw.camEnd as Record<string, unknown>)
        : rawCamStart;
    const rawLight =
      raw.light && typeof raw.light === 'object'
        ? (raw.light as Record<string, unknown>)
        : {};

    const rawActors = Array.isArray(raw.actors) && raw.actors.length > 0
      ? raw.actors
      : [createDefaultActor(0)];

    const actors: CharacterActorConfig[] = rawActors.map((a, aIdx) => {
      const ra = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
      return {
        id: typeof ra.id === 'string' && ra.id ? ra.id : `actor-${idx}-${aIdx}`,
        name: typeof ra.name === 'string' && ra.name ? ra.name : `شخصية ${aIdx + 1}`,
        x: typeof ra.x === 'number' && Number.isFinite(ra.x) ? ra.x : 540,
        y: typeof ra.y === 'number' && Number.isFinite(ra.y) ? ra.y : 1200,
        xEnd: typeof ra.xEnd === 'number' && Number.isFinite(ra.xEnd) ? ra.xEnd : undefined,
        yEnd: typeof ra.yEnd === 'number' && Number.isFinite(ra.yEnd) ? ra.yEnd : undefined,
        s: typeof ra.s === 'number' && Number.isFinite(ra.s) ? ra.s : 1.15,
        sEnd: typeof ra.sEnd === 'number' && Number.isFinite(ra.sEnd) ? ra.sEnd : undefined,
        dir: ra.dir === -1 || ra.dir === 0 || ra.dir === 1 ? ra.dir : 1,
        pose: (typeof ra.pose === 'string' && ra.pose ? ra.pose : 'stand') as CharacterActorConfig['pose'],
        poseEnd: typeof ra.poseEnd === 'string' ? (ra.poseEnd as CharacterActorConfig['pose']) : undefined,
        poseSpeed: typeof ra.poseSpeed === 'number' ? ra.poseSpeed : undefined,
        lean: typeof ra.lean === 'number' ? ra.lean : undefined,
        leanEnd: typeof ra.leanEnd === 'number' ? ra.leanEnd : undefined,
        head: typeof ra.head === 'number' ? ra.head : undefined,
        headEnd: typeof ra.headEnd === 'number' ? ra.headEnd : undefined,
        eyes: (typeof ra.eyes === 'string' && ra.eyes ? ra.eyes : 'open') as CharacterActorConfig['eyes'],
        mouth: (typeof ra.mouth === 'string' && ra.mouth ? ra.mouth : 'smile') as CharacterActorConfig['mouth'],
        mouthTalk: typeof ra.mouthTalk === 'boolean' ? ra.mouthTalk : undefined,
        acc: ra.acc && typeof ra.acc === 'object' ? (ra.acc as CharacterActorConfig['acc']) : {},
        hiddenLegs: typeof ra.hiddenLegs === 'boolean' ? ra.hiddenLegs : undefined,
        hiddenArms: typeof ra.hiddenArms === 'boolean' ? ra.hiddenArms : undefined,
        prop: typeof ra.prop === 'string' ? (ra.prop as CharacterActorConfig['prop']) : 'none',
        propHand:
          ra.propHand === 'handL' || ra.propHand === 'handR' || ra.propHand === 'world'
            ? ra.propHand
            : 'handR',
        propX: typeof ra.propX === 'number' ? ra.propX : undefined,
        propY: typeof ra.propY === 'number' ? ra.propY : undefined,
        propText: typeof ra.propText === 'string' ? ra.propText : undefined,
      };
    });

    const framing =
      raw.framing === 'wide' ||
      raw.framing === 'medium' ||
      raw.framing === 'closeup' ||
      raw.framing === 'detail'
        ? raw.framing
        : 'wide';

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : `loaded-sh-${idx + 1}-${Date.now()}`,
      index: idx + 1,
      start: 0,
      end: dur,
      label: typeof raw.label === 'string' ? raw.label : `لقطة ${idx + 1}`,
      framing,
      actionSummary:
        typeof raw.actionSummary === 'string' && raw.actionSummary
          ? raw.actionSummary
          : 'مشهد محمل من نص',
      soundSummary: typeof raw.soundSummary === 'string' ? raw.soundSummary : 'بوب',
      voiceLine: typeof raw.voiceLine === 'string' ? raw.voiceLine : undefined,
      set: (typeof raw.set === 'string' && raw.set ? raw.set : 'cairo_street') as ShotConfig['set'],
      timeProgress: typeof raw.timeProgress === 'number' ? raw.timeProgress : undefined,
      camStart: {
        x: typeof rawCamStart.x === 'number' ? rawCamStart.x : 540,
        y: typeof rawCamStart.y === 'number' ? rawCamStart.y : 1040,
        z: typeof rawCamStart.z === 'number' ? rawCamStart.z : 1.32,
        r: typeof rawCamStart.r === 'number' ? rawCamStart.r : 0,
      },
      camEnd: {
        x: typeof rawCamEnd.x === 'number' ? rawCamEnd.x : 540,
        y: typeof rawCamEnd.y === 'number' ? rawCamEnd.y : 1030,
        z: typeof rawCamEnd.z === 'number' ? rawCamEnd.z : 1.38,
        r: typeof rawCamEnd.r === 'number' ? rawCamEnd.r : 0,
      },
      shakeAt: typeof raw.shakeAt === 'number' ? raw.shakeAt : undefined,
      actors,
      light: {
        x: typeof rawLight.x === 'number' ? rawLight.x : 540,
        y: typeof rawLight.y === 'number' ? rawLight.y : 940,
        r: typeof rawLight.r === 'number' ? rawLight.r : 950,
        color: typeof rawLight.color === 'string' ? rawLight.color : '#ffd166',
        dark: typeof rawLight.dark === 'number' ? rawLight.dark : 0.5,
        glow: typeof rawLight.glow === 'number' ? rawLight.glow : 0.45,
        followProp: typeof rawLight.followProp === 'boolean' ? rawLight.followProp : undefined,
      },
      effect:
        raw.effect && typeof raw.effect === 'object'
          ? (raw.effect as ShotConfig['effect'])
          : undefined,
      customElements: Array.isArray(raw.customElements)
        ? (raw.customElements as SceneElement[])
        : undefined,
      blanketCover: typeof raw.blanketCover === 'boolean' ? raw.blanketCover : undefined,
      deskCover: typeof raw.deskCover === 'boolean' ? raw.deskCover : undefined,
    };
  });

  const timeline = recomputeShotTimeline(normalizedShots);
  const mode = data.mode === 'voiceover' ? 'voiceover' : 'wordless';
  const tone =
    data.tone === 'night' || data.tone === 'none' || data.tone === 'room'
      ? data.tone
      : 'room';

  const cues = Array.isArray(data.cues)
    ? data.cues
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c) => ({
          t: typeof c.t === 'number' && Number.isFinite(c.t) ? Math.max(0, c.t) : 0,
          name: (typeof c.name === 'string' && c.name ? c.name : 'pop') as ReelProject['cues'][number]['name'],
          gainDb: typeof c.gainDb === 'number' && Number.isFinite(c.gainDb) ? c.gainDb : -4,
          d: typeof c.d === 'number' && Number.isFinite(c.d) ? c.d : undefined,
        }))
    : [];

  const project: ReelProject = {
    id: typeof data.id === 'string' && data.id ? data.id : `loaded-${Date.now()}`,
    title: typeof data.title === 'string' && data.title.trim() ? data.title : 'مشروع محمل من نص',
    mode,
    videoFormat: data.videoFormat === 'long' ? 'long' : data.videoFormat === 'reel' ? 'reel' : undefined,
    aspectRatio: data.aspectRatio === '16:9' ? '16:9' : data.aspectRatio === '9:16' ? '9:16' : undefined,
    targetDuration: timeline.duration,
    duration: timeline.duration,
    tone,
    shots: timeline.shots,
    cues,
    voiceScript:
      data.voiceScript && typeof data.voiceScript === 'object'
        ? (data.voiceScript as ReelProject['voiceScript'])
        : undefined,
    lineTimings: Array.isArray(data.lineTimings)
      ? (data.lineTimings as ReelProject['lineTimings'])
      : undefined,
    captionSuggestion:
      typeof data.captionSuggestion === 'string' ? data.captionSuggestion : undefined,
    hashtags: Array.isArray(data.hashtags)
      ? data.hashtags.filter((h): h is string => typeof h === 'string')
      : undefined,
  };

  const voiceAudioBase64 =
    typeof root.voiceAudioBase64 === 'string'
      ? root.voiceAudioBase64
      : typeof data.voiceAudioBase64 === 'string'
        ? data.voiceAudioBase64
        : null;
  const voiceDuration =
    typeof root.voiceDuration === 'number'
      ? root.voiceDuration
      : typeof data.voiceDuration === 'number'
        ? data.voiceDuration
        : null;

  return { project, voiceAudioBase64, voiceDuration };
}


