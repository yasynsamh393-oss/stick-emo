import type {
  AspectRatio,
  CamKeyframe,
  CharacterActorConfig,
  PropType,
  ReelProject,
  SceneElement,
  SetType,
  ShotConfig,
  StickAccessories,
  StickEyeType,
  StickMouthType,
  StickPoseName,
} from '../types/stickman';
import { drawExtraOutfit, type ExtraOutfitType } from './extraOutfits';
import { drawExtraSet, type ExtraSetType } from './extraSets';
import { drawExtraProp, type ExtraPropType } from './extraProps';
import { EXTRA_P } from './extraPoses';

export const W = 1080;
export const H = 1920;
export const W_WIDE = 1920;
export const H_WIDE = 1080;
export const INK = '#151312';

export function getCanvasSize(aspectRatio?: AspectRatio): { viewW: number; viewH: number } {
  return aspectRatio === '16:9'
    ? { viewW: W_WIDE, viewH: H_WIDE }
    : { viewW: W, viewH: H };
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => {
  const c = clamp(k);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const back = (k: number) => {
  const c = clamp(k);
  const s = 1.9;
  return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
};
export const lin = (k: number) => clamp(k);
export const span = (t: number, a: number, b: number, f = ease) =>
  f(clamp((t - a) / Math.max(1e-5, b - a)));
export const wob = (t: number, f = 1, a = 1, ph = 0) =>
  Math.sin((t * f + ph) * Math.PI * 2) * a;
export const rad = (d: number) => (d * Math.PI) / 180;
export const pt = (x: number, y: number, ang: number, len: number): [number, number] => [
  x + Math.sin(rad(ang)) * len,
  y + Math.cos(rad(ang)) * len,
];

export type LimbSpec = [number, number] | { to: [number, number] | 'face' | 'chin' | 'head' | 'mouth' };

export interface StickPose {
  lean?: number;
  head?: number;
  aL?: LimbSpec;
  aR?: LimbSpec;
  lL?: LimbSpec;
  lR?: LimbSpec;
  rot?: number;
  dy?: number;
}

export function mixPose(a: StickPose, b: StickPose, k: number): StickPose {
  const o: Record<string, unknown> = { ...a };
  for (const key of Object.keys(b)) {
    const va = (a as Record<string, unknown>)[key];
    const vb = (b as Record<string, unknown>)[key];
    if (Array.isArray(va) && Array.isArray(vb) && typeof va[0] === 'number' && typeof vb[0] === 'number') {
      o[key] = va.map((v, i) => lerp(v as number, vb[i] as number, k));
    } else if (typeof va === 'number' && typeof vb === 'number') {
      o[key] = lerp(va, vb, k);
    } else {
      o[key] = k < 0.5 ? (va ?? vb) : vb;
    }
  }
  return o as StickPose;
}

export const P: Record<StickPoseName, (t?: number, sp?: number) => StickPose> = {
  stand: (t = 0) => ({
    lean: 0,
    aL: [12 + wob(t, 0.5, 2), 8],
    aR: [-12 - wob(t, 0.5, 2), -8],
    lL: [6, 0],
    lR: [-6, 0],
  }),
  walk: (t = 0, sp = 1.6) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: 5,
      aL: [-32 * k, 28],
      aR: [32 * k, 28],
      lL: [28 * k, -Math.max(0, -44 * k)],
      lR: [-28 * k, -Math.max(0, 44 * k)],
      dy: -Math.abs(Math.cos(t * sp * Math.PI * 2)) * 10,
    };
  },
  run: (t = 0, sp = 2.6) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: 18,
      aL: [-58 * k, 85],
      aR: [58 * k, 85],
      lL: [48 * k, -Math.max(15, -84 * k)],
      lR: [-48 * k, -Math.max(15, 84 * k)],
      dy: -Math.abs(Math.cos(t * sp * Math.PI * 2)) * 24,
    };
  },
  sit: () => ({ lean: -4, aL: [25, 40], aR: [10, 50], lL: [90, -90], lR: [84, -86] }),
  sitFloor: () => ({ lean: 4, aL: [30, 30], aR: [20, 40], lL: [80, -10], lR: [70, -20] }),
  armsUp: (t = 0) => ({
    lean: -4,
    aL: [120 + wob(t, 2, 10), 22],
    aR: [-120 - wob(t, 2, 10), -22],
    lL: [10, 0],
    lR: [-10, 0],
  }),
  shrug: (t = 0) => ({
    lean: 0,
    head: -6 + wob(t, 1.5, 3),
    aL: [62, 72],
    aR: [-62, -72],
    lL: [6, 0],
    lR: [-6, 0],
  }),
  point: (t = 0) => ({
    lean: 3,
    aL: [14, 10],
    aR: [95 + wob(t, 3, 5), 0],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  facepalm: () => ({ lean: 8, head: 14, aL: [12, 8], aR: { to: 'face' }, lL: [6, 0], lR: [-6, 0] }),
  think: (t = 0) => ({
    lean: 0,
    head: -10 + wob(t, 0.8, 3),
    aL: { to: 'chin' },
    aR: [-10, -10],
    lL: [6, 0],
    lR: [-6, 0],
  }),
  shock: (t = 0) => ({
    lean: -10,
    head: -6,
    aL: [140 + wob(t, 5, 5), -50],
    aR: [-140 - wob(t, 5, 5), 50],
    lL: [14, 0],
    lR: [-14, 0],
  }),
  headGrab: (t = 0) => ({
    lean: -4,
    head: -4 + wob(t, 6, 3),
    aL: { to: 'head' },
    aR: [-150, -30],
    lL: [12, 0],
    lR: [-12, 0],
  }),
  phone: (t = 0) => ({
    lean: 6,
    head: 18,
    aL: [30, 100 + wob(t, 2.2, 4)],
    aR: [45, 85],
    lL: [6, 0],
    lR: [-6, 0],
  }),
  lie: () => ({ rot: 90, lean: 0, aL: [8, 0], aR: [-8, 0], lL: [4, 0], lR: [-4, 0] }),
  slump: () => ({ lean: 30, head: 25, aL: [5, 0], aR: [-5, 0], lL: [8, 0], lR: [-8, 0] }),
  wave: (t = 0) => ({
    lean: -3,
    head: -4,
    aL: [14, 10],
    aR: [132 + wob(t, 3.2, 22), 28],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  drive: (t = 0) => ({
    lean: 6,
    head: 2,
    aL: [62 + wob(t, 2.2, 12), 48],
    aR: [54 - wob(t, 2.2, 12), 42],
    lL: [86, -86],
    lR: [78, -80],
    dy: wob(t, 4.5, 4),
  }),
  give: (t = 0) => ({
    lean: 10,
    head: 4,
    aL: [12, 12],
    aR: [84 + wob(t, 2.5, 6), 14],
    lL: [10, 0],
    lR: [-10, 0],
  }),
  jump: (t = 0, sp = 2.0) => {
    const arc = Math.abs(Math.sin(t * sp * Math.PI));
    return {
      lean: -6,
      head: -8,
      aL: [130, 18],
      aR: [-130, -18],
      lL: [32 * arc, -45 * arc],
      lR: [-32 * arc, -45 * arc],
      dy: -arc * 88,
    };
  },
  fall: () => ({
    rot: -78,
    lean: -12,
    head: -10,
    aL: [135, -20],
    aR: [-110, 30],
    lL: [24, -18],
    lR: [-18, -32],
    dy: 82,
  }),
  eat: (t = 0) => {
    const k = Math.max(0, Math.sin(t * 2.8 * Math.PI * 2));
    return {
      lean: 4,
      head: 8 + k * 6,
      aL: [22, 40],
      aR: k > 0.4 ? { to: 'mouth' } : [52, 65],
      lL: [6, 0],
      lR: [-6, 0],
    };
  },
  typeFast: (t = 0) => ({
    lean: 14,
    head: 20,
    aL: [46 + wob(t, 8, 12), 68 + wob(t, 10, 14)],
    aR: [42 - wob(t, 8, 12), 64 - wob(t, 10, 14)],
    lL: [88, -88],
    lR: [82, -84],
  }),
  holdRail: (t = 0) => ({
    lean: wob(t, 1.8, 5),
    head: wob(t, 1.8, 3),
    aL: [152, 12],
    aR: [20 + wob(t, 2, 10), 80],
    lL: [10, 0],
    lR: [-10, 0],
    dy: wob(t, 5.5, 3),
  }),
  kick: (t = 0) => {
    const k = 0.65 + 0.35 * Math.sin(t * 4);
    return {
      lean: -14,
      head: -4,
      aL: [42, 30],
      aR: [-52, -25],
      lL: [12, 0],
      lR: [95 * k, -14],
    };
  },
  clap: (t = 0) => {
    const s = Math.sin(t * 6 * Math.PI * 2);
    return {
      lean: -2,
      head: wob(t, 3, 4),
      aL: [68 + s * 14, 72 - s * 18],
      aR: [68 - s * 14, 72 + s * 18],
      lL: [8, 0],
      lR: [-8, 0],
      dy: -Math.abs(s) * 6,
    };
  },
  ...EXTRA_P,
};

export function defs(seed: number, fastExport = false): string {
  const filters = fastExport
    ? ''
    : `
  <filter id="paint" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="7"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.15"/></filter>
  <filter id="fiber" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .25" numOctaves="2" seed="3"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.25"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="${seed}"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>`;
  return `<defs>
  <radialGradient id="headG" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#eeede9"/><stop offset="1" stop-color="#cfcdc8"/></radialGradient>
  <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>${filters}
  </defs>`;
}

export const paintTex = (x = -1000, y = -800, w = W + 2000, h = H + 1600) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#paint)" opacity=".13" style="mix-blend-mode:multiply"/>
   <rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#fiber)" opacity=".07" style="mix-blend-mode:multiply"/>`;

export function light(
  lx: number,
  ly: number,
  r: number,
  color: string,
  dark = 0.7,
  glow = 0.5,
  id = 'L',
  fastExport = false
): string {
  const glowStyle = fastExport ? '' : ' style="mix-blend-mode:screen"';
  const gOpacity = fastExport ? glow * 0.65 : glow;
  return `<defs><radialGradient id="${id}d" cx="${lx}" cy="${ly}" r="${r}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#000" stop-opacity="${dark * 0.35}"/><stop offset="1" stop-color="#000" stop-opacity="${dark}"/></radialGradient>
    <radialGradient id="${id}g" cx="${lx}" cy="${ly}" r="${r * 0.7}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${color}" stop-opacity="${gOpacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
  <rect x="-1200" y="-1000" width="${W + 2400}" height="${H + 2000}" fill="url(#${id}d)"/>
  <rect x="-1200" y="-1000" width="${W + 2400}" height="${H + 2000}" fill="url(#${id}g)"${glowStyle}/>`;
}

export const finish = (g = 0.07, fastExport = false, viewW = W, viewH = H) =>
  fastExport
    ? `<rect width="${viewW}" height="${viewH}" fill="url(#vig)"/>`
    : `<rect width="${viewW}" height="${viewH}" fill="url(#vig)"/><rect width="${viewW}" height="${viewH}" filter="url(#grain)" opacity="${g}" style="mix-blend-mode:overlay"/>`;

export function cam(
  c: { x?: number; y?: number; z?: number; r?: number; sx?: number; sy?: number },
  inner: string,
  viewW = W,
  viewH = H
): string {
  const { x = W / 2, y = H / 2, z = 1, r = 0, sx = 0, sy = 0 } = c;
  return `<g transform="translate(${viewW / 2 + sx} ${viewH / 2 + sy}) rotate(${r}) scale(${z}) translate(${-x} ${-y})">${inner}</g>`;
}

export const camLerp = (a: CamKeyframe, b: CamKeyframe, k: number): CamKeyframe => ({
  x: lerp(a.x ?? W / 2, b.x ?? W / 2, k),
  y: lerp(a.y ?? H / 2, b.y ?? H / 2, k),
  z: lerp(a.z ?? 1, b.z ?? 1, k),
  r: lerp(a.r ?? 0, b.r ?? 0, k),
});

export const shake = (t: number, t0: number, amt = 18, dur = 0.35): { sx: number; sy: number } => {
  const k = clamp((t - t0) / dur);
  if (k <= 0 || k >= 1) return { sx: 0, sy: 0 };
  const d = (1 - k) * amt;
  return { sx: Math.sin(t * 97) * d, sy: Math.cos(t * 83) * d };
};

export interface StickLastPoints {
  handL: [number, number];
  handR: [number, number];
  head: [number, number];
  headR: number;
  mouth: [number, number];
  footL: [number, number];
  footR: [number, number];
  hip: [number, number];
  neck: [number, number];
}

export interface StickOptions {
  x?: number;
  y?: number;
  s?: number;
  dir?: 1 | -1 | 0;
  lean?: number;
  head?: number;
  aL?: LimbSpec;
  aR?: LimbSpec;
  lL?: LimbSpec;
  lR?: LimbSpec;
  face?: { eyes?: StickEyeType; mouth?: StickMouthType };
  acc?: StickAccessories;
  hidden?: { legs?: boolean | number; arms?: boolean | number };
  rot?: number;
  dy?: number;
  t?: number;
}

export function stick(o: StickOptions): { svg: string; last: StickLastPoints } {
  const {
    x = 540,
    y = 1300,
    s = 1,
    dir = 1,
    lean = 0,
    head = 0,
    aL = [12, 8],
    aR = [-12, -8],
    lL = [6, 0],
    lR = [-6, 0],
    face = {},
    acc = {},
    hidden = {},
    rot = 0,
    dy = 0,
    t = 0,
  } = o;

  const d = dir === 0 ? 1 : dir;
  const LW = 12;
  const T = 150;
  const R = 96;
  const UA = 78;
  const LA = 74;
  const TH = 92;
  const SH = 88;
  const Y = y + (dy || 0);
  const cr = Math.cos(rad(rot));
  const sr = Math.sin(rad(rot));
  const toW = (px: number, py: number): [number, number] => [
    x + (px * cr - py * sr) * s,
    Y + (px * sr + py * cr) * s,
  ];
  const toL = (wx: number, wy: number): [number, number] => {
    const px = (wx - x) / s;
    const py = (wy - Y) / s;
    return [px * cr + py * sr, -px * sr + py * cr];
  };

  const [nx, ny] = pt(0, 0, 180 - lean * d, T);
  const [shx, shy] = pt(0, 0, 180 - lean * d, T - 20);
  const [hcx, hcy] = pt(nx, ny, 180 - (lean + head) * d, R - 8);
  const fx = dir === 0 ? 0 : 24 * d;
  const ex1 = hcx + fx - 31;
  const ex2 = hcx + fx + 31;
  const ey = hcy - 6;
  const mx = hcx + fx * 1.1;
  const my = hcy + 42;

  const named: Record<string, [number, number]> = {
    face: [hcx + fx * 1.4, hcy + 6],
    chin: [mx + 6 * d, my + 26],
    head: [hcx - 30 * d, hcy - 60],
    mouth: [mx, my + 6],
  };

  const ik = (ox: number, oy: number, tx: number, ty: number, L1: number, L2: number, bend: number) => {
    let dx = tx - ox;
    let dy2 = ty - oy;
    let dist = Math.hypot(dx, dy2);
    const maxd = L1 + L2 - 0.5;
    if (dist > maxd && dist > 0) {
      dx *= maxd / dist;
      dy2 *= maxd / dist;
      dist = maxd;
    }
    const safeDist = Math.max(1e-4, dist);
    const a = Math.acos(clamp((L1 * L1 + safeDist * safeDist - L2 * L2) / (2 * L1 * safeDist), -1, 1));
    const base = Math.atan2(dy2, dx);
    const ang = base + bend * a;
    return [ox + Math.cos(ang) * L1, oy + Math.sin(ang) * L1, ox + dx, oy + dy2];
  };

  const fk = (ox: number, oy: number, a1: number, a2: number, L1: number, L2: number) => {
    const [ex, ey2] = pt(ox, oy, a1 * d, L1);
    const [hx, hy] = pt(ex, ey2, (a1 + a2) * d, L2);
    return [ex, ey2, hx, hy];
  };

  const solve = (spec: LimbSpec, ox: number, oy: number, L1: number, L2: number, bend: number) => {
    if (!Array.isArray(spec) && spec && spec.to) {
      const t = spec.to;
      const [lx, ly] = typeof t === 'string' ? named[t] : toL(t[0], t[1]);
      return ik(ox, oy, lx, ly, L1, L2, bend);
    }
    const arr = Array.isArray(spec) ? spec : [0, 0];
    return fk(ox, oy, arr[0], arr[1], L1, L2);
  };

  const arm = (a: LimbSpec) => {
    const [ex, ey2, hx, hy] = solve(a, shx, shy, UA, LA, d);
    return { p: `M${shx} ${shy} L${ex} ${ey2} L${hx} ${hy}`, hx, hy };
  };
  const leg = (l: LimbSpec) => {
    const [ex, ey2, fx2, fy] = solve(l, 0, 0, TH, SH, -d);
    return { p: `M0 0 L${ex} ${ey2} L${fx2} ${fy}`, fx: fx2, fy };
  };

  const A1 = arm(aL);
  const A2 = arm(aR);
  const L1 = leg(lL);
  const L2 = leg(lR);

  const line = (p: string) =>
    `<path d="${p}" fill="none" stroke="${INK}" stroke-width="${LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shoe = (f: { fx: number; fy: number }) =>
    `<ellipse cx="${f.fx + 14 * d}" cy="${f.fy + 6}" rx="32" ry="16" fill="#4a2f1d" stroke="${INK}" stroke-width="5"/><ellipse cx="${f.fx + 4 * d}" cy="${f.fy}" rx="13" ry="5" fill="#7a5236" opacity=".7"/>`;
  const hand = (h: { hx: number; hy: number }) =>
    `<circle cx="${h.hx}" cy="${h.hy}" r="19" fill="#f6f5f2" stroke="${INK}" stroke-width="5"/>`;

  const eye = (cx: number) => {
    const e = face.eyes || 'open';
    if (e === 'closed')
      return `<path d="M${cx - 15} ${ey} Q${cx} ${ey + 13} ${cx + 15} ${ey}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    if (e === 'happy')
      return `<path d="M${cx - 15} ${ey + 6} Q${cx} ${ey - 12} ${cx + 15} ${ey + 6}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    if (e === 'wide')
      return `<circle cx="${cx}" cy="${ey}" r="19" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="${cx + 3 * d}" cy="${ey}" r="8" fill="${INK}"/>`;
    if (e === 'dead')
      return `<path d="M${cx - 12} ${ey - 12} l24 24 M${cx + 12} ${ey - 12} l-24 24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    if (e === 'side')
      return `<ellipse cx="${cx + 8 * d}" cy="${ey}" rx="7" ry="10" fill="${INK}"/><path d="M${cx - 16} ${ey - 16} h32" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    if (e === 'tired')
      return `<ellipse cx="${cx}" cy="${ey + 3}" rx="8" ry="9" fill="${INK}"/><path d="M${cx - 17} ${ey - 2} L${cx + 17} ${ey - 2}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${cx - 16} ${ey - 3} h32 v-12 h-32z" fill="url(#headG)"/>`;
    if (e === 'angry') {
      const inner = cx < hcx + fx ? 1 : -1;
      return `<ellipse cx="${cx}" cy="${ey + 2}" rx="8" ry="10" fill="${INK}"/><path d="M${cx - 18} ${ey - 20 - 6 * inner} L${cx + 18} ${ey - 20 + 6 * inner}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    }
    return `<ellipse cx="${cx + 2 * d}" cy="${ey}" rx="8" ry="11" fill="${INK}"/><circle cx="${cx + 5 * d}" cy="${ey - 4}" r="2.6" fill="#fff"/>`;
  };

  const m = face.mouth || 'flat';
  const mouthMap: Record<string, string> = {
    smile: `<path d="M${mx - 20} ${my - 4} Q${mx} ${my + 14} ${mx + 20} ${my - 4}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    grin: `<path d="M${mx - 26} ${my - 8} Q${mx} ${my + 26} ${mx + 26} ${my - 8} Z" fill="#5a1717" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${mx - 22} ${my - 6} L${mx + 22} ${my - 6} L${mx + 18} ${my + 1} L${mx - 18} ${my + 1}Z" fill="#fff"/>`,
    flat: `<path d="M${mx - 14} ${my} L${mx + 14} ${my}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    frown: `<path d="M${mx - 18} ${my + 6} Q${mx} ${my - 8} ${mx + 18} ${my + 6}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    wavy: `<path d="M${mx - 20} ${my} q5 -6 10 0 t10 0 t10 0 t10 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    open: `<ellipse cx="${mx}" cy="${my + 4}" rx="17" ry="14" fill="#5a1717" stroke="${INK}" stroke-width="5"/><ellipse cx="${mx}" cy="${my + 11}" rx="10" ry="5" fill="#d9706f"/>`,
    O: `<ellipse cx="${mx}" cy="${my + 6}" rx="13" ry="20" fill="#5a1717" stroke="${INK}" stroke-width="5"/>`,
    scream: `<path d="M${mx - 24} ${my - 6} Q${mx} ${my - 14} ${mx + 24} ${my - 6} Q${mx + 20} ${my + 44} ${mx} ${my + 46} Q${mx - 20} ${my + 44} ${mx - 24} ${my - 6}Z" fill="#5a1717" stroke="${INK}" stroke-width="5"/><ellipse cx="${mx}" cy="${my + 34}" rx="12" ry="7" fill="#d9706f"/>`,
  };
  const mouth = mouthMap[m] || '';

  let hd = `<circle cx="${hcx}" cy="${hcy}" r="${R}" fill="url(#headG)" stroke="${INK}" stroke-width="8"/>`;
  if (acc.hijab) {
    hd = `<path d="M${hcx - R - 18} ${hcy + 40} Q${hcx - R - 26} ${hcy - R - 30} ${hcx} ${hcy - R - 22} Q${hcx + R + 26} ${hcy - R - 30} ${hcx + R + 18} ${hcy + 40} Q${hcx + R + 30} ${hcy + R + 40} ${hcx} ${hcy + R + 34} Q${hcx - R - 30} ${hcy + R + 40} ${hcx - R - 18} ${hcy + 40}Z" fill="${acc.hijab}" stroke="${INK}" stroke-width="7"/><ellipse cx="${hcx + fx * 0.5}" cy="${hcy + 4}" rx="${R - 18}" ry="${R - 8}" fill="url(#headG)" stroke="${INK}" stroke-width="5"/>`;
  }
  if (acc.hair) {
    hd += [-1, 1]
      .map(
        (sd) =>
          `<path d="M${hcx + sd * 64} ${hcy - 60} q${sd * 26} -6 ${sd * 30} 18 q${sd * 14} 2 ${sd * 6} 22 q${sd * -14} -4 ${sd * -22} -12z" fill="${acc.hair}" stroke="${INK}" stroke-width="4"/>`
      )
      .join('');
  }
  if (acc.beard) {
    hd += `<path d="M${hcx - R + 14} ${hcy + 20} Q${hcx - R + 20} ${hcy + R + 26} ${hcx + fx} ${hcy + R + 22} Q${hcx + R - 20} ${hcy + R + 26} ${hcx + R - 14} ${hcy + 20} Q${hcx} ${hcy + 60} ${hcx - R + 14} ${hcy + 20}Z" fill="${acc.beard}" stroke="${INK}" stroke-width="5"/>`;
  }
  hd += eye(ex1) + eye(ex2);
  if (acc.lids) {
    hd += [ex1, ex2]
      .map(
        (cx) =>
          `<rect x="${cx - 22}" y="${ey - 24}" width="44" height="${24 * acc.lids!}" fill="#e9e8e4"/><path d="M${cx - 20} ${ey - 24 + 24 * acc.lids!} h40" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      )
      .join('');
  }
  if (acc.glasses) {
    const gCol = acc.glasses.startsWith('#') ? acc.glasses : '#3a3632';
    hd += `<g fill="none" stroke="${gCol}" stroke-width="4"><circle cx="${ex1}" cy="${ey}" r="23"/><circle cx="${ex2}" cy="${ey}" r="23"/><path d="M${ex1 + 23} ${ey} h${ex2 - ex1 - 46}"/></g>`;
  }
  if (acc.sunglasses) {
    const sgCol = acc.sunglasses.startsWith('#') ? acc.sunglasses : '#111827';
    hd += `<g stroke="${INK}" stroke-width="4"><rect x="${ex1 - 24}" y="${ey - 16}" width="48" height="32" rx="8" fill="${sgCol}"/><rect x="${ex2 - 24}" y="${ey - 16}" width="48" height="32" rx="8" fill="${sgCol}"/><path d="M${ex1 + 24} ${ey - 4} h${ex2 - ex1 - 48}" stroke="${sgCol}" stroke-width="5"/><path d="M${ex1 - 14} ${ey - 8} l10 10 M${ex2 - 14} ${ey - 8} l10 10" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  if (acc.mustache) {
    hd += `<path d="M${mx} ${my - 14} q-14 -10 -34 0 q-6 12 -16 10 q14 14 50 -2 q36 16 50 2 q-10 2 -16 -10 q-20 -10 -34 0z" fill="${acc.mustache}" stroke="${INK}" stroke-width="4"/>`;
  }
  hd += mouth;
  if (acc.medicalMask) {
    const mCol = acc.medicalMask.startsWith('#') ? acc.medicalMask : '#67e8f9';
    hd += `<path d="M${mx - 38} ${my - 12} Q${mx} ${my - 16} ${mx + 38} ${my - 12} L${mx + 32} ${my + 26} Q${mx} ${my + 36} ${mx - 32} ${my + 26} Z" fill="${mCol}" stroke="${INK}" stroke-width="4"/><path d="M${mx - 38} ${my - 6} l-24 -8 M${mx + 38} ${my - 6} l24 -8" stroke="${INK}" stroke-width="3"/>`;
  }
  if (acc.blush) {
    hd += `<ellipse cx="${ex1 - 6}" cy="${ey + 30}" rx="16" ry="8" fill="#f08a8a" opacity=".5"/><ellipse cx="${ex2 + 6}" cy="${ey + 30}" rx="16" ry="8" fill="#f08a8a" opacity=".5"/>`;
  }
  if (acc.drool) {
    hd += `<path d="M${mx + 8} ${my + 12} q4 ${30 * acc.drool} 0 ${44 * acc.drool} q-10 0 -8 -14z" fill="#9fd3f0" stroke="#4d7f9c" stroke-width="3" opacity=".9"/>`;
  }
  if (acc.tear) {
    hd += `<path d="M${ex1} ${ey + 14} q-8 ${40 * acc.tear} 0 ${60 * acc.tear} q8 -10 0 ${-60 * acc.tear}z" fill="#9fd3f0" stroke="#4d7f9c" stroke-width="3"/>`;
  }
  if (acc.sweat) {
    hd += `<path d="M${hcx - fx - 70} ${hcy - 50 + 30 * acc.sweat} q-12 20 0 26 q12 -6 0 -26z" fill="#9fd3f0" stroke="#4d7f9c" stroke-width="3"/>`;
  }
  if (acc.fever) {
    const fOp = clamp(acc.fever);
    const wave = Math.sin(t * 7) * 5;
    hd += `<ellipse cx="${ex1 - 8}" cy="${ey + 28}" rx="20" ry="10" fill="#ef476f" opacity="${0.55 * fOp}"/>
      <ellipse cx="${ex2 + 8}" cy="${ey + 28}" rx="20" ry="10" fill="#ef476f" opacity="${0.55 * fOp}"/>
      <path d="M${hcx - 26} ${hcy - R - 16} q${wave} -18 0 -36 M${hcx + 16} ${hcy - R - 20} q${-wave} -18 0 -36" fill="none" stroke="#ff595e" stroke-width="5" stroke-linecap="round" opacity="${0.85 * fOp}"/>`;
  }
  if (acc.dizzy) {
    const dOp = clamp(acc.dizzy);
    hd += [0, 1, 2]
      .map((i) => {
        const ang = t * 4.5 + (i * Math.PI * 2) / 3;
        const sx = hcx + Math.cos(ang) * 76;
        const sy = hcy - R - 28 + Math.sin(ang) * 16;
        return `<polygon points="${sx},${sy - 12} ${sx + 4},${sy - 3} ${sx + 13},${sy - 3} ${sx + 6},${sy + 3} ${sx + 8},${sy + 12} ${sx},${sy + 6} ${sx - 8},${sy + 12} ${sx - 6},${sy + 3} ${sx - 13},${sy - 3} ${sx - 4},${sy - 3}" fill="#ffd166" stroke="${INK}" stroke-width="2.5" opacity="${dOp}"/>`;
      })
      .join('');
  }
  if (acc.headphones) {
    const hpCol = acc.headphones.startsWith('#') ? acc.headphones : '#f59e0b';
    hd += `<path d="M${hcx - R - 6} ${hcy - 8} Q${hcx} ${hcy - R - 48} ${hcx + R + 6} ${hcy - 8}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M${hcx - R - 6} ${hcy - 8} Q${hcx} ${hcy - R - 48} ${hcx + R + 6} ${hcy - 8}" fill="none" stroke="${hpCol}" stroke-width="5" stroke-linecap="round"/>
      <rect x="${hcx - R - 18}" y="${hcy - 26}" width="22" height="44" rx="10" fill="${hpCol}" stroke="${INK}" stroke-width="5"/>
      <rect x="${hcx + R - 4}" y="${hcy - 26}" width="22" height="44" rx="10" fill="${hpCol}" stroke="${INK}" stroke-width="5"/>`;
  }
  if (acc.cap) {
    hd += `<path d="M${hcx - R - 4} ${hcy - 22} Q${hcx - R + 6} ${hcy - R - 32} ${hcx} ${hcy - R - 30} Q${hcx + R - 6} ${hcy - R - 32} ${hcx + R + 4} ${hcy - 22} Z" fill="${acc.cap}" stroke="${INK}" stroke-width="6"/>
    <path d="M${hcx + d * (R - 20)} ${hcy - 30} q${d * 70} -6 ${d * 96} 16 q${d * -40} 16 ${d * -110} 2z" fill="${acc.cap}" stroke="${INK}" stroke-width="6"/>
    <path d="M${hcx - R + 18} ${hcy - 60} Q${hcx} ${hcy - R - 12} ${hcx + R - 30} ${hcy - 66}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="8" stroke-linecap="round"/>`;
  }
  if (acc.tarboosh) {
    const tCol = acc.tarboosh.startsWith('#') ? acc.tarboosh : '#991b1b';
    hd += `<polygon points="${hcx - 52},${hcy - R + 18} ${hcx + 52},${hcy - R + 18} ${hcx + 38},${hcy - R - 44} ${hcx - 38},${hcy - R - 44}" fill="${tCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M${hcx - 12 * d} ${hcy - R - 44} Q${hcx - 38 * d} ${hcy - R - 36} ${hcx - 42 * d} ${hcy - R - 10}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (acc.turban) {
    const tbCol = acc.turban.startsWith('#') ? acc.turban : '#f1f5f9';
    hd += `<ellipse cx="${hcx}" cy="${hcy - R + 6}" rx="${R + 8}" ry="30" fill="${tbCol}" stroke="${INK}" stroke-width="6"/>
      <path d="M${hcx - R} ${hcy - R + 12} Q${hcx} ${hcy - R - 18} ${hcx + R} ${hcy - R + 12}" fill="none" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="${hcx + 6 * d}" cy="${hcy - R - 14}" rx="${R - 14}" ry="22" fill="${tbCol}" stroke="${INK}" stroke-width="5"/>`;
  }
  if (acc.crown) {
    const crCol = acc.crown.startsWith('#') ? acc.crown : '#fbbf24';
    hd += `<polygon points="${hcx - 54},${hcy - R + 12} ${hcx - 60},${hcy - R - 34} ${hcx - 26},${hcy - R - 8} ${hcx},${hcy - R - 48} ${hcx + 26},${hcy - R - 8} ${hcx + 60},${hcy - R - 34} ${hcx + 54},${hcy - R + 12}" fill="${crCol}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  }

  // Torso clothing & neck/back gear aligned cleanly along spine vector
  const ux = nx / T;
  const uy = ny / T;
  const px = -uy * d;
  const py = ux * d;
  const tp = (h: number, w: number): [number, number] => [nx * h + px * w, ny * h + py * w];
  const pStr = (pts: Array<[number, number]>) =>
    pts.map(([px0, py0], i) => `${i === 0 ? 'M' : 'L'}${px0.toFixed(1)} ${py0.toFixed(1)}`).join(' ') + ' Z';

  const outfitType = acc.outfit || 'none';
  const oCol = acc.outfitColor && acc.outfitColor.startsWith('#') ? acc.outfitColor : '#2563eb';
  let outfitSvg = '';
  if (outfitType !== 'none') {
    if (outfitType === 'tshirt') {
      outfitSvg = `<path d="${pStr([tp(0.95, -24), tp(0.95, 24), tp(0.02, 22), tp(0.02, -22)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${pStr([tp(0.92, 16), tp(0.84, 34), tp(0.68, 28), tp(0.76, 16)])}" fill="${oCol}" stroke="${INK}" stroke-width="5"/>`;
    } else if (outfitType === 'hoodie') {
      outfitSvg = `<path d="${pStr([tp(0.96, -28), tp(0.96, 26), tp(0.0, 26), tp(0.0, -26)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${tp(0.95, 4)[0]} ${tp(0.95, 4)[1]} L${tp(0.02, 4)[0]} ${tp(0.02, 4)[1]}" stroke="${INK}" stroke-width="4" opacity=".65"/>
        <path d="${pStr([tp(0.98, -8), tp(0.82, -38), tp(0.62, -26)])}" fill="${oCol}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    } else if (outfitType === 'suit') {
      outfitSvg = `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 24), tp(0.0, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${tp(0.96, -8).join(',')} ${tp(0.96, 12).join(',')} ${tp(0.45, 2).join(',')}" fill="#f8fafc" stroke="${INK}" stroke-width="3"/>`;
    } else if (outfitType === 'labcoat') {
      outfitSvg = `<path d="${pStr([tp(0.96, -27), tp(0.96, 27), tp(-0.35, 34), tp(-0.35, -34)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${tp(0.94, 4)[0]} ${tp(0.94, 4)[1]} L${tp(-0.34, 4)[0]} ${tp(-0.34, 4)[1]}" stroke="${INK}" stroke-width="4" opacity=".5"/>
        <rect x="${tp(0.55, 8)[0] - 7}" y="${tp(0.55, 8)[1] - 8}" width="14" height="16" rx="2" fill="#38bdf8" stroke="${INK}" stroke-width="3"/>`;
    } else if (outfitType === 'galabeya') {
      outfitSvg = `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(-0.48, 42), tp(-0.48, -42)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${tp(0.96, 2)[0]} ${tp(0.96, 2)[1]} L${tp(0.52, 2)[0]} ${tp(0.52, 2)[1]}" stroke="#fef3c7" stroke-width="5" stroke-linecap="round"/>`;
    } else if (outfitType === 'apron') {
      outfitSvg = `<path d="${pStr([tp(0.95, -22), tp(0.95, 22), tp(0.02, 20), tp(0.02, -20)])}" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.82, -16), tp(0.82, 20), tp(-0.22, 28), tp(-0.22, -22)])}" fill="${oCol}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    } else if (outfitType === 'jersey') {
      outfitSvg = `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 22), tp(0.0, -22)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M${tp(0.62, -20)[0]} ${tp(0.62, -20)[1]} L${tp(0.62, 20)[0]} ${tp(0.62, 20)[1]}" stroke="#fde047" stroke-width="10"/>`;
    } else if (outfitType === 'vest') {
      outfitSvg = `<path d="${pStr([tp(0.95, -22), tp(0.95, 22), tp(0.02, 20), tp(0.02, -20)])}" fill="#e2e8f0" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.95, -24), tp(0.95, -4), tp(0.02, -4), tp(0.02, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="5"/>
        <path d="${pStr([tp(0.95, 6), tp(0.95, 24), tp(0.02, 24), tp(0.02, 6)])}" fill="${oCol}" stroke="${INK}" stroke-width="5"/>`;
    } else if (outfitType === 'police_uniform') {
      outfitSvg = `<path d="${pStr([tp(0.96, -26), tp(0.96, 26), tp(0.0, 24), tp(0.0, -24)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="${tp(0.68, 12)[0]}" cy="${tp(0.68, 12)[1]}" r="8" fill="#fbbf24" stroke="${INK}" stroke-width="3"/>
        <path d="M${tp(0.96, -24)[0]} ${tp(0.96, -24)[1]} L${tp(0.96, 24)[0]} ${tp(0.96, 24)[1]}" stroke="#fbbf24" stroke-width="6"/>`;
    } else if (outfitType === 'dress') {
      outfitSvg = `<path d="${pStr([tp(0.96, -24), tp(0.96, 24), tp(-0.5, 48), tp(-0.5, -46)])}" fill="${oCol}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    } else {
      outfitSvg = drawExtraOutfit(outfitType as ExtraOutfitType, { tp, pStr, INK, oCol });
    }
  }

  const backpackSvg = acc.backpack
    ? `<path d="${pStr([tp(0.86, -16), tp(0.84, -48), tp(0.24, -50), tp(0.22, -16)])}" fill="${acc.backpack.startsWith('#') ? acc.backpack : '#0284c7'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`
    : '';

  const scarfSvg = acc.scarf
    ? `<ellipse cx="${nx}" cy="${ny + 2}" rx="28" ry="12" fill="${acc.scarf.startsWith('#') ? acc.scarf : '#dc2626'}" stroke="${INK}" stroke-width="4"/>
       <path d="M${nx + 8 * d} ${ny + 8} l${14 * d} 48 l-18 4 l-10 -44 Z" fill="${acc.scarf.startsWith('#') ? acc.scarf : '#dc2626'}" stroke="${INK}" stroke-width="4"/>`
    : '';

  const bowtieSvg = acc.bowtie
    ? `<polygon points="${nx},${ny + 8} ${nx - 22},${ny - 4} ${nx - 22},${ny + 20}" fill="${acc.bowtie.startsWith('#') ? acc.bowtie : '#e11d48'}" stroke="${INK}" stroke-width="4"/>
       <polygon points="${nx},${ny + 8} ${nx + 22},${ny - 4} ${nx + 22},${ny + 20}" fill="${acc.bowtie.startsWith('#') ? acc.bowtie : '#e11d48'}" stroke="${INK}" stroke-width="4"/>
       <circle cx="${nx}" cy="${ny + 8}" r="6" fill="${acc.bowtie.startsWith('#') ? acc.bowtie : '#e11d48'}" stroke="${INK}" stroke-width="3"/>`
    : '';

  const tie = acc.tie
    ? `<path d="M${nx} ${ny + 6} l-12 14 l12 70 l12 -70z" fill="${acc.tie}" stroke="${INK}" stroke-width="4"/>`
    : '';
  const backS = d > 0 ? ([A1, L1] as const) : ([A2, L2] as const);
  const frontS = d > 0 ? ([A2, L2] as const) : ([A1, L1] as const);
  const backArmSpec = d > 0 ? aL : aR;
  const backArmTo = !Array.isArray(backArmSpec) && backArmSpec && backArmSpec.to;

  let g = '';
  g += backpackSvg;
  if (!hidden.legs) g += line(backS[1].p) + shoe(backS[1]);
  if (!hidden.arms && !backArmTo) g += line(backS[0].p) + hand(backS[0]);
  g += line(`M0 0 L${nx} ${ny}`) + outfitSvg + tie + bowtieSvg + scarfSvg;
  if (!hidden.legs) g += line(frontS[1].p) + shoe(frontS[1]);
  g += hd;
  if (!hidden.arms && backArmTo) g += line(backS[0].p) + hand(backS[0]);
  if (!hidden.arms) g += line(frontS[0].p) + hand(frontS[0]);

  const last: StickLastPoints = {
    handL: toW(A1.hx, A1.hy),
    handR: toW(A2.hx, A2.hy),
    head: toW(hcx, hcy),
    headR: R * s,
    mouth: toW(mx, my),
    footL: toW(L1.fx, L1.fy),
    footR: toW(L2.fx, L2.fy),
    hip: [x, Y],
    neck: toW(nx * 0.82, ny * 0.82),
  };

  return {
    svg: `<g transform="translate(${x} ${Y}) rotate(${rot}) scale(${s})">${g}</g>`,
    last,
  };
}

// Effect marks
export const shakeLines = (x: number, y: number, k = 1, c = INK) =>
  `<g stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none" opacity="${k}">${[-1, 1]
    .map(
      (sd) =>
        `<path d="M${x + sd * 70} ${y - 30} q${sd * 14} 30 0 60"/><path d="M${x + sd * 92} ${y - 20} q${sd * 10} 20 0 40"/>`
    )
    .join('')}</g>`;

export const zzz = (x: number, y: number, t: number) =>
  [0, 1, 2]
    .map((i) => {
      const k = (t * 0.6 + i / 3) % 1;
      return `<text x="${x + k * 60 + i * 10}" y="${y - k * 120}" font-family="Alexandria" font-weight="800" font-size="${30 + i * 12}" fill="#fff" opacity="${Math.sin(k * Math.PI)}" stroke="${INK}" stroke-width="3" paint-order="stroke">z</text>`;
    })
    .join('');

export function escapeXmlText(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const popMark = (x: number, y: number, k: number, txt = '!', size = 120) =>
  `<g transform="translate(${x} ${y}) scale(${back(k)})" opacity="${clamp(k * 3)}"><text text-anchor="middle" direction="ltr" unicode-bidi="isolate" font-family="Alexandria" font-weight="900" font-size="${size}" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke">${escapeXmlText(txt)}</text></g>`;

export const speedLines = (x: number, y: number, dir: number, k = 1) =>
  `<g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${0.7 * k}">${[0, 1, 2, 3]
    .map((i) => `<path d="M${x - dir * (90 + i * 10)} ${y - 80 + i * 50} h${-dir * (80 + (i % 2) * 50)}"/>`)
    .join('')}</g>`;

export const thought = (x: number, y: number, k: number, inner = '') =>
  `<g opacity="${k}" transform="translate(${x} ${y}) scale(${0.6 + 0.4 * back(k)})"><circle cx="-80" cy="140" r="14" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="-50" cy="100" r="22" fill="#fff" stroke="${INK}" stroke-width="5"/><ellipse cx="40" cy="0" rx="170" ry="110" fill="#fff" stroke="${INK}" stroke-width="7"/>${inner}</g>`;

// ---------- Sanitizing & Rendering Generative / Prefab Scene Elements ----------
export function sanitizeSceneSvg(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript:/gi, '')
    .slice(0, 6000);
}

export function drawSceneElement(el: SceneElement, k: number, t: number): string {
  const x = el.xEnd !== undefined ? lerp(el.x, el.xEnd, ease(k)) : el.x;
  const y = el.yEnd !== undefined ? lerp(el.y, el.yEnd, ease(k)) : el.y;
  const rot = el.rotEnd !== undefined ? lerp(el.rot ?? 0, el.rotEnd, ease(k)) : el.rot ?? 0;
  const sc = el.scale ?? 1;
  const bounce = Math.sin(t * 22) * 2.5;
  const wheelRot = (t * 540) % 360;
  const bodyColor = el.color || '#f4f1ea';

  let inner = '';
  switch (el.prefab) {
    case 'microbus_vehicle': {
      inner = `<g transform="translate(0 ${bounce})">
        <!-- Body -->
        <path d="M-230 30 L-220 -112 Q-205 -158 -145 -162 L155 -162 Q210 -156 225 -95 L235 30 Q235 45 215 45 L-215 45 Q-232 45 -230 30 Z" fill="${bodyColor}" stroke="${INK}" stroke-width="8"/>
        <!-- Iconic blue Cairo microbus stripe -->
        <rect x="-224" y="-32" width="452" height="28" fill="#1e5fa8" stroke="${INK}" stroke-width="4"/>
        <!-- Tall Windows for visible riders -->
        <rect x="-195" y="-138" width="92" height="90" rx="10" fill="#7fc8f8" stroke="${INK}" stroke-width="6"/>
        <rect x="-88" y="-138" width="98" height="90" rx="10" fill="#7fc8f8" stroke="${INK}" stroke-width="6"/>
        <rect x="24" y="-138" width="96" height="90" rx="10" fill="#7fc8f8" stroke="${INK}" stroke-width="6"/>
        <path d="M134 -138 h52 q26 0 32 90 h-84 Z" fill="#a8dcff" stroke="${INK}" stroke-width="6"/>
        <!-- Route sign on roof -->
        <rect x="-75" y="-190" width="150" height="32" rx="8" fill="#11141a" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="-167" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="18" fill="#ffb703">${escapeXmlText(el.label || 'رمسيس - الجيزة')}</text>
        <!-- Headlight & bumper -->
        <circle cx="222" cy="-5" r="14" fill="#ffe66d" stroke="${INK}" stroke-width="5"/>
        <rect x="-236" y="24" width="474" height="22" rx="8" fill="#3b4252" stroke="${INK}" stroke-width="5"/>
        <!-- Wheels -->
        <g transform="translate(-135 50) rotate(${wheelRot})"><circle r="44" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="18" fill="#cfd6e2" stroke="${INK}" stroke-width="4"/><path d="M-18 0 h36 M0 -18 v36" stroke="${INK}" stroke-width="3"/></g>
        <g transform="translate(135 50) rotate(${wheelRot})"><circle r="44" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="18" fill="#cfd6e2" stroke="${INK}" stroke-width="4"/><path d="M-18 0 h36 M0 -18 v36" stroke="${INK}" stroke-width="3"/></g>
      </g>`;
      break;
    }
    case 'metro_train': {
      const doorSlide = el.label === 'OPEN' || el.label === 'مفتوح' ? 42 : 0;
      inner = `<g>
        <rect x="-420" y="-170" width="840" height="230" rx="22" fill="#e8edf2" stroke="${INK}" stroke-width="9"/>
        <rect x="-420" y="-42" width="840" height="26" fill="#d62828" stroke="${INK}" stroke-width="4"/>
        <rect x="-370" y="-138" width="120" height="72" rx="10" fill="#1d2d44" stroke="${INK}" stroke-width="6"/>
        <rect x="250" y="-138" width="120" height="72" rx="10" fill="#1d2d44" stroke="${INK}" stroke-width="6"/>
        <!-- Sliding Metro Doors -->
        <rect x="-110" y="-140" width="220" height="195" rx="8" fill="#12161f" stroke="${INK}" stroke-width="6"/>
        <rect x="${-108 - doorSlide}" y="-136" width="106" height="188" fill="#cdd6e0" stroke="${INK}" stroke-width="5"/>
        <rect x="${2 + doorSlide}" y="-136" width="106" height="188" fill="#cdd6e0" stroke="${INK}" stroke-width="5"/>
        <rect x="${-92 - doorSlide}" y="-116" width="74" height="82" rx="6" fill="#7fc8f8" stroke="${INK}" stroke-width="4"/>
        <rect x="${18 + doorSlide}" y="-116" width="74" height="82" rx="6" fill="#7fc8f8" stroke="${INK}" stroke-width="4"/>
        <!-- Metro Line Badge -->
        <rect x="-90" y="-205" width="180" height="32" rx="8" fill="#11141a" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="-182" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="18" fill="#ffb703">${escapeXmlText(el.label && el.label !== 'OPEN' && el.label !== 'مفتوح' ? el.label : 'الخط الأول - حلوان')}</text>
      </g>`;
      break;
    }
    case 'toktok_vehicle': {
      const c = el.color || '#f4a261';
      inner = `<g transform="translate(0 ${bounce * 1.3})">
        <path d="M-125 25 L-112 -108 Q-96 -145 -20 -145 L72 -145 Q116 -138 126 -30 L132 25 Z" fill="${c}" stroke="${INK}" stroke-width="8"/>
        <path d="M-104 -120 h162 l14 86 h-176 Z" fill="#1f242d" stroke="${INK}" stroke-width="5"/>
        <rect x="-10" y="-114" width="68" height="72" rx="8" fill="#9bd6ff" stroke="${INK}" stroke-width="5"/>
        <rect x="-92" y="-114" width="70" height="72" rx="8" fill="#7fc8f8" stroke="${INK}" stroke-width="5"/>
        <circle cx="122" cy="-24" r="12" fill="#ffe66d" stroke="${INK}" stroke-width="4"/>
        <g transform="translate(-76 38) rotate(${wheelRot})"><circle r="34" fill="#1b1e26" stroke="${INK}" stroke-width="6"/><circle r="13" fill="#cfd6e2"/></g>
        <g transform="translate(80 38) rotate(${wheelRot})"><circle r="34" fill="#1b1e26" stroke="${INK}" stroke-width="6"/><circle r="13" fill="#cfd6e2"/></g>
      </g>`;
      break;
    }
    case 'taxi_vehicle': {
      inner = `<g transform="translate(0 ${bounce})">
        <path d="M-205 25 L-190 -40 L-120 -118 L96 -118 L158 -40 L205 -12 L205 25 Z" fill="#f7f7f2" stroke="${INK}" stroke-width="8"/>
        <rect x="-206" y="-2" width="412" height="28" fill="#17191e" stroke="${INK}" stroke-width="4"/>
        <rect x="-15" y="-142" width="56" height="24" rx="6" fill="#ffd166" stroke="${INK}" stroke-width="4"/>
        <text x="13" y="-124" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="13" fill="${INK}">تاكسي</text>
        <polygon points="-106,-104 -10,-104 -10,-42 -158,-42" fill="#9bd6ff" stroke="${INK}" stroke-width="5"/>
        <polygon points="8,-104 86,-104 134,-42 8,-42" fill="#9bd6ff" stroke="${INK}" stroke-width="5"/>
        <g transform="translate(-118 36) rotate(${wheelRot})"><circle r="38" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="15" fill="#cfd6e2"/></g>
        <g transform="translate(122 36) rotate(${wheelRot})"><circle r="38" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="15" fill="#cfd6e2"/></g>
      </g>`;
      break;
    }
    case 'traffic_light': {
      const redOn = Math.sin(t * 2) > 0;
      inner = `<g>
        <rect x="-10" y="0" width="20" height="240" fill="#2d333f" stroke="${INK}" stroke-width="6"/>
        <rect x="-34" y="-175" width="68" height="180" rx="14" fill="#1b1f27" stroke="${INK}" stroke-width="7"/>
        <circle cx="0" cy="-135" r="20" fill="${redOn ? '#ff3b30' : '#4a1b19'}" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-85" r="20" fill="#4a3b14" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-35" r="20" fill="${!redOn ? '#30d158' : '#143d20'}" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'street_sign': {
      inner = `<g>
        <rect x="-8" y="0" width="16" height="220" fill="#4f5666" stroke="${INK}" stroke-width="6"/>
        <rect x="-132" y="-75" width="264" height="76" rx="12" fill="${el.color || '#1d4ed8'}" stroke="${INK}" stroke-width="7"/>
        <text x="0" y="-28" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="24" fill="#fff">${escapeXmlText(el.label || 'موقف الميكروباص')}</text>
      </g>`;
      break;
    }
    case 'turnstile_gate': {
      const flapOpen = el.label === 'OPEN' || el.label === 'مفتوح' ? -38 : 0;
      inner = `<g>
        <rect x="-130" y="-120" width="56" height="220" rx="10" fill="#8b95a5" stroke="${INK}" stroke-width="7"/>
        <rect x="74" y="-120" width="56" height="220" rx="10" fill="#8b95a5" stroke="${INK}" stroke-width="7"/>
        <rect x="-120" y="-108" width="36" height="22" rx="4" fill="${flapOpen ? '#30d158' : '#ff3b30'}"/>
        <path d="M-74 -30 L${flapOpen ? -35 : -2} ${flapOpen ? -82 : -30} L${flapOpen ? -35 : -2} 25 L-74 25 Z" fill="#e63946" stroke="${INK}" stroke-width="5"/>
        <path d="M74 -30 L${flapOpen ? 35 : 2} ${flapOpen ? -82 : -30} L${flapOpen ? 35 : 2} 25 L74 25 Z" fill="#e63946" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'ahwa_table': {
      inner = `<g>
        <rect x="-88" y="-12" width="176" height="24" rx="8" fill="#8f98a8" stroke="${INK}" stroke-width="6"/>
        <rect x="-12" y="12" width="24" height="145" fill="#464d5c" stroke="${INK}" stroke-width="6"/>
        <rect x="-56" y="148" width="112" height="18" rx="6" fill="#2c313d" stroke="${INK}" stroke-width="5"/>
        <!-- Tea glass + Dominoes -->
        <rect x="-46" y="-44" width="24" height="32" rx="4" fill="#c9722a" stroke="${INK}" stroke-width="4"/>
        <rect x="12" y="-26" width="38" height="14" rx="3" fill="#fffdf7" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'wooden_chair': {
      const c = el.color || '#8c5a32';
      inner = `<g>
        <!-- Backrest posts & slats -->
        <rect x="-56" y="-126" width="16" height="130" rx="5" fill="${c}" stroke="${INK}" stroke-width="5"/>
        <rect x="40" y="-126" width="16" height="130" rx="5" fill="${c}" stroke="${INK}" stroke-width="5"/>
        <rect x="-52" y="-114" width="104" height="24" rx="6" fill="${c}" stroke="${INK}" stroke-width="5"/>
        <rect x="-46" y="-76" width="92" height="18" rx="4" fill="${c}" stroke="${INK}" stroke-width="4"/>
        <!-- Seat cushion / frame -->
        <rect x="-62" y="-12" width="124" height="22" rx="7" fill="#a87246" stroke="${INK}" stroke-width="6"/>
        <!-- Legs reaching down to floor -->
        <rect x="-52" y="10" width="15" height="92" rx="4" fill="#6b4426" stroke="${INK}" stroke-width="5"/>
        <rect x="37" y="10" width="15" height="92" rx="4" fill="#6b4426" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'vendor_cart': {
      inner = `<g>
        <rect x="-135" y="-95" width="270" height="135" rx="12" fill="#8c5a32" stroke="${INK}" stroke-width="7"/>
        <rect x="-145" y="-115" width="290" height="28" rx="6" fill="#d9a45b" stroke="${INK}" stroke-width="6"/>
        <text x="0" y="-22" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="30" fill="#fff3d1">${escapeXmlText(el.label || 'فول وطعمية')}</text>
        <circle cx="-85" cy="58" r="36" fill="#2d2622" stroke="${INK}" stroke-width="7"/>
        <circle cx="85" cy="58" r="36" fill="#2d2622" stroke="${INK}" stroke-width="7"/>
      </g>`;
      break;
    }
    case 'crowd_silhouette': {
      inner = `<g opacity="0.72">
        ${[-110, -35, 40, 115]
          .map((ox, i) => {
            const bob = Math.sin(t * 4 + i * 1.4) * 5;
            return `<g transform="translate(${ox} ${bob})">
              <circle cx="0" cy="-145" r="42" fill="#1e222b" stroke="${INK}" stroke-width="5"/>
              <path d="M-38 -95 Q0 -108 38 -95 L44 35 L-44 35 Z" fill="#1e222b" stroke="${INK}" stroke-width="5"/>
            </g>`;
          })
          .join('')}
      </g>`;
      break;
    }
    case 'flying_bills': {
      inner = `<g>
        ${[0, 1, 2, 3]
          .map((i) => {
            const fx = Math.sin(t * 3.5 + i * 1.7) * 48 + (i - 1.5) * 42;
            const fy = ((t * 95 + i * 44) % 160) - 80;
            const r = Math.sin(t * 5 + i) * 28;
            return `<g transform="translate(${fx} ${fy}) rotate(${r})">
              <rect x="-28" y="-15" width="56" height="30" rx="4" fill="#63b365" stroke="${INK}" stroke-width="4"/>
              <circle cx="0" cy="0" r="8" fill="#e9f5db"/>
            </g>`;
          })
          .join('')}
      </g>`;
      break;
    }
    case 'palm_tree': {
      const sway = Math.sin(t * 1.8) * 3;
      inner = `<g>
        <path d="M-14 0 Q6 -140 16 -270 L32 -268 Q22 -140 12 0 Z" fill="#6d4c33" stroke="${INK}" stroke-width="6"/>
        <g transform="translate(24 -270) rotate(${sway})">
          <path d="M0 0 Q-75 -35 -125 18 Q-65 -6 0 0 Z" fill="#2d6a4f" stroke="${INK}" stroke-width="5"/>
          <path d="M0 0 Q-50 -85 -105 -55 Q-45 -50 0 0 Z" fill="#40916c" stroke="${INK}" stroke-width="5"/>
          <path d="M0 0 Q75 -35 125 18 Q65 -6 0 0 Z" fill="#2d6a4f" stroke="${INK}" stroke-width="5"/>
          <path d="M0 0 Q55 -80 105 -50 Q45 -45 0 0 Z" fill="#40916c" stroke="${INK}" stroke-width="5"/>
        </g>
      </g>`;
      break;
    }
    case 'atm_machine': {
      inner = `<g>
        <rect x="-65" y="-210" width="130" height="260" rx="12" fill="#2c3545" stroke="${INK}" stroke-width="7"/>
        <rect x="-50" y="-195" width="100" height="28" rx="5" fill="${el.color || '#1d4ed8'}" stroke="${INK}" stroke-width="4"/>
        <text x="0" y="-175" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="17" fill="#fff">${escapeXmlText(el.label || 'صراف')}</text>
        <rect x="-46" y="-152" width="92" height="66" rx="6" fill="#6bd4ff" stroke="${INK}" stroke-width="5"/>
        <rect x="-40" y="-68" width="80" height="36" rx="4" fill="#8b95a5" stroke="${INK}" stroke-width="4"/>
        <rect x="-34" y="-16" width="68" height="14" rx="4" fill="#111" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'bench_seat': {
      inner = `<g>
        <rect x="-125" y="-75" width="250" height="44" rx="8" fill="${el.color || '#8c5a37'}" stroke="${INK}" stroke-width="6"/>
        <rect x="-132" y="-22" width="264" height="22" rx="6" fill="#9c6644" stroke="${INK}" stroke-width="6"/>
        <rect x="-110" y="0" width="16" height="48" fill="#3a3f4b" stroke="${INK}" stroke-width="5"/>
        <rect x="94" y="0" width="16" height="48" fill="#3a3f4b" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'shop_storefront': {
      inner = `<g>
        <rect x="-170" y="-230" width="340" height="280" rx="10" fill="#464d5c" stroke="${INK}" stroke-width="7"/>
        <rect x="-180" y="-250" width="360" height="58" rx="8" fill="${el.color || '#d62828'}" stroke="${INK}" stroke-width="7"/>
        <text x="0" y="-212" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="26" fill="#fff">${escapeXmlText(el.label || 'سوبر ماركت')}</text>
        <rect x="-140" y="-160" width="170" height="140" rx="8" fill="#90e0ef" stroke="${INK}" stroke-width="6"/>
        <rect x="55" y="-160" width="85" height="210" rx="6" fill="#2c303a" stroke="${INK}" stroke-width="6"/>
      </g>`;
      break;
    }
    case 'police_car': {
      const flash = Math.sin(t * 14) > 0;
      const bounce = Math.sin(t * 15) * 2.5;
      inner = `<g transform="translate(0 ${bounce})">
        <path d="M-145 0 L-135 -48 L-85 -85 L85 -85 L130 -44 L150 0 Z" fill="#f8f9fa" stroke="${INK}" stroke-width="7"/>
        <rect x="-145" y="-36" width="295" height="26" fill="#1d3557" stroke="${INK}" stroke-width="4"/>
        <rect x="-28" y="-102" width="56" height="18" rx="6" fill="${flash ? '#e63946' : '#3a86ff'}" stroke="${INK}" stroke-width="4"/>
        <circle cx="-85" cy="14" r="24" fill="#1d2026" stroke="${INK}" stroke-width="6"/>
        <circle cx="90" cy="14" r="24" fill="#1d2026" stroke="${INK}" stroke-width="6"/>
      </g>`;
      break;
    }
    case 'motorcycle': {
      const bounce = Math.sin(t * 18) * 3;
      inner = `<g transform="translate(0 ${bounce})">
        <circle cx="-62" cy="14" r="24" fill="none" stroke="${INK}" stroke-width="10"/>
        <circle cx="64" cy="14" r="24" fill="none" stroke="${INK}" stroke-width="10"/>
        <path d="M-62 14 L-12 -24 L42 -24 L64 14 M-18 -24 L-32 -52 M36 -24 L50 -58 L28 -64" fill="none" stroke="${el.color || '#d62828'}" stroke-width="11" stroke-linecap="round"/>
        <rect x="-24" y="-34" width="46" height="16" rx="6" fill="#2b2d42" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'cat_pet': {
      const tailWag = Math.sin(t * 5) * 14;
      inner = `<g>
        <path d="M-26 6 Q-55 ${-24 + tailWag} -48 -44" fill="none" stroke="${el.color || '#f4a261'}" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="0" cy="0" rx="34" ry="22" fill="${el.color || '#f4a261'}" stroke="${INK}" stroke-width="5"/>
        <circle cx="30" cy="-16" r="18" fill="${el.color || '#f4a261'}" stroke="${INK}" stroke-width="5"/>
        <polygon points="18,-28 24,-46 32,-30" fill="${el.color || '#f4a261'}" stroke="${INK}" stroke-width="4"/>
        <polygon points="32,-30 40,-46 44,-26" fill="${el.color || '#f4a261'}" stroke="${INK}" stroke-width="4"/>
        <circle cx="36" cy="-18" r="3" fill="${INK}"/>
      </g>`;
      break;
    }
    case 'dog_pet': {
      const tailWag = Math.sin(t * 10) * 16;
      inner = `<g>
        <path d="M-38 0 Q-62 ${-26 + tailWag} -56 -42" fill="none" stroke="${el.color || '#bc6c25'}" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="0" cy="2" rx="42" ry="25" fill="${el.color || '#bc6c25'}" stroke="${INK}" stroke-width="5"/>
        <circle cx="38" cy="-18" r="21" fill="${el.color || '#bc6c25'}" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="28" cy="-14" rx="7" ry="15" fill="#6c3c18" stroke="${INK}" stroke-width="4"/>
        <circle cx="56" cy="-15" r="5" fill="${INK}"/>
      </g>`;
      break;
    }
    case 'lamp_post': {
      inner = `<g>
        <rect x="-8" y="-260" width="16" height="310" fill="#2f3542" stroke="${INK}" stroke-width="6"/>
        <path d="M0 -255 Q42 -280 70 -248" fill="none" stroke="#2f3542" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="70" cy="-242" rx="22" ry="11" fill="#ffe66d" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'trash_bin': {
      inner = `<g>
        <path d="M-36 -84 h72 l-8 104 h-56 Z" fill="${el.color || '#4a5568'}" stroke="${INK}" stroke-width="6"/>
        <rect x="-42" y="-98" width="84" height="16" rx="5" fill="#2d3748" stroke="${INK}" stroke-width="5"/>
        <path d="M-14 -64 v58 M0 -64 v58 M14 -64 v58" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
      break;
    }
    case 'boombox': {
      const pulse = 1 + Math.abs(Math.sin(t * 10)) * 0.08;
      inner = `<g transform="scale(${pulse})">
        <path d="M-40 -42 v-22 h80 v22" fill="none" stroke="${INK}" stroke-width="7"/>
        <rect x="-78" y="-42" width="156" height="84" rx="10" fill="${el.color || '#2b2d42'}" stroke="${INK}" stroke-width="6"/>
        <circle cx="-44" cy="4" r="24" fill="#495057" stroke="${INK}" stroke-width="5"/>
        <circle cx="44" cy="4" r="24" fill="#495057" stroke="${INK}" stroke-width="5"/>
        <rect x="-16" y="-12" width="32" height="22" rx="3" fill="#adb5bd" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'flying_clouds': {
      const drift = Math.sin(t * 2.2) * 14;
      inner = `<g transform="translate(${drift} 0)">
        <ellipse cx="-48" cy="10" rx="68" ry="34" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="44" cy="14" rx="58" ry="30" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="-16" rx="76" ry="44" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="4" rx="95" ry="26" fill="#ffffff"/>
      </g>`;
      break;
    }
    case 'rocket_flame': {
      const flicker = 0.85 + Math.abs(Math.sin(t * 36)) * 0.35;
      inner = `<g transform="scale(1 ${flicker})">
        <path d="M-32 -12 L0 110 L32 -12 Q0 -34 -32 -12 Z" fill="#f77f00" stroke="${INK}" stroke-width="5"/>
        <path d="M-16 -8 L0 72 L16 -8 Z" fill="#fcbf49"/>
        <circle cx="-18" cy="96" r="14" fill="#e9ecef" opacity=".75"/>
        <circle cx="16" cy="112" r="18" fill="#dee2e6" opacity=".65"/>
      </g>`;
      break;
    }
    case 'sun_moon': {
      const isNight = el.color && ['#e9ecef', '#f8f9fa', '#cbd5e1'].includes(el.color.toLowerCase());
      inner = isNight
        ? `<g><circle cx="0" cy="0" r="56" fill="${el.color || '#f8f9fa'}" stroke="${INK}" stroke-width="6"/><circle cx="22" cy="-12" r="46" fill="#1e293b"/></g>`
        : `<g><circle cx="0" cy="0" r="58" fill="${el.color || '#ffd166'}" stroke="${INK}" stroke-width="6"/>
            ${[0, 45, 90, 135, 180, 225, 270, 315]
              .map((deg) => `<path d="M0 -72 v-20" stroke="#ffd166" stroke-width="8" stroke-linecap="round" transform="rotate(${deg})"/>`)
              .join('')}
          </g>`;
      break;
    }
    case 'bicycle': {
      inner = `<g transform="translate(0 ${bounce * 0.7})">
        <g transform="translate(-58 18) rotate(${wheelRot})"><circle r="30" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-28 0 h56 M0 -28 v56" stroke="#94a3b8" stroke-width="3"/></g>
        <g transform="translate(58 18) rotate(${wheelRot})"><circle r="30" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-28 0 h56 M0 -28 v56" stroke="#94a3b8" stroke-width="3"/></g>
        <path d="M-58 18 L-10 -26 L36 -26 L58 18 M-10 -26 L-24 -44 M36 -26 L44 -48 L24 -52 M-58 18 L-4 18 L36 -26" fill="none" stroke="${el.color || '#ef476f'}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="-34" y="-50" width="24" height="10" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="3"/>
      </g>`;
      break;
    }
    case 'magic_carpet': {
      const hover = Math.sin(t * 4.5) * 6;
      const wave = Math.sin(t * 7) * 5;
      inner = `<g transform="translate(0 ${hover})">
        <path d="M-155 ${-4 + wave} Q0 -26 155 ${-4 - wave} L140 ${22 - wave} Q0 4 -140 ${22 + wave} Z" fill="${el.color || '#b91c1c'}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M-125 ${2 + wave * 0.7} Q0 -14 125 ${2 - wave * 0.7}" fill="none" stroke="#ffd166" stroke-width="6" stroke-dasharray="12 10"/>
        <circle cx="-154" cy="${12 + wave}" r="7" fill="#ffd166" stroke="${INK}" stroke-width="3"/>
        <circle cx="154" cy="${12 - wave}" r="7" fill="#ffd166" stroke="${INK}" stroke-width="3"/>
      </g>`;
      break;
    }
    case 'nile_felucca': {
      const rock = Math.sin(t * 2.5) * 3.5;
      inner = `<g transform="rotate(${rock})">
        <path d="M-170 -8 Q0 12 175 -14 L132 42 Q0 58 -132 42 Z" fill="${el.color || '#8d5b32'}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M-148 16 h296" stroke="#d9a45b" stroke-width="5"/>
        <path d="M-10 -220 V-4" stroke="#5c3822" stroke-width="10" stroke-linecap="round"/>
        <polygon points="-6,-215 110,-28 -6,-18" fill="#fffdf7" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      </g>`;
      break;
    }
    case 'airplane_jet': {
      const hover = Math.sin(t * 6) * 4;
      inner = `<g transform="translate(0 ${hover})">
        <polygon points="-225,-34 -185,-118 -135,-34" fill="#d62828" stroke="${INK}" stroke-width="7"/>
        <path d="M-240 0 Q-225 -46 -150 -50 L150 -50 Q235 -44 260 4 Q235 42 150 42 L-160 42 Q-225 38 -240 0 Z" fill="${bodyColor}" stroke="${INK}" stroke-width="8"/>
        <rect x="-210" y="2" width="445" height="16" fill="#1e5fa8" stroke="${INK}" stroke-width="3"/>
        <!-- Cabin & Cockpit Windows -->
        ${[-120, -55, 10, 75].map((wx) => `<rect x="${wx}" y="-34" width="42" height="30" rx="8" fill="#7fc8f8" stroke="${INK}" stroke-width="4"/>`).join('')}
        <path d="M150 -36 h58 q28 4 36 28 h-94 Z" fill="#a8dcff" stroke="${INK}" stroke-width="5"/>
        <polygon points="-45,26 55,26 15,92 -70,92" fill="#cbd5e1" stroke="${INK}" stroke-width="6"/>
      </g>`;
      break;
    }
    case 'koshary_pot': {
      const steam = Math.sin(t * 5) * 6;
      inner = `<g>
        <rect x="-110" y="-12" width="220" height="128" rx="14" fill="#94a3b8" stroke="${INK}" stroke-width="7"/>
        <rect x="-122" y="-26" width="244" height="22" rx="8" fill="#cbd5e1" stroke="${INK}" stroke-width="6"/>
        <rect x="-82" y="18" width="164" height="58" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="56" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="26" fill="#ffd166">${escapeXmlText(el.label || 'كشري سبايسي')}</text>
        <path d="M-40 -40 q${steam} -24 0 -46 M0 -44 q${-steam} -26 0 -52 M40 -40 q${steam} -24 0 -46" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".65"/>
      </g>`;
      break;
    }
    case 'school_desk': {
      inner = `<g>
        <rect x="-95" y="-18" width="190" height="26" rx="6" fill="#b48150" stroke="${INK}" stroke-width="6"/>
        <rect x="-78" y="8" width="156" height="44" rx="4" fill="#8d5b32" stroke="${INK}" stroke-width="5"/>
        <rect x="-72" y="52" width="14" height="72" fill="#475569" stroke="${INK}" stroke-width="5"/>
        <rect x="58" y="52" width="14" height="72" fill="#475569" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'hospital_bed': {
      inner = `<g>
        <rect x="-185" y="-26" width="370" height="56" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
        <rect x="-175" y="10" width="350" height="36" rx="8" fill="#90e0ef" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="-130" cy="-34" rx="34" ry="14" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <rect x="-150" y="46" width="16" height="56" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <rect x="134" y="46" width="16" height="56" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <circle cx="-142" cy="110" r="14" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <circle cx="142" cy="110" r="14" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'tv_stand': {
      const glow = 0.8 + Math.sin(t * 9) * 0.2;
      inner = `<g>
        <rect x="-140" y="-150" width="280" height="162" rx="12" fill="#111827" stroke="${INK}" stroke-width="7"/>
        <rect x="-124" y="-134" width="248" height="130" rx="6" fill="#38bdf8" opacity="${glow}" stroke="${INK}" stroke-width="4"/>
        <rect x="-24" y="12" width="48" height="28" fill="#334155" stroke="${INK}" stroke-width="5"/>
        <rect x="-110" y="40" width="220" height="64" rx="8" fill="#6b442a" stroke="${INK}" stroke-width="6"/>
      </g>`;
      break;
    }
    case 'fan_stand': {
      const spin = (t * 900) % 360;
      inner = `<g>
        <rect x="-46" y="90" width="92" height="18" rx="6" fill="#334155" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-95" width="16" height="185" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-120" r="68" fill="#e2e8f0" fill-opacity="0.35" stroke="${INK}" stroke-width="6"/>
        <g transform="translate(0 -120) rotate(${spin})">
          <ellipse cx="0" cy="-28" rx="11" ry="26" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="24" cy="18" rx="11" ry="26" transform="rotate(120 24 18)" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="-24" cy="18" rx="11" ry="26" transform="rotate(240 -24 18)" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
        </g>
        <circle cx="0" cy="-120" r="14" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'ac_unit': {
      const breeze = Math.sin(t * 7) * 8;
      inner = `<g>
        <rect x="-130" y="-42" width="260" height="84" rx="14" fill="#f8fafc" stroke="${INK}" stroke-width="7"/>
        <path d="M-108 18 h216" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
        <circle cx="96" cy="-16" r="6" fill="#22c55e"/>
        <path d="M-70 ${44 + breeze * 0.3} q-12 22 0 42 M0 ${48 + breeze * 0.3} q-12 22 0 42 M70 ${44 + breeze * 0.3} q-12 22 0 42" fill="none" stroke="#7dd3fc" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      </g>`;
      break;
    }
    case 'ambulance_vehicle': {
      const flash = Math.sin(t * 14) > 0;
      inner = `<g transform="translate(0 ${bounce})">
        <path d="M-210 30 L-200 -130 Q-190 -155 -140 -155 L120 -155 Q175 -150 198 -65 L220 -25 L220 30 Z" fill="#ffffff" stroke="${INK}" stroke-width="8"/>
        <rect x="-204" y="-36" width="420" height="22" fill="#e63946" stroke="${INK}" stroke-width="4"/>
        <path d="M-95 -108 v44 M-117 -86 h44" stroke="#e63946" stroke-width="14" stroke-linecap="round"/>
        <rect x="115" y="-128" width="66" height="58" rx="8" fill="#9bd6ff" stroke="${INK}" stroke-width="5"/>
        <rect x="-25" y="-175" width="54" height="20" rx="6" fill="${flash ? '#ef4444' : '#3b82f6'}" stroke="${INK}" stroke-width="4"/>
        <g transform="translate(-120 40) rotate(${wheelRot})"><circle r="40" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="15" fill="#cfd6e2"/></g>
        <g transform="translate(130 40) rotate(${wheelRot})"><circle r="40" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="15" fill="#cfd6e2"/></g>
      </g>`;
      break;
    }
    case 'bus_vehicle': {
      inner = `<g transform="translate(0 ${bounce})">
        <rect x="-270" y="-170" width="540" height="205" rx="20" fill="${el.color || '#dc2626'}" stroke="${INK}" stroke-width="8"/>
        <rect x="-250" y="-30" width="500" height="22" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        ${[-230, -130, -30, 70, 170].map((wx) => `<rect x="${wx}" y="-142" width="80" height="82" rx="8" fill="#9bd6ff" stroke="${INK}" stroke-width="5"/>`).join('')}
        <text x="0" y="-6" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="18" fill="${INK}">${escapeXmlText(el.label || 'أتوبيس هيئة النقل')}</text>
        <g transform="translate(-165 44) rotate(${wheelRot})"><circle r="44" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="18" fill="#cfd6e2"/></g>
        <g transform="translate(165 44) rotate(${wheelRot})"><circle r="44" fill="#1b1e26" stroke="${INK}" stroke-width="7"/><circle r="18" fill="#cfd6e2"/></g>
      </g>`;
      break;
    }
    case 'helicopter': {
      const hover = Math.sin(t * 7) * 5;
      const rotorW = 40 + Math.abs(Math.sin(t * 45)) * 180;
      inner = `<g transform="translate(0 ${hover})">
        <path d="M-210 -8 L-90 -18 L-60 -62 Q40 -86 135 -48 Q185 -22 180 20 Q165 46 60 48 L-65 48 L-95 16 L-210 12 Z" fill="${el.color || '#1d4ed8'}" stroke="${INK}" stroke-width="8"/>
        <polygon points="-225,-34 -200,-34 -195,12 -220,12" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <path d="M40 -54 Q130 -60 156 -8 L40 -8 Z" fill="#a8dcff" stroke="${INK}" stroke-width="5"/>
        <path d="M10 -66 v-28 M${10 - rotorW} -94 h${rotorW * 2}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
        <path d="M-50 48 v24 M85 48 v24 M-80 72 h195" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      </g>`;
      break;
    }
    case 'luggage_cart': {
      inner = `<g>
        <rect x="-76" y="-82" width="110" height="72" rx="10" fill="#2563eb" stroke="${INK}" stroke-width="6"/>
        <rect x="-44" y="-128" width="84" height="52" rx="8" fill="#f59e0b" stroke="${INK}" stroke-width="6"/>
        <path d="M-95 -10 h190 v18 h-190 Z M90 -10 L108 -106" fill="#64748b" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="-68" cy="24" r="18" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="68" cy="24" r="18" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'dinning_table': {
      inner = `<g>
        <rect x="-150" y="-14" width="300" height="24" rx="8" fill="${el.color || '#7c4a26'}" stroke="${INK}" stroke-width="6"/>
        <rect x="-125" y="10" width="22" height="145" fill="#5c361c" stroke="${INK}" stroke-width="5"/>
        <rect x="103" y="10" width="22" height="145" fill="#5c361c" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="-65" cy="-22" rx="34" ry="10" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="0" cy="-28" rx="44" ry="16" fill="#e09f3e" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="75" cy="-22" rx="32" ry="10" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'gym_bench': {
      inner = `<g>
        <rect x="-125" y="-18" width="250" height="26" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
        <rect x="-95" y="8" width="18" height="76" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <rect x="77" y="8" width="18" height="76" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <path d="M-80 -105 v87 M80 -105 v87" stroke="#94a3b8" stroke-width="10" stroke-linecap="round"/>
        <rect x="-118" y="-96" width="236" height="12" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
        <circle cx="-116" cy="-90" r="26" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
        <circle cx="116" cy="-90" r="26" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'football_goal': {
      inner = `<g>
        <path d="M-190 40 V-135 H190 V40" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="round"/>
        <path d="M-190 40 V-135 H190 V40" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        ${[-140, -90, -40, 10, 60, 110, 150].map((gx) => `<path d="M${gx} -130 V40" stroke="#e2e8f0" stroke-width="3" opacity=".7"/>`).join('')}
        ${[-100, -65, -30, 5].map((gy) => `<path d="M-185 ${gy} H185" stroke="#e2e8f0" stroke-width="3" opacity=".7"/>`).join('')}
      </g>`;
      break;
    }
    case 'bakery_counter': {
      inner = `<g>
        <rect x="-150" y="-20" width="300" height="135" rx="10" fill="${el.color || '#b45309'}" stroke="${INK}" stroke-width="7"/>
        <rect x="-160" y="-36" width="320" height="24" rx="6" fill="#fde68a" stroke="${INK}" stroke-width="6"/>
        ${[-95, -32, 32, 95].map((bx) => `<ellipse cx="${bx}" cy="-46" rx="26" ry="12" fill="#d97706" stroke="${INK}" stroke-width="4"/>`).join('')}
        <text x="0" y="55" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="26" fill="#fef3c7">${escapeXmlText(el.label || 'عيش بلدي سخن')}</text>
      </g>`;
      break;
    }
    case 'wedding_stage': {
      const pulse = 0.85 + Math.sin(t * 5) * 0.15;
      inner = `<g>
        <path d="M-190 40 V-150 Q0 -250 190 -150 V40" fill="none" stroke="#ffd166" stroke-width="18" opacity="${pulse}"/>
        <path d="M-190 40 V-150 Q0 -250 190 -150 V40" fill="none" stroke="${INK}" stroke-width="6"/>
        <rect x="-135" y="-56" width="270" height="96" rx="24" fill="#fff1f2" stroke="${INK}" stroke-width="7"/>
        <rect x="-118" y="-34" width="236" height="44" rx="14" fill="#fda4af" stroke="${INK}" stroke-width="5"/>
        <circle cx="-170" cy="-140" r="24" fill="#f43f5e" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-205" r="26" fill="#fb7185" stroke="${INK}" stroke-width="4"/>
        <circle cx="170" cy="-140" r="24" fill="#f43f5e" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'pyramid_monument': {
      inner = `<g>
        <polygon points="-220,60 -20,-220 180,60" fill="#d4a373" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <polygon points="-20,-220 180,60 40,60" fill="#bc8a5f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="80,60 200,-120 310,60" fill="#e6ccb2" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      </g>`;
      break;
    }
    case 'fanous_lantern': {
      const glow = 0.75 + Math.sin(t * 6) * 0.25;
      inner = `<g>
        <path d="M0 -130 v-45" stroke="${INK}" stroke-width="6"/>
        <polygon points="-42,-95 42,-95 62,-18 -62,-18" fill="${el.color || '#f59e0b'}" stroke="${INK}" stroke-width="6"/>
        <polygon points="-58,-18 58,-18 36,68 -36,68" fill="#fef08a" opacity="${glow}" stroke="${INK}" stroke-width="6"/>
        <polygon points="-42,68 42,68 54,100 -54,100" fill="${el.color || '#b45309'}" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="-115" r="14" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'cinema_screen': {
      const flick = 0.8 + Math.sin(t * 11) * 0.2;
      inner = `<g>
        <rect x="-260" y="-170" width="520" height="270" rx="12" fill="#0f172a" stroke="${INK}" stroke-width="8"/>
        <rect x="-238" y="-150" width="476" height="230" rx="6" fill="#bae6fd" opacity="${flick}" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="-25" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="#0f172a">${escapeXmlText(el.label || 'العرض الأول')}</text>
      </g>`;
      break;
    }
    case 'spotlight_beam': {
      const sweep = Math.sin(t * 2.5) * 14;
      inner = `<g transform="rotate(${sweep})">
        <polygon points="-24,-10 24,-10 155,340 -155,340" fill="${el.color || '#fef08a'}" opacity="0.28"/>
        <rect x="-32" y="-34" width="64" height="36" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
      </g>`;
      break;
    }
    case 'rain_cloud': {
      const dropY = (t * 140) % 70;
      inner = `<g>
        <ellipse cx="-55" cy="0" rx="62" ry="34" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="48" cy="4" rx="56" ry="30" fill="#64748b" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="-22" rx="72" ry="42" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
        ${[-60, -20, 20, 60].map((rx, i) => `<path d="M${rx} ${42 + ((dropY + i * 22) % 70)} l-8 24" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>`).join('')}
      </g>`;
      break;
    }
    case 'fireworks_burst': {
      const burst = 0.65 + Math.abs(Math.sin(t * 4)) * 0.45;
      inner = `<g transform="scale(${burst})">
        ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
          .map(
            (deg, i) =>
              `<path d="M0 -18 v-56" stroke="${['#fbbf24', '#f43f5e', '#38bdf8', '#a855f7'][i % 4]}" stroke-width="7" stroke-linecap="round" transform="rotate(${deg})"/>`
          )
          .join('')}
      </g>`;
      break;
    }
    case 'giant_pyramid_wip': {
      const pulleyY = Math.sin(t * 2.4) * 18;
      inner = `<g>
        <polygon points="-190,110 0,-170 190,110" fill="#d97706" stroke="${INK}" stroke-width="8"/>
        <polygon points="-110,-4 110,-4 72,-62 -72,-62" fill="#f59e0b" stroke="${INK}" stroke-width="6"/>
        <rect x="-150" y="34" width="300" height="14" fill="#78350f" stroke="${INK}" stroke-width="4"/>
        <rect x="80" y="${-48 + pulleyY}" width="54" height="40" rx="5" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
        <line x1="107" y1="-120" x2="107" y2="${-48 + pulleyY}" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'dragon_creature': {
      const flap = Math.sin(t * 7) * 22;
      const fire = 0.8 + Math.sin(t * 14) * 0.25;
      inner = `<g>
        <path d="M-20 -20 Q-120 ${-130 + flap} -170 ${-50 + flap} Q-90 -10 -20 10 Z" fill="#b91c1c" stroke="${INK}" stroke-width="6"/>
        <ellipse cx="0" cy="20" rx="76" ry="52" fill="#16a34a" stroke="${INK}" stroke-width="7"/>
        <path d="M40 -10 Q95 -65 130 -35 Q110 10 55 16 Z" fill="#15803d" stroke="${INK}" stroke-width="7"/>
        <polygon points="82,-52 74,-84 96,-58" fill="#fde047" stroke="${INK}" stroke-width="4"/>
        <circle cx="98" cy="-36" r="8" fill="#fde047" stroke="${INK}" stroke-width="3"/>
        <path d="M130 -30 Q${195 * fire} -52 ${230 * fire} -18 Q${190 * fire} 8 130 -16 Z" fill="#f97316" stroke="${INK}" stroke-width="4" opacity="0.88"/>
        <path d="M-68 38 Q-140 60 -158 14" fill="none" stroke="#15803d" stroke-width="14" stroke-linecap="round"/>
      </g>`;
      break;
    }
    case 'giant_monster': {
      const stomp = Math.sin(t * 4) * 6;
      inner = `<g transform="translate(0 ${stomp})">
        <ellipse cx="0" cy="-20" rx="90" ry="110" fill="${el.color || '#15803d'}" stroke="${INK}" stroke-width="8"/>
        <path d="M-46 -112 Q-76 -160 -42 -168 Q-20 -140 -26 -116" fill="#fde68a" stroke="${INK}" stroke-width="6"/>
        <path d="M46 -112 Q76 -160 42 -168 Q20 -140 26 -116" fill="#fde68a" stroke="${INK}" stroke-width="6"/>
        <circle cx="-32" cy="-54" r="14" fill="#fde047" stroke="${INK}" stroke-width="5"/>
        <circle cx="32" cy="-54" r="14" fill="#fde047" stroke="${INK}" stroke-width="5"/>
        <path d="M-38 -10 Q0 24 38 -10 Z" fill="#7f1d1d" stroke="${INK}" stroke-width="5"/>
        <polygon points="-22,-8 -14,10 -6,-8" fill="#ffffff"/>
        <polygon points="6,-8 14,10 22,-8" fill="#ffffff"/>
      </g>`;
      break;
    }
    case 'giant_boulder': {
      inner = `<g>
        <polygon points="-74,40 -86,-22 -36,-66 42,-58 84,-8 66,46 -18,54" fill="#78716c" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M-36 -28 l28 18 l-12 28" fill="none" stroke="#44403c" stroke-width="6" stroke-linecap="round"/>
      </g>`;
      break;
    }
    case 'royal_throne': {
      inner = `<g>
        <rect x="-56" y="-128" width="112" height="140" rx="22" fill="#991b1b" stroke="#fbbf24" stroke-width="9"/>
        <rect x="-72" y="-14" width="144" height="36" rx="8" fill="#fbbf24" stroke="${INK}" stroke-width="6"/>
        <rect x="-58" y="22" width="18" height="44" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <rect x="40" y="22" width="18" height="44" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-94" r="16" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
      </g>`;
      break;
    }
    case 'time_portal': {
      const spin = (t * 95) % 360;
      inner = `<g>
        <ellipse cx="0" cy="0" rx="86" ry="132" fill="#312e81" stroke="#38bdf8" stroke-width="10"/>
        <g transform="rotate(${spin})">
          <ellipse cx="0" cy="0" rx="58" ry="88" fill="none" stroke="#a855f7" stroke-width="8" stroke-dasharray="28 18"/>
          <ellipse cx="0" cy="0" rx="32" ry="52" fill="none" stroke="#fde047" stroke-width="6" stroke-dasharray="18 14"/>
        </g>
        <circle cx="0" cy="0" r="18" fill="#e0f2fe" opacity="0.9"/>
      </g>`;
      break;
    }
    case 'treasure_chest': {
      inner = `<g>
        <rect x="-64" y="-18" width="128" height="72" rx="10" fill="#92400e" stroke="${INK}" stroke-width="7"/>
        <path d="M-68 -18 Q0 -76 68 -18 Z" fill="#b45309" stroke="${INK}" stroke-width="7"/>
        <ellipse cx="0" cy="-18" rx="46" ry="12" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
        <rect x="-14" y="-22" width="28" height="32" rx="5" fill="#fbbf24" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'catapult_siege': {
      const swing = Math.sin(t * 2.5) * 18;
      inner = `<g>
        <rect x="-86" y="22" width="172" height="24" rx="6" fill="#78350f" stroke="${INK}" stroke-width="6"/>
        <polygon points="-24,22 0,-46 24,22" fill="#92400e" stroke="${INK}" stroke-width="6"/>
        <g transform="translate(0 -16) rotate(${-22 + swing})">
          <rect x="-92" y="-8" width="150" height="16" rx="4" fill="#b45309" stroke="${INK}" stroke-width="5"/>
          <circle cx="-90" cy="-14" r="24" fill="#d97706" stroke="${INK}" stroke-width="5"/>
        </g>
        <circle cx="-54" cy="46" r="18" fill="#451a03" stroke="${INK}" stroke-width="5"/>
        <circle cx="54" cy="46" r="18" fill="#451a03" stroke="${INK}" stroke-width="5"/>
      </g>`;
      break;
    }
    case 'custom_svg': {
      inner = sanitizeSceneSvg(el.svg || '');
      break;
    }
  }

  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${inner}</g>`;
}

// ---------- 15 Painted World Sets ----------
export function drawSet(set: SetType, progress = 0, t = 0): string {
  switch (set) {
    case 'bedroom_1760': {
      return `
      <defs>
        <linearGradient id="wall1760" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a20"/><stop offset="1" stop-color="#231912"/></linearGradient>
        <linearGradient id="wood1760" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c3b25"/><stop offset="1" stop-color="#3c2516"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#wall1760)"/>
      <path d="M120 420 h140 M180 460 h90 M740 520 h160 M780 560 h100" stroke="#2a1d15" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <rect x="130" y="540" width="220" height="290" rx="8" fill="#172030" stroke="${INK}" stroke-width="7"/>
      <path d="M240 540 v290 M130 685 h220" stroke="${INK}" stroke-width="7"/>
      <circle cx="290" cy="610" r="22" fill="#f7e8c8" opacity=".85"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="url(#wood1760)" stroke="${INK}" stroke-width="8"/>
      <path d="M-200 1460 h1480 M-200 1560 h1480 M240 1380 l-80 300 M640 1380 l40 300" stroke="#2a180d" stroke-width="5" opacity=".7"/>
      <rect x="290" y="1140" width="560" height="240" rx="14" fill="#6b442a" stroke="${INK}" stroke-width="8"/>
      <rect x="780" y="960" width="60" height="420" rx="10" fill="#52331e" stroke="${INK}" stroke-width="8"/>
      <rect x="280" y="1090" width="510" height="80" rx="22" fill="#d8cbb8" stroke="${INK}" stroke-width="7"/>
      <ellipse cx="700" cy="1075" rx="75" ry="34" fill="#efe6d8" stroke="${INK}" stroke-width="6"/>
      <rect x="120" y="1150" width="160" height="230" rx="8" fill="#5a3822" stroke="${INK}" stroke-width="7"/>
      <path d="M135 1230 h130 M185 1190 h30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    }
    case 'bedroom_night': {
      return `
      <defs>
        <linearGradient id="wallNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262c3d"/><stop offset="1" stop-color="#151924"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#wallNight)"/>
      <rect x="640" y="540" width="210" height="260" rx="8" fill="#1e2433" stroke="${INK}" stroke-width="7"/>
      <path d="M680 620 l40 -40 l50 60 l40 -30" fill="none" stroke="#4d5c7d" stroke-width="6" stroke-linecap="round"/>
      <rect x="140" y="500" width="260" height="340" rx="6" fill="#0d1322" stroke="${INK}" stroke-width="7"/>
      <path d="M140 560 h260 M140 620 h260 M140 680 h260 M140 740 h260" stroke="#2c354c" stroke-width="6"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#1b1e29" stroke="${INK}" stroke-width="8"/>
      <path d="M-200 1480 h1480 M-200 1600 h1480" stroke="#11131b" stroke-width="5"/>
      <rect x="300" y="1140" width="560" height="240" rx="14" fill="#2d3447" stroke="${INK}" stroke-width="8"/>
      <rect x="780" y="980" width="66" height="400" rx="12" fill="#222838" stroke="${INK}" stroke-width="8"/>
      <rect x="290" y="1095" width="500" height="75" rx="20" fill="#cfd6e6" stroke="${INK}" stroke-width="7"/>
      <ellipse cx="705" cy="1075" rx="78" ry="34" fill="#e8edf7" stroke="${INK}" stroke-width="6"/>
      <rect x="115" y="1160" width="170" height="220" rx="10" fill="#252b3b" stroke="${INK}" stroke-width="7"/>
      <path d="M135 1250 h130" stroke="${INK}" stroke-width="5"/>`;
    }
    case 'office_desk': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#cfd6dd"/>
      <path d="M-200 840 h1480" stroke="#aeb8c2" stroke-width="6"/>
      <circle cx="540" cy="610" r="85" fill="#f7f7f5" stroke="${INK}" stroke-width="8"/>
      <path d="M540 610 l0 -48 M540 610 l${Math.cos((progress + t * 0.25) * 6) * 42} ${Math.sin((progress + t * 0.25) * 6) * 42}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <rect x="240" y="340" width="600" height="32" rx="8" fill="#e8f4ff" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#8b949e" stroke="${INK}" stroke-width="8"/>
      <rect x="440" y="990" width="160" height="240" rx="22" fill="#29303d" stroke="${INK}" stroke-width="7"/>
      <rect x="180" y="1160" width="720" height="44" rx="8" fill="#a8764b" stroke="${INK}" stroke-width="7"/>
      <rect x="230" y="1204" width="46" height="176" fill="#7c5433" stroke="${INK}" stroke-width="6"/>
      <rect x="804" y="1204" width="46" height="176" fill="#7c5433" stroke="${INK}" stroke-width="6"/>`;
    }
    case 'kitchen_fridge': {
      const hum = Math.sin(t * 20) * 1.5;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#2b303a"/>
      <path d="M-200 600 h1480 M-200 760 h1480 M-200 920 h1480 M240 400 v980 M480 400 v980 M720 400 v980" stroke="#1e222b" stroke-width="4"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#3a3f4b" stroke="${INK}" stroke-width="8"/>
      <g transform="translate(${hum} 0)">
        <rect x="140" y="640" width="320" height="740" rx="16" fill="#dfe5ec" stroke="${INK}" stroke-width="8"/>
        <rect x="165" y="675" width="230" height="440" rx="8" fill="#fffbe6" stroke="${INK}" stroke-width="6"/>
        <path d="M165 820 h230 M165 960 h230" stroke="${INK}" stroke-width="6"/>
        <polygon points="445,650 565,610 565,1370 445,1370" fill="#c7d0da" stroke="${INK}" stroke-width="7"/>
      </g>`;
    }
    case 'cairo_street': {
      const scroll = (t * 280) % 1600;
      const carX = 1350 - ((t * 360) % 1800);
      const taxiX = -240 + ((t * 310) % 1720);
      const walkA = (t * 72) % 1280;
      const walkB = 1180 - ((t * 58) % 1280);
      const bob = (phase: number) => Math.abs(Math.sin(t * 7 + phase)) * 6;
      const crowdPerson = (px: number, py: number, s: number, fill: string, headAcc = '', phase = 0) => {
        const yB = py - bob(phase);
        const leg = Math.sin(t * 7 + phase) * 11;
        return `<g transform="translate(${px.toFixed(0)} ${yB.toFixed(0)}) scale(${s.toFixed(2)})">
          <circle cx="0" cy="-108" r="18" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          ${headAcc}
          <path d="M-16 -86 Q0 -94 16 -86 L20 -26 H-20 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-8 -26 L${(-8 - leg).toFixed(0)} 0 M8 -26 L${(8 + leg).toFixed(0)} 0" stroke="${fill}" stroke-width="8" stroke-linecap="round"/>
        </g>`;
      };
      return `
      <defs>
        <linearGradient id="skyCairo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2742"/><stop offset="1" stop-color="#605372"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyCairo)"/>
      <!-- Far city skyline silhouette -->
      <path d="M-80 1350 V660 H40 V540 H150 V720 H340 V610 H430 V780 H620 V520 H710 V690 H980 V580 H1160 V1350 Z" fill="#232030" opacity="0.65"/>
      <!-- Main Cairo buildings with balconies, AC units & dish -->
      <rect x="40" y="500" width="320" height="860" fill="#463e4a" stroke="${INK}" stroke-width="7"/>
      <rect x="395" y="585" width="250" height="775" fill="#373240" stroke="${INK}" stroke-width="7"/>
      <rect x="675" y="455" width="365" height="905" fill="#3f3946" stroke="${INK}" stroke-width="7"/>
      <!-- AC units & satellite dish -->
      <rect x="305" y="640" width="44" height="28" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="3"/>
      <rect x="700" y="700" width="44" height="28" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="3"/>
      <path d="M895 455 Q915 415 950 432 Q930 462 895 455 Z" fill="#e2e8f0" stroke="${INK}" stroke-width="3"/>
      <!-- Balcony clothes line -->
      <path d="M90 865 Q210 892 330 865" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="135" y="876" width="26" height="32" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="2"/>
      <rect x="192" y="882" width="28" height="28" rx="4" fill="#38bdf8" stroke="${INK}" stroke-width="2"/>
      <rect x="255" y="875" width="24" height="34" rx="4" fill="#facc15" stroke="${INK}" stroke-width="2"/>
      <!-- Glowing apartment windows -->
      <rect x="95" y="580" width="58" height="76" fill="#ffcf70" stroke="${INK}" stroke-width="4"/>
      <rect x="195" y="580" width="58" height="76" fill="#23202a" stroke="${INK}" stroke-width="4"/>
      <rect x="130" y="730" width="60" height="76" fill="#ffe19c" stroke="${INK}" stroke-width="4"/>
      <rect x="445" y="660" width="52" height="70" fill="#ffcf70" stroke="${INK}" stroke-width="4"/>
      <rect x="530" y="660" width="52" height="70" fill="#25222c" stroke="${INK}" stroke-width="4"/>
      <rect x="745" y="560" width="68" height="86" fill="#ffcf70" stroke="${INK}" stroke-width="4"/>
      <rect x="870" y="560" width="68" height="86" fill="#ffd885" stroke="${INK}" stroke-width="4"/>
      <rect x="780" y="725" width="64" height="82" fill="#282430" stroke="${INK}" stroke-width="4"/>
      <!-- Ground floor shops with Arabic signage & warm light -->
      <rect x="55" y="1080" width="295" height="62" rx="8" fill="#b83b3b" stroke="${INK}" stroke-width="6"/>
      <text x="202" y="1122" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="26" fill="#fef08a">بقالة ومخبز الحارة</text>
      <rect x="70" y="1142" width="265" height="208" fill="#2f241f" stroke="${INK}" stroke-width="5"/>
      <rect x="92" y="1162" width="110" height="105" fill="#fde68a" opacity="0.55" stroke="${INK}" stroke-width="4"/>
      <rect x="410" y="1115" width="220" height="54" rx="8" fill="#0f766e" stroke="${INK}" stroke-width="5"/>
      <text x="520" y="1151" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="24" fill="#ecfeff">صيدلية الشفاء</text>
      <rect x="695" y="1085" width="320" height="60" rx="8" fill="#1d4ed8" stroke="${INK}" stroke-width="6"/>
      <text x="855" y="1125" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="25" fill="#fef9c3">كشري ومأكولات</text>
      <rect x="715" y="1145" width="280" height="205" fill="#282220" stroke="${INK}" stroke-width="5"/>
      <rect x="740" y="1168" width="120" height="98" fill="#fbbf24" opacity="0.48" stroke="${INK}" stroke-width="4"/>
      <!-- Street lamp & warm light cone -->
      <path d="M510 1380 V620 q0 -40 45 -40 h45" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <polygon points="605,602 470,1360 740,1360" fill="#ffe08a" opacity="0.09"/>
      <ellipse cx="605" cy="595" rx="28" ry="14" fill="#ffe08a" stroke="${INK}" stroke-width="5"/>
      <!-- Back sidewalk crowd (real busy Cairo street life) -->
      <g opacity="0.72">
        ${crowdPerson(135, 1348, 0.88, '#3b4a62', '<rect x="-15" y="-128" width="30" height="10" rx="4" fill="#dc2626"/>', 0.4)}
        ${crowdPerson(275, 1348, 0.84, '#6b3e52', '<path d="M-19 -112 Q0 -132 19 -112 L16 -88 H-16 Z" fill="#8e44ad"/>', 1.8)}
        ${crowdPerson(490, 1348, 0.82, '#5c5346', '<ellipse cx="0" cy="-124" rx="18" ry="8" fill="#f1f5f9"/>', 2.7)}
        ${crowdPerson(765, 1348, 0.88, '#2d4f4a', '<rect x="-14" y="-126" width="28" height="9" rx="4" fill="#1e293b"/>', 1.1)}
        ${crowdPerson(915, 1348, 0.85, '#594236', '', 3.5)}
      </g>
      <!-- Passing foreground/midground street traffic (multi-lane realistic Cairo rush!) -->
      <g transform="translate(${carX.toFixed(0)} 1335)" opacity="0.62">
        <rect x="-110" y="-68" width="220" height="62" rx="14" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <rect x="-78" y="-92" width="138" height="32" rx="8" fill="#334155" stroke="${INK}" stroke-width="4"/>
        <circle cx="-108" cy="-24" r="10" fill="#ffe066"/>
        <circle cx="106" cy="-24" r="8" fill="#ef4444"/>
        <circle cx="-64" cy="-2" r="16" fill="#0f172a"/><circle cx="64" cy="-2" r="16" fill="#0f172a"/>
      </g>
      <g transform="translate(${taxiX.toFixed(0)} 1450)" opacity="0.72">
        <rect x="-105" y="-56" width="210" height="52" rx="12" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
        <rect x="-105" y="-22" width="210" height="16" fill="#111827"/>
        <rect x="-18" y="-96" width="38" height="15" rx="4" fill="#facc15" stroke="${INK}" stroke-width="3"/>
        <rect x="-66" y="-82" width="128" height="30" rx="8" fill="#bae6fd" stroke="${INK}" stroke-width="3"/>
        <circle cx="102" cy="-28" r="9" fill="#fef08a"/>
        <circle cx="-102" cy="-28" r="8" fill="#ef4444"/>
        <circle cx="-58" cy="0" r="15" fill="#111"/><circle cx="58" cy="0" r="15" fill="#111"/>
      </g>
      <!-- Moving pedestrians along sidewalk -->
      <g opacity="0.78">
        ${crowdPerson(-80 + walkA, 1365, 0.92, '#475569', '<rect x="-15" y="-128" width="30" height="9" rx="4" fill="#0ea5e9"/>', 0.2)}
        ${crowdPerson(walkB, 1362, 0.86, '#7c3f4d', '<path d="M-19 -112 Q0 -132 19 -112 L16 -88 H-16 Z" fill="#a855f7"/>', 2.1)}
      </g>
      <!-- Sidewalk curb & Asphalt -->
      <rect x="-1000" y="1350" width="${W + 2000}" height="52" fill="#78727a" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1400" width="${W + 2000}" height="880" fill="#22242c" stroke="${INK}" stroke-width="8"/>
      <path d="M${(120 - scroll * 0.15).toFixed(0)} 1540 h160 M${(460 - scroll * 0.15).toFixed(0)} 1540 h160 M${(800 - scroll * 0.15).toFixed(0)} 1540 h160" stroke="#e2cf7e" stroke-width="12" stroke-linecap="round" opacity=".82"/>`;
    }
    case 'microbus_inside': {
      const roadScroll = (t * 520) % 720;
      const trafficX = 1280 - ((t * 420) % 1620);
      const bump = Math.sin(t * 16) * 4;
      const bob = (phase: number) => Math.sin(t * 16 + phase) * 5;
      const riderBust = (rx: number, ry: number, color: string, headAcc = '', phase = 0, s = 0.95) =>
        `<g transform="translate(${rx} ${(ry + bob(phase)).toFixed(0)}) scale(${s})">
          <path d="M-42 68 Q-36 10 0 8 Q36 10 42 68 Z" fill="${color}" stroke="${INK}" stroke-width="5"/>
          <circle cx="0" cy="-24" r="30" fill="#f1d3b3" stroke="${INK}" stroke-width="5"/>
          ${headAcc}
          <circle cx="-9" cy="-27" r="3.5" fill="${INK}"/><circle cx="9" cy="-27" r="3.5" fill="${INK}"/>
          <path d="M-8 -13 Q0 -9 8 -13" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        </g>`;
      return `
      <defs>
        <linearGradient id="skyMB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#335073"/><stop offset="1" stop-color="#8bb3db"/></linearGradient>
      </defs>
      <!-- Outside scrolling Cairo buildings, signs, poles & traffic through window -->
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyMB)"/>
      <g transform="translate(${(-roadScroll).toFixed(0)} 0)">
        ${[0, 1, 2, 3]
          .map((i) => {
            const bx = -100 + i * 360;
            return `<rect x="${bx}" y="520" width="215" height="500" fill="${i % 2 === 0 ? '#5c514d' : '#4a4e5e'}" stroke="${INK}" stroke-width="6"/>
            <rect x="${bx + 26}" y="590" width="44" height="56" fill="#ffcf70" stroke="${INK}" stroke-width="3"/>
            <rect x="${bx + 128}" y="590" width="44" height="56" fill="#2c303a" stroke="${INK}" stroke-width="3"/>
            <rect x="${bx + 14}" y="820" width="186" height="44" rx="6" fill="${i % 2 === 0 ? '#b91c1c' : '#1d4ed8'}" stroke="${INK}" stroke-width="4"/>
            <rect x="${bx + 260}" y="470" width="14" height="550" fill="#2d3038"/>`;
          })
          .join('')}
      </g>
      <!-- Outside rushing vehicle silhouettes behind microbus windows -->
      <g transform="translate(${trafficX.toFixed(0)} 915)" opacity="0.68">
        <rect x="-120" y="-58" width="240" height="56" rx="12" fill="#facc15" stroke="${INK}" stroke-width="4"/>
        <rect x="-78" y="-88" width="136" height="32" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="3"/>
        <circle cx="-116" cy="-26" r="9" fill="#fff"/>
      </g>
      <!-- Microbus interior frame & ceiling -->
      <g transform="translate(0 ${bump.toFixed(1)})">
        <path d="M-1000 -400 H2080 V590 H-1000 Z" fill="#272e3c" stroke="${INK}" stroke-width="8"/>
        <!-- Neon strip inside roof + hanging prayer beads & tassel -->
        <rect x="240" y="470" width="600" height="24" rx="10" fill="#9bf6ff" stroke="${INK}" stroke-width="5"/>
        <g transform="translate(540 590) rotate(${(Math.sin(t * 9) * 14).toFixed(1)})">
          <path d="M0 0 V58" stroke="#facc15" stroke-width="4"/>
          <circle cx="0" cy="64" r="12" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        </g>
        <!-- Windshield / window sticker vibes -->
        <rect x="85" y="608" width="175" height="44" rx="8" fill="#0f172a" opacity="0.82" stroke="#facc15" stroke-width="3"/>
        <text x="172" y="638" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="20" fill="#fde047">الأجرة 10ج</text>
        <rect x="805" y="608" width="190" height="44" rx="8" fill="#0f172a" opacity="0.82" stroke="#38bdf8" stroke-width="3"/>
        <text x="900" y="638" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="20" fill="#e0f2fe">يا مسهل يا رب</text>
        <!-- Window frame mullions + curtains -->
        <rect x="60" y="590" width="960" height="390" fill="none" stroke="${INK}" stroke-width="14"/>
        <path d="M380 590 v390 M700 590 v390" stroke="#2c3342" stroke-width="16"/>
        <path d="M68 598 Q105 700 72 860 L68 960 Z" fill="#9f1239" opacity="0.65"/>
        <path d="M1012 598 Q975 700 1008 860 L1012 960 Z" fill="#9f1239" opacity="0.65"/>
        <!-- Packed background passengers shoulder-to-shoulder inside the microbus! -->
        <g opacity="0.86">
          ${riderBust(155, 930, '#334155', '<rect x="-26" y="-56" width="52" height="14" rx="5" fill="#dc2626"/>', 0.2, 0.92)}
          ${riderBust(295, 932, '#6b21a8', '<path d="M-32 -26 Q0 -62 32 -26 L28 10 H-28 Z" fill="#8e44ad" stroke="' + INK + '" stroke-width="4"/>', 1.1, 0.9)}
          ${riderBust(470, 928, '#1e3a8a', '<path d="M-12 -14 H12" stroke="#111" stroke-width="6"/>', 2.0, 0.94)}
          ${riderBust(615, 934, '#0f766e', '<rect x="-26" y="-54" width="52" height="12" rx="4" fill="#1e293b"/>', 2.9, 0.9)}
          ${riderBust(790, 930, '#9a3412', '<ellipse cx="0" cy="-48" rx="30" ry="14" fill="#f8fafc" stroke="' + INK + '" stroke-width="4"/>', 3.7, 0.92)}
          ${riderBust(930, 932, '#475569', '<circle cx="-11" cy="-27" r="9" fill="none" stroke="' + INK + '" stroke-width="3"/><circle cx="11" cy="-27" r="9" fill="none" stroke="' + INK + '" stroke-width="3"/>', 4.5, 0.9)}
        </g>
        <!-- Overhead hand grab rails -->
        <path d="M90 670 H990" stroke="#94a3b8" stroke-width="8" opacity="0.72"/>
        <!-- Lower panel & Packed Passenger benches -->
        <rect x="-1000" y="980" width="${W + 2000}" height="1200" fill="#3b4252" stroke="${INK}" stroke-width="8"/>
        <rect x="80" y="1090" width="280" height="190" rx="22" fill="#8b2635" stroke="${INK}" stroke-width="7"/>
        <rect x="400" y="1090" width="280" height="190" rx="22" fill="#8b2635" stroke="${INK}" stroke-width="7"/>
        <rect x="720" y="1090" width="280" height="190" rx="22" fill="#8b2635" stroke="${INK}" stroke-width="7"/>
        <!-- Floor -->
        <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#22262e" stroke="${INK}" stroke-width="8"/>
      </g>`;
    }
    case 'microbus_stop': {
      const waitBob = (p: number) => Math.sin(t * 3.5 + p) * 3;
      const waiter = (wx: number, wy: number, fill: string, acc = '', p = 0, wave = false) =>
        `<g transform="translate(${wx} ${(wy + waitBob(p)).toFixed(0)})">
          <circle cx="0" cy="-104" r="18" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          ${acc}
          <path d="M-16 -82 Q0 -90 16 -82 L18 -24 H-18 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-8 -24 V0 M8 -24 V0" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>
          ${wave ? `<path d="M14 -72 L34 -105" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>` : ''}
        </g>`;
      return `
      <defs>
        <linearGradient id="skyStop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a608a"/><stop offset="1" stop-color="#d49b6a"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyStop)"/>
      <!-- City buildings -->
      <rect x="40" y="540" width="270" height="820" fill="#63534b" stroke="${INK}" stroke-width="7"/>
      <rect x="720" y="480" width="320" height="880" fill="#524d5c" stroke="${INK}" stroke-width="7"/>
      <!-- Stop Signpole -->
      <rect x="255" y="750" width="16" height="610" fill="#464d5c" stroke="${INK}" stroke-width="6"/>
      <rect x="130" y="665" width="265" height="90" rx="12" fill="#1e5fa8" stroke="${INK}" stroke-width="7"/>
      <text x="262" y="720" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="24" fill="#ffffff">موقف الميكروباص</text>
      <!-- Waiting microbus silhouette in distance -->
      <g transform="translate(860 1320)" opacity="0.65">
        <rect x="-150" y="-92" width="300" height="88" rx="16" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <rect x="-150" y="-38" width="300" height="16" fill="#2563eb"/>
        <rect x="-126" y="-80" width="58" height="32" rx="4" fill="#60a5fa"/><rect x="-56" y="-80" width="58" height="32" rx="4" fill="#60a5fa"/><rect x="14" y="-80" width="58" height="32" rx="4" fill="#60a5fa"/>
        <circle cx="-148" cy="-24" r="9" fill="#fef08a"/>
      </g>
      <!-- Crowd waiting at the microbus stop -->
      <g opacity="0.78">
        ${waiter(125, 1344, '#334155', '<rect x="-14" y="-124" width="28" height="9" rx="4" fill="#dc2626"/>', 0.3, true)}
        ${waiter(195, 1342, '#6b21a8', '<path d="M-19 -108 Q0 -128 19 -108 L16 -84 H-16 Z" fill="#a855f7"/>', 1.1)}
        ${waiter(355, 1344, '#0f766e', '', 1.9)}
        ${waiter(430, 1342, '#78350f', '<ellipse cx="0" cy="-120" rx="18" ry="8" fill="#f8fafc"/>', 2.4, true)}
        ${waiter(645, 1344, '#1e3a8a', '', 3.1)}
        ${waiter(710, 1342, '#991b1b', '', 4.0)}
      </g>
      <!-- Curb & Road -->
      <rect x="-1000" y="1340" width="${W + 2000}" height="52" fill="#8f8980" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1392" width="${W + 2000}" height="900" fill="#292c34" stroke="${INK}" stroke-width="8"/>
      <path d="M80 1560 h180 M440 1560 h180 M800 1560 h180" stroke="#e9c46a" stroke-width="12" stroke-linecap="round"/>`;
    }
    case 'metro_station': {
      const trainSlide = Math.min(0, (progress - 0.5) * 900);
      const commuter = (cx: number, fill: string, acc = '') =>
        `<g transform="translate(${cx} 1220)">
          <circle cx="0" cy="-98" r="16" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          ${acc}
          <path d="M-14 -78 H14 L16 -22 H-16 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-7 -22 V0 M7 -22 V0" stroke="${fill}" stroke-width="6" stroke-linecap="round"/>
        </g>`;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#2b303c"/>
      <!-- Station tile wall & route stripe -->
      <rect x="-1000" y="420" width="${W + 2000}" height="620" fill="#cfd6df" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="740" width="${W + 2000}" height="34" fill="#1e5fa8"/>
      <!-- Station Name Sign (below top label pill zone) -->
      <rect x="310" y="618" width="460" height="92" rx="14" fill="#11151e" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="676" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="31" fill="#ffd166">محطة الشهداء — اتجاه المرج</text>
      <!-- Tunnel opening & incoming metro car silhouette -->
      <rect x="640" y="785" width="460" height="415" fill="#13161e" stroke="${INK}" stroke-width="8"/>
      <g transform="translate(${trainSlide.toFixed(0)} 0)">
        <rect x="660" y="830" width="430" height="345" rx="18" fill="#dce2ea" stroke="${INK}" stroke-width="7"/>
        <rect x="660" y="960" width="430" height="24" fill="#d62828"/>
        <rect x="695" y="860" width="110" height="80" rx="8" fill="#23344d" stroke="${INK}" stroke-width="5"/>
        <circle cx="710" cy="1105" r="16" fill="#ffe66d" stroke="${INK}" stroke-width="4"/>
      </g>
      <!-- Crowd of passengers waiting behind the yellow safety line -->
      <g opacity="0.72">
        ${commuter(110, '#334155', '<rect x="-13" y="-116" width="26" height="8" rx="3" fill="#dc2626"/>')}
        ${commuter(175, '#7e22ce', '<path d="M-17 -102 Q0 -120 17 -102 L14 -82 H-14 Z" fill="#a855f7"/>')}
        ${commuter(250, '#0f766e')}
        ${commuter(320, '#475569')}
        ${commuter(415, '#1e3a8a')}
        ${commuter(485, '#9a3412')}
        ${commuter(560, '#52525b')}
      </g>
      <!-- Platform floor & Yellow safety tactile line -->
      <rect x="-1000" y="1200" width="${W + 2000}" height="180" fill="#5e6470" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1225" width="${W + 2000}" height="24" fill="#f4b942" stroke="${INK}" stroke-width="4"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#777d8a" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'metro_inside': {
      const sway = Math.sin(t * 4.5) * 6;
      const tunnelLights = (t * 820) % 520;
      const standRider = (rx: number, fill: string, acc = '', raiseArm = false) =>
        `<g transform="translate(${rx} 1310) rotate(${(sway * 0.35).toFixed(1)})">
          <circle cx="0" cy="-285" r="24" fill="${fill}" stroke="${INK}" stroke-width="4"/>
          ${acc}
          <path d="M-24 -255 Q0 -266 24 -255 L28 -120 H-28 Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
          ${raiseArm ? `<path d="M18 -245 L26 -420" stroke="${fill}" stroke-width="11" stroke-linecap="round"/>` : ''}
        </g>`;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#cbd2db"/>
      <!-- Dark tunnel rushing past window -->
      <rect x="110" y="680" width="860" height="340" rx="16" fill="#12151f" stroke="${INK}" stroke-width="9"/>
      <g transform="translate(${(-tunnelLights).toFixed(0)} 0)">
        ${[0, 1, 2, 3].map((i) => `<rect x="${200 + i * 520}" y="760" width="110" height="18" rx="6" fill="#ffd166" opacity=".75"/>`).join('')}
      </g>
      <!-- Line map & Overhead hand-rail bar (clear of top label pill) -->
      <rect x="330" y="575" width="420" height="58" rx="10" fill="#192130" stroke="${INK}" stroke-width="6"/>
      <path d="M370 604 h340" stroke="#30d158" stroke-width="8" stroke-linecap="round"/>
      ${[370, 455, 540, 625, 710].map((cx) => `<circle cx="${cx}" cy="604" r="10" fill="#fff"/>`).join('')}
      <path d="M-200 660 h1480" stroke="#6c7584" stroke-width="14"/>
      ${[220, 410, 670, 860]
        .map(
          (hx) =>
            `<g transform="translate(${hx} 660) rotate(${sway.toFixed(1)})"><path d="M0 0 v60" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="76" rx="18" ry="22" fill="none" stroke="#d62828" stroke-width="9"/></g>`
        )
        .join('')}
      <!-- Packed metro riders holding overhead straps -->
      <g opacity="0.58">
        ${standRider(175, '#475569', '', true)}
        ${standRider(290, '#6b21a8', '<path d="M-26 -292 Q0 -318 26 -292 L22 -260 H-22 Z" fill="#8e44ad"/>')}
        ${standRider(405, '#1e3a8a', '', true)}
        ${standRider(675, '#0f766e', '', true)}
        ${standRider(790, '#9a3412', '<rect x="-22" y="-310" width="44" height="10" rx="4" fill="#dc2626"/>')}
        ${standRider(905, '#334155', '', true)}
      </g>
      <!-- Metro floor -->
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#4f5663" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'ahwa_baladi': {
      const flicker = 0.88 + Math.sin(t * 9) * 0.12;
      const patron = (px: number, fill: string) =>
        `<g transform="translate(${px} 1310)">
          <circle cx="0" cy="-120" r="19" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-19 -96 Q0 -106 19 -96 L22 -26 H-22 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <rect x="-34" y="-36" width="68" height="10" rx="4" fill="#7c4a2d" stroke="${INK}" stroke-width="3"/>
        </g>`;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#261c17"/>
      <!-- Warm wooden paneling & tea shelf -->
      <rect x="-1000" y="880" width="${W + 2000}" height="500" fill="#462b1c" stroke="${INK}" stroke-width="7"/>
      <rect x="260" y="385" width="560" height="106" rx="14" fill="#1a120e" stroke="#b88746" stroke-width="7"/>
      <text x="540" y="454" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="42" fill="#ffd166">قهوة الحرافيش</text>
      <!-- String lights across the ahwa -->
      <path d="M-120 560 Q540 620 1200 560" fill="none" stroke="#1a120e" stroke-width="5"/>
      ${[140, 290, 440, 640, 790, 940]
        .map((sx) => `<circle cx="${sx}" cy="${(575 + Math.sin(sx * 0.005) * 18).toFixed(0)}" r="9" fill="#fde047" opacity="${flicker.toFixed(2)}"/>`)
        .join('')}
      ${[210, 540, 870]
        .map(
          (bx) =>
            `<path d="M${bx} 0 V565" stroke="${INK}" stroke-width="5"/><circle cx="${bx}" cy="575" r="19" fill="#ffcf70" opacity="${flicker.toFixed(2)}" stroke="${INK}" stroke-width="4"/>`
        )
        .join('')}
      <!-- Background patrons seated sipping tea -->
      <g opacity="0.62">
        ${patron(140, '#3f2e25')}
        ${patron(235, '#594236')}
        ${patron(845, '#3b332e')}
        ${patron(940, '#634636')}
      </g>
      <!-- Pavement / Tiles -->
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#352b24" stroke="${INK}" stroke-width="8"/>
      <path d="M-200 1500 h1480 M-200 1640 h1480" stroke="#241c17" stroke-width="5"/>`;
    }
    case 'car_interior': {
      const roadSlide = (t * 700) % 400;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#1b2436"/>
      <!-- Windshield view -->
      <polygon points="80,420 1000,420 1080,1040 0,1040" fill="#283652" stroke="${INK}" stroke-width="10"/>
      <!-- Moving road lines -->
      <polygon points="440,680 640,680 860,1040 220,1040" fill="#191c24"/>
      <path d="M540 ${700 + roadSlide * 0.4} v60 M540 ${840 + roadSlide * 0.4} v80" stroke="#ffd166" stroke-width="10" stroke-linecap="round"/>
      <!-- Rearview mirror -->
      <rect x="430" y="470" width="220" height="58" rx="12" fill="#16181f" stroke="${INK}" stroke-width="6"/>
      <!-- Dashboard -->
      <rect x="-1000" y="1040" width="${W + 2000}" height="1200" fill="#232732" stroke="${INK}" stroke-width="9"/>
      <circle cx="330" cy="1190" r="115" fill="none" stroke="#111318" stroke-width="24"/>`;
    }
    case 'supermarket': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#ebe7dc"/>
      <!-- Shelves filled with colorful packages -->
      ${[540, 740, 940]
        .map(
          (sy) =>
            `<rect x="110" y="${sy}" width="860" height="24" rx="4" fill="#8b5e3c" stroke="${INK}" stroke-width="5"/>
            ${[150, 260, 380, 510, 630, 760, 860]
              .map(
                (px, i) =>
                  `<rect x="${px}" y="${sy - 96}" width="74" height="94" rx="8" fill="${['#e63946', '#457b9d', '#2a9d8f', '#e9c46a', '#f4a261'][i % 5]}" stroke="${INK}" stroke-width="5"/>`
              )
              .join('')}`
        )
        .join('')}
      <!-- Discount Banner -->
      <rect x="330" y="390" width="420" height="80" rx="12" fill="#d62828" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="445" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="36" fill="#fff">عروض آخر الشهر %</text>
      <!-- Floor & Cashier Counter -->
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#cfd4dc" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'clinic_hospital': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#e6f0f2"/>
      <!-- Eye Chart & X-ray board -->
      <rect x="160" y="470" width="240" height="320" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
      <text x="280" y="555" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="52" fill="${INK}">E</text>
      <text x="280" y="625" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="34" fill="${INK}">F P</text>
      <text x="280" y="685" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="22" fill="${INK}">T O Z</text>
      <rect x="650" y="490" width="260" height="280" rx="10" fill="#182738" stroke="${INK}" stroke-width="7"/>
      <circle cx="780" cy="630" r="65" fill="none" stroke="#9ad1ff" stroke-width="7" opacity=".8"/>
      <!-- Exam Bed -->
      <rect x="260" y="1140" width="560" height="190" rx="16" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
      <rect x="275" y="1200" width="530" height="130" rx="8" fill="#90e0ef" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#c3d4d9" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'exam_hall': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#e9e2d3"/>
      <rect x="170" y="470" width="740" height="310" rx="10" fill="#234232" stroke="#6c492c" stroke-width="14"/>
      <text x="540" y="610" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="52" fill="#f2efe6" opacity=".9">امتحان نهاية العام</text>
      <text x="540" y="695" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="36" fill="#f7c27a" opacity=".85">الزمن: 3 ساعات (ممنوع البكاء)</text>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#cbbba0" stroke="${INK}" stroke-width="8"/>
      <rect x="260" y="1160" width="560" height="42" rx="8" fill="#b48150" stroke="${INK}" stroke-width="7"/>
      <rect x="300" y="1202" width="38" height="178" fill="#825b36" stroke="${INK}" stroke-width="6"/>
      <rect x="742" y="1202" width="38" height="178" fill="#825b36" stroke="${INK}" stroke-width="6"/>`;
    }
    case 'living_room_tv': {
      const tvGlow = 0.78 + Math.sin(t * 11) * 0.22;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#232838"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#322823" stroke="${INK}" stroke-width="8"/>
      <rect x="250" y="1080" width="580" height="240" rx="28" fill="#6b3232" stroke="${INK}" stroke-width="8"/>
      <rect x="230" y="1160" width="90" height="200" rx="18" fill="#572626" stroke="${INK}" stroke-width="7"/>
      <rect x="760" y="1160" width="90" height="200" rx="18" fill="#572626" stroke="${INK}" stroke-width="7"/>
      <rect x="110" y="990" width="160" height="390" rx="10" fill="#181b24" stroke="${INK}" stroke-width="7"/>
      <rect x="135" y="1020" width="24" height="220" rx="4" fill="#70c2ff" opacity="${tvGlow}" stroke="${INK}" stroke-width="5"/>`;
    }
    case 'cairo_sky': {
      const cloudDrift = (t * 210) % 1480;
      return `
      <defs>
        <linearGradient id="skyHigh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14365d"/><stop offset="0.6" stop-color="#3c8dbc"/><stop offset="1" stop-color="#bce3fa"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyHigh)"/>
      <circle cx="840" cy="520" r="68" fill="#ffd166" opacity="0.9"/>
      <g transform="translate(${-cloudDrift} 0)">
        ${[0, 1, 2]
          .map((i) => {
            const cx = 180 + i * 520;
            const cy = 620 + (i % 2) * 190;
            return `<g transform="translate(${cx} ${cy})" opacity="0.9">
              <ellipse cx="0" cy="0" rx="115" ry="44" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
              <ellipse cx="-48" cy="-16" rx="64" ry="38" fill="#ffffff"/>
              <ellipse cx="48" cy="-12" rx="60" ry="34" fill="#ffffff"/>
            </g>`;
          })
          .join('')}
      </g>
      <!-- Tiny distant city & pyramids horizon far below -->
      <polygon points="120,1640 280,1470 440,1640" fill="#b8915c" stroke="${INK}" stroke-width="6"/>
      <polygon points="370,1640 490,1515 610,1640" fill="#a07b47" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1640" width="${W + 2000}" height="520" fill="#c9a870" stroke="${INK}" stroke-width="7"/>`;
    }
    case 'nile_corniche': {
      const ripple = Math.sin(t * 3.5) * 18;
      const boatX = 1150 - ((t * 95) % 1400);
      return `
      <defs>
        <linearGradient id="skyNile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b264f"/><stop offset="0.55" stop-color="#6c4d75"/><stop offset="1" stop-color="#f4a261"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyNile)"/>
      <!-- Distant city skyline & Nile Tower silhouette -->
      <rect x="490" y="640" width="44" height="390" fill="#2a2438" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="512" cy="645" rx="34" ry="18" fill="#ffd166" opacity="0.7"/>
      <rect x="80" y="840" width="170" height="200" fill="#2a2438"/>
      <rect x="740" y="800" width="210" height="240" fill="#2a2438"/>
      <!-- Nile River & shimmering ripples -->
      <rect x="-1000" y="1020" width="${W + 2000}" height="340" fill="#1d4e89" stroke="${INK}" stroke-width="6"/>
      <path d="M${120 + ripple} 1110 h140 M${540 - ripple} 1180 h180 M${260 + ripple} 1245 h150" stroke="#ffd166" stroke-width="6" stroke-linecap="round" opacity=".55"/>
      <!-- Passing Felucca boat -->
      <g transform="translate(${boatX} 1140)">
        <path d="M-80 0 h160 l-24 28 h-112 Z" fill="#6b442a" stroke="${INK}" stroke-width="5"/>
        <polygon points="0,-130 55,-10 0,-10" fill="#fff8e7" stroke="${INK}" stroke-width="5"/>
      </g>
      <!-- Corniche railing & sidewalk -->
      <rect x="-1000" y="1310" width="${W + 2000}" height="28" fill="#b8b0a4" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#706b65" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'public_park': {
      const sway = Math.sin(t * 2) * 5;
      return `
      <defs>
        <linearGradient id="skyPark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ea8de"/><stop offset="1" stop-color="#caf0f8"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyPark)"/>
      <circle cx="840" cy="490" r="64" fill="#ffd166" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="-100" cy="1340" rx="540" ry="220" fill="#52b788" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="920" cy="1360" rx="580" ry="240" fill="#40916c" stroke="${INK}" stroke-width="6"/>
      <!-- Park trees -->
      <g transform="translate(210 1050) rotate(${sway * 0.4})">
        <rect x="-18" y="0" width="36" height="320" fill="#6b442a" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="-40" r="120" fill="#2d6a4f" stroke="${INK}" stroke-width="7"/>
        <circle cx="-55" cy="15" r="78" fill="#40916c" stroke="${INK}" stroke-width="6"/>
      </g>
      <g transform="translate(860 1070) rotate(${-sway * 0.3})">
        <rect x="-16" y="0" width="32" height="300" fill="#6b442a" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="-35" r="105" fill="#40916c" stroke="${INK}" stroke-width="7"/>
      </g>
      <!-- Park ground & paved path -->
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#74c69d" stroke="${INK}" stroke-width="8"/>
      <polygon points="340,1380 740,1380 960,1920 120,1920" fill="#d9cbb8" stroke="${INK}" stroke-width="6"/>`;
    }
    case 'beach_sea': {
      const waveY = Math.sin(t * 2.8) * 10;
      return `
      <defs>
        <linearGradient id="skySea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0096c7"/><stop offset="1" stop-color="#90e0ef"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skySea)"/>
      <circle cx="230" cy="490" r="68" fill="#ffd166" stroke="${INK}" stroke-width="5"/>
      <!-- Sea water & animated foam -->
      <rect x="-1000" y="1060" width="${W + 2000}" height="320" fill="#0077b6" stroke="${INK}" stroke-width="6"/>
      <path d="M-200 ${1180 + waveY} q160 -28 320 0 t320 0 t320 0 t320 0" fill="none" stroke="#caf0f8" stroke-width="10" stroke-linecap="round"/>
      <!-- Beach umbrella -->
      <path d="M840 1380 L810 980" stroke="#6b442a" stroke-width="10" stroke-linecap="round"/>
      <path d="M640 1000 Q810 830 980 1000 Z" fill="#ef476f" stroke="${INK}" stroke-width="7"/>
      <!-- Golden sand shore -->
      <rect x="-1000" y="1360" width="${W + 2000}" height="920" fill="#f4d58d" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'rooftop_night': {
      return `
      <defs>
        <linearGradient id="skyRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b132b"/><stop offset="1" stop-color="#1c2541"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyRoof)"/>
      ${[140, 290, 460, 620, 790, 910]
        .map((sx, i) => `<circle cx="${sx}" cy="${420 + (i % 3) * 95}" r="${3 + (i % 2) * 2}" fill="#ffffff" opacity="0.8"/>`)
        .join('')}
      <circle cx="820" cy="520" r="52" fill="#f8f9fa" stroke="${INK}" stroke-width="5"/>
      <!-- Neighboring city roofs -->
      <rect x="50" y="960" width="240" height="420" fill="#161b2e" stroke="${INK}" stroke-width="6"/>
      <rect x="760" y="900" width="270" height="480" fill="#161b2e" stroke="${INK}" stroke-width="6"/>
      <rect x="110" y="1020" width="44" height="58" fill="#ffd166" opacity="0.8"/>
      <rect x="830" y="970" width="48" height="62" fill="#ffd166" opacity="0.8"/>
      <!-- Satellite dish silhouette -->
      <path d="M220 1320 L250 1180 M210 1160 Q260 1120 290 1200" fill="none" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <!-- Rooftop ledge & concrete floor -->
      <rect x="-1000" y="1310" width="${W + 2000}" height="70" fill="#3a4152" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#2b303c" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'restaurant_koshary': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#f5e9d3"/>
      <rect x="260" y="385" width="560" height="100" rx="14" fill="#b91c1c" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="452" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="40" fill="#ffd166">كشري السعادة</text>
      <!-- Stainless counter & menu board -->
      <rect x="150" y="540" width="780" height="130" rx="10" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
      <text x="540" y="618" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="28" fill="#fff">كبير 40 ج · سبايسي 50 ج · دقة مجاناً</text>
      <rect x="140" y="1140" width="800" height="240" rx="12" fill="#cbd5e1" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#d6c5ab" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'pharmacy_shop': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#edf6f9"/>
      <rect x="330" y="385" width="420" height="96" rx="14" fill="#065f46" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="448" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="#fff">صيدلية الشفاء +</text>
      <!-- Medicine shelves -->
      ${[560, 740]
        .map(
          (sy) =>
            `<rect x="140" y="${sy}" width="800" height="20" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
            ${[180, 310, 440, 580, 720, 840]
              .map(
                (bx, i) =>
                  `<rect x="${bx}" y="${sy - 72}" width="64" height="70" rx="6" fill="${['#10b981', '#3b82f6', '#ffffff', '#f59e0b'][i % 4]}" stroke="${INK}" stroke-width="4"/>`
              )
              .join('')}`
        )
        .join('')}
      <rect x="180" y="1140" width="720" height="240" rx="12" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#cbd5e1" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'gym_club': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#1e2430"/>
      <rect x="280" y="385" width="520" height="96" rx="14" fill="#f59e0b" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="448" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="${INK}">جيم الوحوش</text>
      <!-- Wall Mirror & Dumbbell Rack -->
      <rect x="140" y="540" width="800" height="460" rx="12" fill="#334155" stroke="${INK}" stroke-width="7"/>
      <path d="M220 600 L340 940 M280 600 L400 940" stroke="#64748b" stroke-width="8" opacity=".4"/>
      <rect x="180" y="1190" width="260" height="190" rx="8" fill="#475569" stroke="${INK}" stroke-width="6"/>
      <circle cx="235" cy="1175" r="24" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
      <circle cx="385" cy="1175" r="24" fill="#0f172a" stroke="${INK}" stroke-width="5"/>
      <rect x="235" y="1168" width="150" height="14" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#0f172a" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'barber_shop': {
      const spin = (t * 80) % 40;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#f1efe9"/>
      <rect x="300" y="385" width="480" height="96" rx="14" fill="#1d3557" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="448" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="#fff">صالون المعلم</text>
      <!-- Mirror & Barber Pole -->
      <rect x="260" y="540" width="560" height="450" rx="18" fill="#cce3f5" stroke="${INK}" stroke-width="8"/>
      <rect x="120" y="560" width="52" height="240" rx="22" fill="#ffffff" stroke="${INK}" stroke-width="6"/>
      <path d="M126 ${600 + spin} l40 -26 M126 ${680 + spin} l40 -26 M126 ${750 + spin} l40 -26" stroke="#e63946" stroke-width="14" stroke-linecap="round"/>
      <!-- Barber Chair -->
      <rect x="420" y="1120" width="240" height="170" rx="18" fill="#991b1b" stroke="${INK}" stroke-width="7"/>
      <rect x="520" y="1290" width="40" height="90" fill="#64748b" stroke="${INK}" stroke-width="6"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#cbd5e1" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'wedding_hall': {
      const sparkle = 0.65 + Math.sin(t * 5) * 0.35;
      const cheer = Math.abs(Math.sin(t * 6.5)) * 14;
      const guest = (gx: number, fill: string, p: number) =>
        `<g transform="translate(${gx} ${(1365 - Math.abs(Math.sin(t * 6.5 + p)) * 10).toFixed(0)})">
          <circle cx="0" cy="-108" r="18" fill="${fill}"/>
          <path d="M-18 -86 Q0 -96 18 -86 L20 0 H-20 Z" fill="${fill}"/>
          <path d="M-16 -82 L-28 ${(-122 - cheer * 0.4).toFixed(0)} M16 -82 L28 ${(-122 - cheer * 0.4).toFixed(0)}" stroke="${fill}" stroke-width="8" stroke-linecap="round"/>
        </g>`;
      return `
      <defs>
        <linearGradient id="wallWed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0764"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#wallWed)"/>
      ${[160, 320, 540, 760, 920].map((lx) => `<path d="M${lx} 0 V450" stroke="#fbbf24" stroke-width="4"/><circle cx="${lx}" cy="460" r="14" fill="#fde047" opacity="${sparkle.toFixed(2)}"/>`).join('')}
      <rect x="280" y="385" width="520" height="96" rx="14" fill="#9f1239" stroke="#fbbf24" stroke-width="7"/>
      <text x="540" y="448" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="#fef08a">ألف مبروك — قاعة الأفراح</text>
      <!-- Cheering wedding guests silhouette crowd -->
      <g opacity="0.52">
        ${[85, 165, 250, 830, 915, 995].map((gx, i) => guest(gx, i % 2 === 0 ? '#581c87' : '#831843', i * 0.9)).join('')}
      </g>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#be123c" stroke="${INK}" stroke-width="8"/>
      <rect x="340" y="1380" width="400" height="560" fill="#e11d48" opacity=".45"/>`;
    }
    case 'football_pitch': {
      const wave = (i: number) => Math.sin(t * 7 + i * 0.7) * 6;
      return `
      <defs>
        <linearGradient id="skyPitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyPitch)"/>
      <circle cx="170" cy="460" r="46" fill="#fef9c3" stroke="${INK}" stroke-width="5"/>
      <circle cx="910" cy="460" r="46" fill="#fef9c3" stroke="${INK}" stroke-width="5"/>
      <!-- Packed stadium stands with cheering crowd waving scarves -->
      <rect x="-1000" y="920" width="${W + 2000}" height="280" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
      ${[965, 1020, 1080, 1140]
        .map((sy, r) =>
          Array.from({ length: 16 }, (_, i) => {
            const fx = 20 + i * 68 + (r % 2) * 28;
            const c = ['#ef4444', '#f8fafc', '#22c55e', '#facc15', '#38bdf8'][(i + r) % 5];
            return `<circle cx="${fx}" cy="${(sy + wave(i + r)).toFixed(0)}" r="15" fill="${c}" opacity="0.62"/><rect x="${fx - 12}" y="${(sy + 14 + wave(i + r)).toFixed(0)}" width="24" height="32" rx="6" fill="${c}" opacity="0.45"/>`;
          }).join('')
        )
        .join('')}
      <rect x="-1000" y="1200" width="${W + 2000}" height="1080" fill="#16a34a" stroke="${INK}" stroke-width="8"/>
      <path d="M-200 1380 h1480 M540 1200 v720" stroke="#ffffff" stroke-width="8" opacity=".75"/>
      <circle cx="540" cy="1480" r="110" fill="none" stroke="#ffffff" stroke-width="8" opacity=".75"/>`;
    }
    case 'airport_terminal': {
      const planeX = 1280 - ((t * 160) % 1600);
      const traveler = (tx: number, fill: string, dir = 1) =>
        `<g transform="translate(${tx} 1355)">
          <circle cx="0" cy="-110" r="17" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-16 -88 H16 L18 -24 H-18 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-7 -24 V0 M7 -24 V0" stroke="${fill}" stroke-width="6" stroke-linecap="round"/>
          <rect x="${dir > 0 ? 18 : -44}" y="-42" width="26" height="40" rx="5" fill="#d97706" stroke="${INK}" stroke-width="3"/>
        </g>`;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#e2e8f0"/>
      <rect x="90" y="470" width="900" height="510" rx="14" fill="#38bdf8" stroke="${INK}" stroke-width="8"/>
      <g transform="translate(${planeX.toFixed(0)} 690) scale(0.45)" opacity="0.8">
        <path d="M-200 0 L200 0 L150 -40 L-160 -40 Z" fill="#ffffff" stroke="${INK}" stroke-width="8"/>
        <polygon points="-160,-40 -210,-105 -120,-40" fill="#d62828"/>
      </g>
      <rect x="290" y="385" width="500" height="84" rx="12" fill="#0f172a" stroke="${INK}" stroke-width="6"/>
      <text x="540" y="440" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="34" fill="#fbbf24">صالة السفر الدولي ✈</text>
      <!-- Waiting travelers with rolling luggage -->
      <g opacity="0.62">
        ${traveler(135, '#334155', 1)}
        ${traveler(250, '#7c3aed', -1)}
        ${traveler(820, '#0f766e', -1)}
        ${traveler(945, '#475569', 1)}
      </g>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#cbd5e1" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'train_station': {
      const pax = (px: number, fill: string) =>
        `<g transform="translate(${px} 1235)">
          <circle cx="0" cy="-102" r="16" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-14 -82 H14 L16 -22 H-16 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <rect x="16" y="-34" width="24" height="32" rx="4" fill="#7c2d12" stroke="${INK}" stroke-width="3"/>
        </g>`;
      return `
      <defs>
        <linearGradient id="skyTrain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyTrain)"/>
      <polygon points="100,480 980,480 1080,620 0,620" fill="#334155" stroke="${INK}" stroke-width="7"/>
      <rect x="310" y="540" width="460" height="88" rx="12" fill="#7f1d1d" stroke="#fbbf24" stroke-width="6"/>
      <text x="540" y="596" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="32" fill="#ffffff">محطة مصر — رصيف 4</text>
      <g opacity="0.68">
        ${pax(120, '#334155')}${pax(225, '#6b21a8')}${pax(815, '#1e3a8a')}${pax(925, '#0f766e')}
      </g>
      <rect x="-1000" y="1220" width="${W + 2000}" height="160" fill="#64748b" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#94a3b8" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'bakery_oven': {
      const fireGlow = 0.75 + Math.sin(t * 14) * 0.25;
      const lineCust = (cx: number, fill: string) =>
        `<g transform="translate(${cx} 1345)">
          <circle cx="0" cy="-102" r="16" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-15 -82 H15 L18 -20 H-18 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-7 -20 V0 M7 -20 V0" stroke="${fill}" stroke-width="6"/>
        </g>`;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#451a03"/>
      <rect x="290" y="385" width="500" height="92" rx="14" fill="#b45309" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="446" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="36" fill="#fef3c7">مخبز البركة البلدي</text>
      <rect x="180" y="650" width="720" height="730" rx="22" fill="#78350f" stroke="${INK}" stroke-width="8"/>
      <path d="M360 1160 V860 Q540 720 720 860 V1160 Z" fill="#f97316" opacity="${fireGlow.toFixed(2)}" stroke="${INK}" stroke-width="8"/>
      <!-- Queue of hungry customers waiting for hot bread -->
      <g opacity="0.68">
        ${lineCust(95, '#3b2e26')}${lineCust(165, '#594236')}${lineCust(915, '#473a32')}${lineCust(985, '#6b21a8')}
      </g>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#92400e" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'classroom_school': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#fef3c7"/>
      <rect x="150" y="460" width="780" height="360" rx="12" fill="#14532d" stroke="#78350f" stroke-width="14"/>
      <text x="540" y="600" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="44" fill="#f8fafc">الدرس الأول: 1 + 1 = ?</text>
      <text x="540" y="690" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="30" fill="#fde047">ممنوع الغش والكلام في الفصل</text>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#d6d3d1" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'cinema_theater': {
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#090d16"/>
      <rect x="140" y="440" width="800" height="430" rx="12" fill="#0ea5e9" opacity=".25" stroke="#38bdf8" stroke-width="6"/>
      <rect x="100" y="1080" width="880" height="220" rx="18" fill="#7f1d1d" stroke="${INK}" stroke-width="8"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#1e1b4b" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'desert_pyramids': {
      return `
      <defs>
        <linearGradient id="skyDesert" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0284c7"/><stop offset="0.65" stop-color="#38bdf8"/><stop offset="1" stop-color="#fef08a"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyDesert)"/>
      <circle cx="830" cy="490" r="74" fill="#fde047" stroke="${INK}" stroke-width="5"/>
      <polygon points="80,1360 360,880 640,1360" fill="#d97706" stroke="${INK}" stroke-width="8"/>
      <polygon points="520,1360 760,960 1000,1360" fill="#f59e0b" stroke="${INK}" stroke-width="8"/>
      <rect x="-1000" y="1360" width="${W + 2000}" height="920" fill="#fbbf24" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'police_station': {
      const flash = Math.sin(t * 10) > 0;
      return `
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="#cbd5e1"/>
      <rect x="260" y="385" width="560" height="96" rx="14" fill="#1e3a8a" stroke="${INK}" stroke-width="7"/>
      <text x="540" y="448" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="36" fill="#ffffff">الشرطة في خدمة الشعب</text>
      <circle cx="210" cy="435" r="24" fill="${flash ? '#ef4444' : '#3b82f6'}" stroke="${INK}" stroke-width="5"/>
      <rect x="180" y="1140" width="720" height="240" rx="10" fill="#64748b" stroke="${INK}" stroke-width="7"/>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#94a3b8" stroke="${INK}" stroke-width="8"/>`;
    }
    case 'ramadan_street': {
      const sway = Math.sin(t * 3) * 8;
      const stroll = (rx: number, fill: string, lantern = false) =>
        `<g transform="translate(${rx} 1355)">
          <circle cx="0" cy="-102" r="16" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          <path d="M-15 -82 H15 L18 -18 H-18 Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
          ${lantern ? `<circle cx="26" cy="-54" r="10" fill="#fde047" opacity="0.9"/>` : ''}
        </g>`;
      return `
      <defs>
        <linearGradient id="skyRamadan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#312e81"/></linearGradient>
      </defs>
      <rect x="-1000" y="-400" width="${W + 2000}" height="${H + 800}" fill="url(#skyRamadan)"/>
      <circle cx="840" cy="490" r="54" fill="#fde047" stroke="${INK}" stroke-width="4"/>
      <circle cx="868" cy="476" r="46" fill="#1e1b4b"/>
      <path d="M-200 580 Q540 650 1280 580" fill="none" stroke="${INK}" stroke-width="6"/>
      ${[160, 350, 540, 730, 920]
        .map(
          (fx, i) =>
            `<polygon points="${fx - 34},610 ${fx + 34},610 ${(fx + sway).toFixed(0)},685" fill="${['#ef4444', '#fbbf24', '#22c55e', '#38bdf8', '#f43f5e'][i % 5]}" stroke="${INK}" stroke-width="4"/>`
        )
        .join('')}
      <!-- Festive Ramadan street crowd -->
      <g opacity="0.72">
        ${stroll(115, '#334155', true)}${stroll(225, '#6b21a8')}${stroll(390, '#0f766e', true)}${stroll(705, '#9a3412')}${stroll(835, '#1e3a8a', true)}${stroll(945, '#475569')}
      </g>
      <rect x="-1000" y="1380" width="${W + 2000}" height="900" fill="#1e293b" stroke="${INK}" stroke-width="8"/>`;
    }
    default:
      return drawExtraSet(set as ExtraSetType, progress, t, { W, H, INK });
  }
}

export function drawBlanket(yBase: number): string {
  return `<path d="M295 ${yBase - 30} Q520 ${yBase - 65} 785 ${yBase - 25} L795 ${yBase + 165} L295 ${yBase + 165} Z" fill="#26375e" stroke="${INK}" stroke-width="8"/>
  <path d="M360 ${yBase + 10} q90 -24 220 0 M410 ${yBase + 75} q120 -18 270 6" fill="none" stroke="#182442" stroke-width="6" stroke-linecap="round"/>`;
}

export function drawDeskCover(yBase: number): string {
  return `<rect x="240" y="${yBase - 20}" width="600" height="44" rx="8" fill="#a8764b" stroke="${INK}" stroke-width="7"/>`;
}

export function drawProp(
  prop: PropType,
  x: number,
  y: number,
  opts: { progress?: number; t?: number; text?: string } = {}
): string {
  const { progress = 0, t = 0, text = '' } = opts;
  switch (prop) {
    case 'none':
      return '';
    case 'phone': {
      return `<g transform="translate(${x} ${y}) rotate(-16)">
        <rect x="-26" y="-46" width="52" height="92" rx="10" fill="#181b22" stroke="${INK}" stroke-width="6"/>
        <rect x="-20" y="-38" width="40" height="72" rx="5" fill="#7ec8ff"/>
        <path d="M-12 -18 h24 M-12 -4 h18 M-12 12 h24" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      </g>`;
    }
    case 'four_phones': {
      const ringOffset = Math.sin(t * 28) * 4;
      return [0, 1, 2, 3]
        .map((i) => {
          const px = x - 110 + i * 74;
          const py = y - 14 + (i % 2 === 0 ? ringOffset : -ringOffset);
          return `<g transform="translate(${px} ${py}) rotate(${(i - 1.5) * 6})">
            <rect x="-24" y="-44" width="48" height="88" rx="9" fill="#11141a" stroke="${INK}" stroke-width="5"/>
            <rect x="-18" y="-36" width="36" height="68" rx="4" fill="#e63946"/>
            <text x="0" y="6" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="16" fill="#fff">6:0${i + 1}</text>
          </g>`;
        })
        .join('');
    }
    case 'candle': {
      const melt = clamp(progress, 0, 0.85);
      const candleH = Math.max(36, 130 * (1 - melt));
      const topY = y - candleH;
      const flicker = Math.sin(t * 14) * 3;
      const flameOpacity = progress > 0.92 ? 0.2 : 1;
      return `<g>
        <ellipse cx="${x}" cy="${y + 8}" rx="42" ry="12" fill="#b3883e" stroke="${INK}" stroke-width="5"/>
        <rect x="${x - 18}" y="${topY}" width="36" height="${candleH}" rx="6" fill="#f3e5c3" stroke="${INK}" stroke-width="5"/>
        <path d="M${x + 18} ${y - 45} h26" stroke="#8c96a6" stroke-width="6" stroke-linecap="round"/>
        <circle cx="${x + 44}" cy="${y - 45}" r="6" fill="#8c96a6" stroke="${INK}" stroke-width="3"/>
        <path d="M${x} ${topY - 4} Q${x - 14 + flicker} ${topY - 26} ${x + flicker} ${topY - 44} Q${x + 14 + flicker} ${topY - 26} ${x} ${topY - 4}Z" fill="#ffb35c" stroke="#e05a1f" stroke-width="3" opacity="${flameOpacity}"/>
      </g>`;
    }
    case 'alarm_clock': {
      const labelTxt = text || '06:00';
      const jiggle = Math.sin(t * 32) * 3;
      const isArabicClock = /[\u0600-\u06FF]/.test(labelTxt);
      return `<g transform="translate(${x + jiggle} ${y})">
        <rect x="-56" y="-34" width="112" height="68" rx="12" fill="#171a21" stroke="${INK}" stroke-width="6"/>
        <rect x="-46" y="-24" width="92" height="48" rx="6" fill="#0d1117"/>
        <text x="0" y="9" text-anchor="middle" ${isArabicClock ? 'direction="rtl" font-family="Alexandria" font-weight="900" font-size="22"' : 'font-family="JetBrains Mono, monospace" font-weight="700" font-size="26"'} fill="#ff4d4d">${escapeXmlText(labelTxt)}</text>
      </g>`;
    }
    case 'coffee_cup': {
      const steam = Math.sin(t * 4) * 6;
      return `<g transform="translate(${x} ${y})">
        <path d="M-24 -22 h48 l-6 44 h-36 z" fill="#f5efe6" stroke="${INK}" stroke-width="5"/>
        <path d="M22 -14 q16 0 16 14 t-16 14" fill="none" stroke="${INK}" stroke-width="5"/>
        <path d="M-8 -32 q${steam} -16 -2 -30 M10 -32 q${-steam} -16 2 -30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
      </g>`;
    }
    case 'exam_paper': {
      return `<g transform="translate(${x} ${y}) rotate(-4)">
        <rect x="-72" y="-50" width="144" height="100" rx="4" fill="#fcfaf2" stroke="${INK}" stroke-width="5"/>
        <path d="M-50 -24 h100 M-50 -4 h80 M-50 16 h90" stroke="#7d8491" stroke-width="4" stroke-linecap="round"/>
        <text x="24" y="28" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="28" fill="#d62828">${escapeXmlText(text || '0/20')}</text>
      </g>`;
    }
    case 'wallet': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-48" y="-30" width="96" height="60" rx="8" fill="#5c3822" stroke="${INK}" stroke-width="5"/>
        <path d="M-48 0 h96" stroke="${INK}" stroke-width="4"/>
        <text x="0" y="-6" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="20" fill="#ffd166">${escapeXmlText(text || '0 ج')}</text>
      </g>`;
    }
    case 'laptop': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-76" y="-88" width="152" height="96" rx="8" fill="#232833" stroke="${INK}" stroke-width="6"/>
        <rect x="-66" y="-78" width="132" height="76" rx="4" fill="#5fb4ff"/>
        <polygon points="-86,10 86,10 104,28 -104,28" fill="#8b95a5" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'paper_note': {
      return `<g transform="translate(${x} ${y}) rotate(6)">
        <rect x="-56" y="-44" width="112" height="88" rx="4" fill="#fff4b8" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="8" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="24" fill="${INK}">${escapeXmlText(text || 'مهم!')}</text>
      </g>`;
    }
    case 'money': {
      return `<g transform="translate(${x} ${y}) rotate(-10)">
        <rect x="-44" y="-22" width="88" height="44" rx="5" fill="#70b77e" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="0" r="11" fill="#e9f5db" stroke="${INK}" stroke-width="3"/>
        <text x="0" y="6" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="14" fill="${INK}">${escapeXmlText(text || '50 ج')}</text>
      </g>`;
    }
    case 'ticket': {
      return `<g transform="translate(${x} ${y}) rotate(12)">
        <rect x="-32" y="-18" width="64" height="36" rx="4" fill="#f7b801" stroke="${INK}" stroke-width="4"/>
        <path d="M-18 -4 h36 M-18 6 h22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    }
    case 'tea_glass': {
      const steam = Math.sin(t * 5) * 4;
      return `<g transform="translate(${x} ${y})">
        <path d="M-16 -24 h32 l-4 46 h-24 Z" fill="#c9722a" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="24" rx="22" ry="6" fill="#adb5bd" stroke="${INK}" stroke-width="4"/>
        <path d="M-4 -32 q${steam} -14 0 -24" fill="none" stroke="#fff" stroke-width="3.5" opacity=".6"/>
      </g>`;
    }
    case 'bag': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-18 -34 q18 -24 36 0" fill="none" stroke="${INK}" stroke-width="5"/>
        <rect x="-36" y="-32" width="72" height="72" rx="10" fill="#e07a5f" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'steering_wheel': {
      const spin = Math.sin(t * 3.5) * 18;
      return `<g transform="translate(${x} ${y}) rotate(${spin})">
        <circle r="48" fill="none" stroke="#1d2026" stroke-width="14"/>
        <path d="M-42 0 h84 M0 0 v42" stroke="#1d2026" stroke-width="10"/>
        <circle r="13" fill="#495057" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'mic': {
      return `<g transform="translate(${x} ${y}) rotate(-20)">
        <rect x="-8" y="-10" width="16" height="52" rx="5" fill="#2d3139" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-22" r="18" fill="#adb5bd" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'keys': {
      return `<g transform="translate(${x} ${y}) rotate(20)">
        <circle cx="0" cy="-16" r="14" fill="none" stroke="#ffd166" stroke-width="5"/>
        <path d="M0 -2 v40 l10 0 M0 24 l8 0" stroke="#adb5bd" stroke-width="6" stroke-linecap="round"/>
      </g>`;
    }
    case 'plate_food': {
      return `<g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="6" rx="54" ry="18" fill="#f8f9fa" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="0" cy="0" rx="34" ry="12" fill="#e09f3e" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'box': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-46" y="-38" width="92" height="76" rx="6" fill="#c69c6d" stroke="${INK}" stroke-width="5"/>
        <path d="M-46 -10 h92 M0 -38 v76" stroke="#8d653c" stroke-width="5"/>
      </g>`;
    }
    case 'balloon': {
      const floatY = Math.sin(t * 3.5) * 6;
      return `<g transform="translate(${x} ${y + floatY})">
        <path d="M0 0 Q-6 28 4 54" fill="none" stroke="${INK}" stroke-width="3.5"/>
        <ellipse cx="0" cy="-36" rx="28" ry="34" fill="#ef476f" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="-9" cy="-48" rx="6" ry="10" fill="#fff" opacity=".4"/>
      </g>`;
    }
    case 'umbrella': {
      return `<g transform="translate(${x} ${y}) rotate(-12)">
        <path d="M0 -68 v102 q0 14 -14 14" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <path d="M-64 -42 Q0 -96 64 -42 Z" fill="#118ab2" stroke="${INK}" stroke-width="6"/>
      </g>`;
    }
    case 'briefcase': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-16 -26 v-12 h32 v12" fill="none" stroke="${INK}" stroke-width="5"/>
        <rect x="-42" y="-26" width="84" height="56" rx="8" fill="#5c3d2e" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-4" width="16" height="10" rx="2" fill="#ffd166" stroke="${INK}" stroke-width="3"/>
      </g>`;
    }
    case 'broom': {
      return `<g transform="translate(${x} ${y}) rotate(18)">
        <path d="M0 -72 v94" stroke="#8d653c" stroke-width="7" stroke-linecap="round"/>
        <path d="M-24 22 h48 l10 38 h-68 Z" fill="#e9c46a" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'trophy': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-26 -42 h52 l-10 38 h-32 Z" fill="#ffd166" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-4" width="16" height="22" fill="#f4a261" stroke="${INK}" stroke-width="4"/>
        <rect x="-24" y="18" width="48" height="14" rx="4" fill="#5c3d2e" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'camera': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-34" y="-22" width="68" height="44" rx="8" fill="#2b2d42" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="0" r="14" fill="#90e0ef" stroke="${INK}" stroke-width="4"/>
        <circle cx="20" cy="-12" r="4" fill="#ffd166"/>
      </g>`;
    }
    case 'syringe': {
      return `<g transform="translate(${x} ${y}) rotate(-32)">
        <rect x="-12" y="-34" width="24" height="62" rx="4" fill="#e0fbfc" stroke="${INK}" stroke-width="5"/>
        <rect x="-8" y="-10" width="16" height="34" fill="#48cae4"/>
        <path d="M0 -34 v-24 M-8 -58 h16 M0 28 v26" stroke="#98c1d9" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    }
    case 'thermometer': {
      return `<g transform="translate(${x} ${y}) rotate(18)">
        <rect x="-10" y="-44" width="20" height="72" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="34" r="16" fill="#e63946" stroke="${INK}" stroke-width="5"/>
        <rect x="-4" y="-24" width="8" height="54" fill="#e63946"/>
      </g>`;
    }
    case 'medicine_box': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-42" y="-30" width="84" height="60" rx="8" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M0 -16 v32 M-16 0 h32" stroke="#e63946" stroke-width="10" stroke-linecap="round"/>
      </g>`;
    }
    case 'shopping_bag': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-16 -28 q16 -22 32 0" fill="none" stroke="${INK}" stroke-width="5"/>
        <polygon points="-38,-28 38,-28 46,44 -46,44" fill="#f4a261" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="16" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="18" fill="#fff">خصم</text>
      </g>`;
    }
    case 'wings': {
      const flap = Math.sin(t * 14) * 14;
      return `<g transform="translate(${x} ${y})">
        <path d="M-12 0 Q-75 ${-45 + flap} -96 -6 Q-62 28 -12 16 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M12 0 Q75 ${-45 - flap} 96 -6 Q62 28 12 16 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'helmet': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-30 8 Q-32 -30 0 -32 Q32 -30 30 8 Z" fill="#ef476f" stroke="${INK}" stroke-width="5"/>
        <rect x="-20" y="-12" width="42" height="14" rx="4" fill="#38bdf8" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'stethoscope': {
      return `<g transform="translate(${x} ${y})">
        <path d="M-24 -28 Q-24 14 0 14 Q24 14 24 -28" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
        <path d="M0 14 v24" stroke="#334155" stroke-width="5"/>
        <circle cx="0" cy="42" r="12" fill="#cbd5e1" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'book': {
      return `<g transform="translate(${x} ${y}) rotate(-8)">
        <rect x="-34" y="-26" width="68" height="52" rx="6" fill="#2563eb" stroke="${INK}" stroke-width="5"/>
        <rect x="-26" y="-20" width="52" height="40" rx="3" fill="#fffdf7" stroke="${INK}" stroke-width="3"/>
        <path d="M0 -20 v40" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'newspaper': {
      return `<g transform="translate(${x} ${y}) rotate(6)">
        <rect x="-46" y="-32" width="92" height="64" rx="5" fill="#e2e8f0" stroke="${INK}" stroke-width="5"/>
        <rect x="-36" y="-22" width="34" height="22" fill="#64748b"/>
        <path d="M6 -18 h30 M6 -6 h26 M-36 12 h72 M-36 22 h56" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    }
    case 'wrench': {
      return `<g transform="translate(${x} ${y}) rotate(24)">
        <path d="M-6 -26 v56" stroke="#94a3b8" stroke-width="11" stroke-linecap="round"/>
        <circle cx="-6" cy="-30" r="16" fill="#94a3b8" stroke="${INK}" stroke-width="5"/>
        <rect x="-12" y="-44" width="12" height="16" fill="#f8fafc"/>
      </g>`;
    }
    case 'megaphone': {
      return `<g transform="translate(${x} ${y})">
        <polygon points="-24,-10 34,-32 34,28 -24,10" fill="#f59e0b" stroke="${INK}" stroke-width="5"/>
        <rect x="-22" y="10" width="14" height="24" rx="3" fill="#334155" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'ice_cream': {
      return `<g transform="translate(${x} ${y})">
        <polygon points="-16,-4 16,-4 0,40" fill="#d9a45b" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-14" r="18" fill="#fb7185" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'fan_hand': {
      const wave = Math.sin(t * 14) * 18;
      return `<g transform="translate(${x} ${y}) rotate(${wave})">
        <path d="M0 18 v-18" stroke="#6b442a" stroke-width="6" stroke-linecap="round"/>
        <path d="M-34 0 Q0 -44 34 0 Z" fill="#ffd166" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'dumbbell': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-28" y="-5" width="56" height="10" fill="#94a3b8" stroke="${INK}" stroke-width="4"/>
        <rect x="-38" y="-18" width="14" height="36" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <rect x="24" y="-18" width="14" height="36" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'scissors': {
      const snip = Math.sin(t * 16) * 12;
      return `<g transform="translate(${x} ${y})">
        <path d="M-6 0 L28 ${-16 - snip * 0.4} M-6 0 L28 ${16 + snip * 0.4}" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round"/>
        <circle cx="-18" cy="-12" r="10" fill="none" stroke="#ef4444" stroke-width="5"/>
        <circle cx="-18" cy="12" r="10" fill="none" stroke="#ef4444" stroke-width="5"/>
      </g>`;
    }
    case 'football': {
      const spin = (t * 200) % 360;
      return `<g transform="translate(${x} ${y}) rotate(${spin})">
        <circle r="24" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <polygon points="0,-10 9,-3 6,8 -6,8 -9,-3" fill="${INK}"/>
      </g>`;
    }
    case 'oud_guitar': {
      return `<g transform="translate(${x} ${y}) rotate(-28)">
        <ellipse cx="-14" cy="12" rx="28" ry="22" fill="#b45309" stroke="${INK}" stroke-width="5"/>
        <circle cx="-14" cy="12" r="7" fill="#451a03"/>
        <rect x="6" y="-4" width="42" height="10" rx="4" fill="#78350f" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'frying_pan': {
      return `<g transform="translate(${x} ${y})">
        <rect x="16" y="-4" width="38" height="9" rx="4" fill="#475569" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="-10" cy="0" rx="30" ry="18" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="-12" cy="-2" r="8" fill="#fbbf24"/>
      </g>`;
    }
    case 'rolling_pin': {
      return `<g transform="translate(${x} ${y}) rotate(-18)">
        <rect x="-42" y="-5" width="84" height="10" rx="4" fill="#78350f" stroke="${INK}" stroke-width="4"/>
        <rect x="-26" y="-11" width="52" height="22" rx="6" fill="#d97706" stroke="${INK}" stroke-width="5"/>
      </g>`;
    }
    case 'pizza_box': {
      return `<g transform="translate(${x} ${y})">
        <polygon points="-44,8 0,-12 44,8 0,28" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
        <polygon points="-38,8 0,-6 38,8 0,20" fill="#ef4444" opacity=".85"/>
      </g>`;
    }
    case 'gift_box': {
      return `<g transform="translate(${x} ${y})">
        <rect x="-28" y="-22" width="56" height="48" rx="6" fill="#f43f5e" stroke="${INK}" stroke-width="5"/>
        <path d="M0 -22 v48 M-28 2 h56" stroke="#fde047" stroke-width="9"/>
        <circle cx="-8" cy="-28" r="8" fill="#fde047" stroke="${INK}" stroke-width="3"/>
        <circle cx="8" cy="-28" r="8" fill="#fde047" stroke="${INK}" stroke-width="3"/>
      </g>`;
    }
    case 'flower_bouquet': {
      return `<g transform="translate(${x} ${y})">
        <polygon points="-18,-8 18,-8 0,34" fill="#fde68a" stroke="${INK}" stroke-width="4"/>
        <circle cx="-12" cy="-16" r="11" fill="#f43f5e" stroke="${INK}" stroke-width="4"/>
        <circle cx="12" cy="-16" r="11" fill="#ec4899" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-26" r="12" fill="#fb7185" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'flashlight': {
      return `<g transform="translate(${x} ${y}) rotate(-12)">
        <polygon points="20,-10 95,-36 95,36 20,10" fill="#fef08a" opacity="0.5"/>
        <rect x="-28" y="-10" width="44" height="20" rx="5" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <polygon points="16,-14 26,-18 26,18 16,14" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'magic_wand': {
      const spark = 0.7 + Math.sin(t * 10) * 0.3;
      return `<g transform="translate(${x} ${y}) rotate(-24)">
        <rect x="-4" y="-34" width="8" height="72" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="4"/>
        <circle cx="0" cy="-38" r="12" fill="#fde047" opacity="${spark}" stroke="${INK}" stroke-width="4"/>
      </g>`;
    }
    case 'passport': {
      return `<g transform="translate(${x} ${y}) rotate(-10)">
        <rect x="-22" y="-30" width="44" height="60" rx="5" fill="#14532d" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-4" r="10" fill="#fbbf24"/>
      </g>`;
    }
    case 'remote_control': {
      return `<g transform="translate(${x} ${y}) rotate(-14)">
        <rect x="-12" y="-32" width="24" height="64" rx="6" fill="#1e293b" stroke="${INK}" stroke-width="5"/>
        <circle cx="0" cy="-18" r="4" fill="#ef4444"/>
        <circle cx="-5" cy="-4" r="3" fill="#94a3b8"/>
        <circle cx="5" cy="-4" r="3" fill="#94a3b8"/>
      </g>`;
    }
    case 'magnifying_glass': {
      return `<g transform="translate(${x} ${y}) rotate(-18)">
        <path d="M0 14 v28" stroke="#78350f" stroke-width="9" stroke-linecap="round"/>
        <circle cx="0" cy="-8" r="22" fill="#bae6fd" fill-opacity="0.65" stroke="${INK}" stroke-width="6"/>
      </g>`;
    }
    default:
      return drawExtraProp(prop as ExtraPropType, x, y, opts, INK);
  }
}

export function renderShotSvg(
  shot: ShotConfig,
  t: number,
  options: { fastExport?: boolean; fastPreview?: boolean; aspectRatio?: AspectRatio } = {}
): {
  svgInner: string;
  label: string;
} {
  const { viewW, viewH } = getCanvasSize(options.aspectRatio);
  const dur = Math.max(0.05, shot.end - shot.start);
  const lt = clamp(t - shot.start, 0, dur);
  const k = span(lt, 0, dur, lin);

  // Camera pan/zoom/tilt + optional impact shake
  const baseCam = camLerp(shot.camStart, shot.camEnd, k);
  const sh = shot.shakeAt !== undefined ? shake(lt, shot.shakeAt, 20, 0.35) : { sx: 0, sy: 0 };
  const zoomMul = options.aspectRatio === '16:9' ? 0.94 : 1;
  const c = { ...baseCam, z: (baseCam.z ?? 1) * zoomMul, sx: sh.sx, sy: sh.sy };

  const progress = shot.timeProgress ?? k;
  let world = `<rect x="-1400" y="-1200" width="3900" height="3600" fill="#151722"/>` + drawSet(shot.set, progress, t);
  let lightTarget: [number, number] = [shot.light.x, shot.light.y];

  const bgElements = (shot.customElements || []).filter((el) => el.layer === 'bg');
  const fgElements = (shot.customElements || []).filter((el) => el.layer === 'fg');

  for (const el of bgElements) {
    world += drawSceneElement(el, k, t);
  }

  const renderActor = (actor: CharacterActorConfig) => {
    const sp = actor.poseSpeed ?? 1;
    const poseFn = P[actor.pose] ?? P.stand;
    const poseEndFn = actor.poseEnd ? (P[actor.poseEnd] ?? poseFn) : poseFn;
    const pStart = poseFn(lt * sp);
    const pEnd = actor.poseEnd ? poseEndFn(lt * sp) : pStart;
    const blended = actor.poseEnd ? mixPose(pStart, pEnd, ease(k)) : pStart;

    // Actor locomotion interpolation across shot
    const ax = actor.xEnd !== undefined ? lerp(actor.x, actor.xEnd, ease(k)) : actor.x;
    const ay = actor.yEnd !== undefined ? lerp(actor.y, actor.yEnd, ease(k)) : actor.y;
    const as = actor.sEnd !== undefined ? lerp(actor.s ?? 1.15, actor.sEnd, ease(k)) : (actor.s ?? 1.15);
    const aLean =
      actor.leanEnd !== undefined
        ? lerp(actor.lean ?? blended.lean ?? 0, actor.leanEnd, ease(k))
        : (actor.lean ?? blended.lean);
    const aHead =
      actor.headEnd !== undefined
        ? lerp(actor.head ?? blended.head ?? 0, actor.headEnd, ease(k))
        : (actor.head ?? blended.head ?? 0);

    // Subtle idle breathing + periodic blink every ~2.5s
    const breath = wob(t, 0.45, 2.2);
    const blinkCycle = t % 2.6;
    const isBlink = blinkCycle > 2.48 && actor.eyes === 'open';
    const eyes: StickEyeType = isBlink ? 'closed' : actor.eyes;

    // Dynamic lip-sync mouth chatter when talking
    let mouth: StickMouthType = actor.mouth;
    if ((actor.mouthTalk || shot.voiceLine) && (mouth === 'open' || mouth === 'smile' || mouth === 'flat')) {
      const pulse = Math.sin(t * 22);
      if (pulse > 0.35) mouth = 'open';
      else if (pulse < -0.55) mouth = 'O';
    }

    const { svg: charSvg, last } = stick({
      ...blended,
      x: ax,
      y: ay,
      s: as,
      dir: actor.dir ?? 1,
      lean: aLean,
      head: aHead + breath * 0.6,
      face: { eyes, mouth },
      acc: actor.acc,
      hidden: { legs: actor.hiddenLegs, arms: actor.hiddenArms },
      t,
    });

    if (actor.prop === 'wings') {
      const wingScale = Number((as / 1.15).toFixed(2));
      world += `<g transform="translate(${last.neck[0].toFixed(1)} ${last.neck[1].toFixed(1)}) scale(${wingScale})">${drawProp('wings', 0, 0, {
        progress,
        t,
        text: actor.propText,
      })}</g>`;
    }

    world += charSvg;

    if (actor.prop && actor.prop !== 'none' && actor.prop !== 'wings') {
      const pos =
        actor.propHand === 'handL'
          ? last.handL
          : actor.propHand === 'handR'
            ? last.handR
            : ([actor.propX ?? ax + 120, actor.propY ?? ay - 60] as [number, number]);
      world += drawProp(actor.prop, pos[0], pos[1], {
        progress,
        t,
        text: actor.propText,
      });
      if (shot.light.followProp) {
        lightTarget = pos;
      }
    }
  };

  const bedActors = shot.actors.filter((a) => a.hiddenLegs);
  const fgActors = shot.actors.filter((a) => !a.hiddenLegs);

  for (const actor of bedActors) {
    renderActor(actor);
  }

  if (shot.blanketCover) {
    const baseY = bedActors[0]?.y ?? shot.actors[0]?.y ?? 1140;
    world += drawBlanket(baseY);
  }

  for (const actor of fgActors) {
    renderActor(actor);
  }

  if (shot.deskCover) {
    world += drawDeskCover(1180);
  }

  for (const el of fgElements) {
    world += drawSceneElement(el, k, t);
  }

  // Effect marks
  if (shot.effect && shot.effect.type !== 'none') {
    const leadX =
      shot.actors[0]?.xEnd !== undefined
        ? lerp(shot.actors[0].x, shot.actors[0].xEnd, ease(k))
        : (shot.actors[0]?.x ?? 540);
    const leadY =
      shot.actors[0]?.yEnd !== undefined
        ? lerp(shot.actors[0].y, shot.actors[0].yEnd, ease(k))
        : (shot.actors[0]?.y ?? 1150);
    const ex = shot.effect.x ?? leadX;
    const ey = shot.effect.y ?? leadY - 310;
    if (shot.effect.type === 'pop') {
      world += popMark(ex, ey, clamp(lt / 0.35), shot.effect.text || '!');
    } else if (shot.effect.type === 'zzz') {
      world += zzz(ex, ey, t);
    } else if (shot.effect.type === 'shakeLines') {
      world += shakeLines(ex, ey + 60, 1);
    } else if (shot.effect.type === 'speedLines') {
      world += speedLines(ex, ey + 110, shot.actors[0]?.dir ?? 1, 1);
    } else if (shot.effect.type === 'thought') {
      const innerTxt = shot.effect.text
        ? `<text x="40" y="14" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="38" fill="${INK}">${escapeXmlText(shot.effect.text)}</text>`
        : '';
      world += thought(ex + 90, ey - 40, clamp(lt / 0.4), innerTxt);
    }
  }

  const fastExport = Boolean(options.fastExport || options.fastPreview);
  const lightSvg = light(
    lightTarget[0],
    lightTarget[1],
    shot.light.r,
    shot.light.color,
    shot.light.dark,
    shot.light.glow,
    `L_${shot.index}`,
    fastExport
  );

  const seed = Math.floor(t * 30) % 97;
  const svgInner =
    defs(seed, fastExport) +
    cam(c, world + (fastExport ? '' : paintTex()) + lightSvg, viewW, viewH) +
    finish(0.07, fastExport, viewW, viewH);

  return {
    svgInner,
    label: shot.label,
  };
}

export function renderProjectFrame(
  project: ReelProject,
  t: number,
  options: { fastExport?: boolean; fastPreview?: boolean; aspectRatio?: AspectRatio } = {}
): {
  svgInner: string;
  label: string;
  activeShot: ShotConfig;
} {
  const aspectRatio = options.aspectRatio ?? project.aspectRatio ?? '9:16';
  const { viewW, viewH } = getCanvasSize(aspectRatio);
  const fastExport = Boolean(options.fastExport || options.fastPreview);
  const shots = project.shots;
  if (!shots || shots.length === 0) {
    return {
      svgInner: defs(1, fastExport) + finish(0.07, fastExport, viewW, viewH),
      label: '',
      activeShot: {
        id: 'empty',
        index: 1,
        start: 0,
        end: 1,
        label: '',
        framing: 'wide',
        actionSummary: '',
        soundSummary: '',
        set: 'bedroom_night',
        camStart: { x: 540, y: 960, z: 1.3 },
        camEnd: { x: 540, y: 960, z: 1.3 },
        actors: [],
        light: { x: 540, y: 960, r: 800, color: '#ffb35c', dark: 0.7, glow: 0.5 },
      },
    };
  }
  const activeShot =
    shots.find((s) => t >= s.start && t < s.end) || shots[shots.length - 1];
  const { svgInner, label } = renderShotSvg(activeShot, t, { ...options, aspectRatio });
  return { svgInner, label, activeShot };
}
