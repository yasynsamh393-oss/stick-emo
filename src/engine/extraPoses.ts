import type { StickPose } from './stickEngine';

export type ExtraPoseName =
  | 'sneak'
  | 'march'
  | 'skip'
  | 'limp'
  | 'crawl'
  | 'moonwalk'
  | 'sprint'
  | 'tiptoe'
  | 'trip'
  | 'slide'
  | 'thumbsUp'
  | 'salute'
  | 'handshake'
  | 'hug'
  | 'highFive'
  | 'whisper'
  | 'shush'
  | 'crossArms'
  | 'handsOnHips'
  | 'beckon'
  | 'plead'
  | 'bow'
  | 'cheer'
  | 'reject'
  | 'laughHard'
  | 'crySob'
  | 'faint'
  | 'dizzySway'
  | 'cower'
  | 'yawn'
  | 'sneeze'
  | 'shiver'
  | 'angryStomp'
  | 'victoryDance'
  | 'dab'
  | 'dramaticKneel'
  | 'mindBlown'
  | 'cookStir'
  | 'sweep'
  | 'carryHeavy'
  | 'readBook'
  | 'selfie'
  | 'drinkCup'
  | 'writeNotes'
  | 'checkWatch'
  | 'punch'
  | 'blockGuard'
  | 'liftWeights'
  | 'swim'
  | 'yogaTree';

const wob = (t: number, f = 1, a = 1, ph = 0) =>
  Math.sin((t * f + ph) * Math.PI * 2) * a;

export const EXTRA_P: Record<ExtraPoseName, (t?: number, sp?: number) => StickPose> = {
  // 1-10: Locomotion & Movement
  sneak: (t = 0, sp = 1.4) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: 26,
      head: -10 + wob(t, 1.4, 3),
      aL: [50 + 14 * k, 68],
      aR: [36 - 14 * k, 78],
      lL: [34 + 26 * k, -66 - Math.max(0, -28 * k)],
      lR: [34 - 26 * k, -66 - Math.max(0, 28 * k)],
      dy: 32 + Math.abs(k) * 8,
    };
  },
  march: (t = 0, sp = 2.0) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: -2,
      head: -2,
      aL: [-48 * k + 18, 76],
      aR: [48 * k + 18, 76],
      lL: [Math.max(-18, 62 * k), -Math.max(0, 74 * k)],
      lR: [Math.max(-18, -62 * k), -Math.max(0, -74 * k)],
      dy: -Math.abs(Math.cos(t * sp * Math.PI * 2)) * 12,
    };
  },
  skip: (t = 0, sp = 2.2) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    const arc = Math.abs(Math.sin(t * sp * Math.PI));
    return {
      lean: 4,
      head: -6,
      aL: [110 * k + 24, 24],
      aR: [-110 * k + 24, -24],
      lL: [46 * k, -Math.max(10, 62 * k)],
      lR: [-46 * k, -Math.max(10, -62 * k)],
      dy: -arc * 44,
    };
  },
  limp: (t = 0, sp = 1.3) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: 12 + k * 7,
      head: 12,
      aL: [16 + 12 * k, 22],
      aR: [32, 82],
      lL: [26 * Math.max(0, k), -Math.max(0, 42 * k)],
      lR: [-14 - 16 * Math.max(0, -k), -18],
      dy: Math.max(0, -k) * 18,
    };
  },
  crawl: (t = 0, sp = 1.6) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      rot: 68,
      lean: -14,
      head: -26,
      aL: [84 + 28 * k, -18],
      aR: [84 - 28 * k, -18],
      lL: [86 - 24 * k, -84],
      lR: [86 + 24 * k, -84],
      dy: 112 + Math.abs(k) * 6,
    };
  },
  moonwalk: (t = 0, sp = 1.6) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: -10,
      head: 10 + wob(t, 1.6, 3),
      aL: [122, 24],
      aR: [-38 + 20 * k, 46],
      lL: [-22 * k, -Math.max(0, 46 * k)],
      lR: [22 * k, -Math.max(0, -46 * k)],
      dy: -Math.abs(k) * 8,
    };
  },
  sprint: (t = 0, sp = 3.4) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: 30,
      head: -16,
      aL: [-72 * k, 92],
      aR: [72 * k, 92],
      lL: [58 * k, -Math.max(20, -96 * k)],
      lR: [-58 * k, -Math.max(20, 96 * k)],
      dy: -Math.abs(Math.cos(t * sp * Math.PI * 2)) * 30,
    };
  },
  tiptoe: (t = 0, sp = 1.8) => {
    const k = Math.sin(t * sp * Math.PI * 2);
    return {
      lean: -3,
      head: wob(t, 1.8, 3),
      aL: [74 + wob(t, 2, 12), 14],
      aR: [-74 - wob(t, 2, 12), -14],
      lL: [16 * k, -8],
      lR: [-16 * k, -8],
      dy: -16 - Math.abs(k) * 8,
    };
  },
  trip: (t = 0) => ({
    rot: 34 + wob(t, 3.2, 6),
    lean: 24,
    head: -10,
    aL: [114 + wob(t, 5, 10), 18],
    aR: [84 - wob(t, 5, 10), -20],
    lL: [36, -18],
    lR: [-46, -54],
    dy: 28,
  }),
  slide: (t = 0) => ({
    lean: -22 + wob(t, 2, 3),
    head: -10,
    aL: [112 + wob(t, 3, 8), 22],
    aR: [-76, -18],
    lL: [84, -108],
    lR: [76, -16],
    dy: 78,
  }),

  // 11-24: Interaction & Gestures
  thumbsUp: (t = 0) => ({
    lean: -2,
    head: wob(t, 1.8, 4),
    aL: [14, 10],
    aR: [88, 72 + wob(t, 2.4, 6)],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  salute: () => ({
    lean: -4,
    head: -4,
    aL: [10, 4],
    aR: { to: 'head' },
    lL: [5, 0],
    lR: [-5, 0],
  }),
  handshake: (t = 0) => ({
    lean: 8,
    head: 4 + wob(t, 2, 3),
    aL: [14, 12],
    aR: [78, 14 + wob(t, 3.5, 14)],
    lL: [10, 0],
    lR: [-8, 0],
  }),
  hug: (t = 0) => ({
    lean: 10,
    head: 4,
    aL: [88 + wob(t, 1.8, 8), 34],
    aR: [68 - wob(t, 1.8, 6), 44],
    lL: [10, 0],
    lR: [-8, 0],
  }),
  highFive: (t = 0) => ({
    lean: -6,
    head: -6,
    aL: [24, 28],
    aR: [148 + wob(t, 3, 12), 18],
    lL: [12, 0],
    lR: [-12, 0],
    dy: -Math.max(0, Math.sin(t * 2 * Math.PI)) * 22,
  }),
  whisper: (t = 0) => ({
    lean: 18,
    head: 8 + wob(t, 2.2, 3),
    aL: [18, 22],
    aR: { to: 'mouth' },
    lL: [14, -18],
    lR: [-10, -14],
    dy: 10,
  }),
  shush: (t = 0) => ({
    lean: 4,
    head: 4 + wob(t, 1.2, 2),
    aL: [-18, -12],
    aR: { to: 'mouth' },
    lL: [6, 0],
    lR: [-6, 0],
  }),
  crossArms: (t = 0) => ({
    lean: -5,
    head: -4 + wob(t, 1.2, 3),
    aL: [42, 86],
    aR: [36, 92],
    lL: [12, 0],
    lR: [-12, 0],
  }),
  handsOnHips: (t = 0) => ({
    lean: -6,
    head: -4 + wob(t, 1.4, 3),
    aL: [34, -82],
    aR: [-34, 82],
    lL: [14, 0],
    lR: [-14, 0],
  }),
  beckon: (t = 0) => ({
    lean: 4,
    head: 2,
    aL: [12, 10],
    aR: [82, 42 + wob(t, 3.4, 26)],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  plead: (t = 0) => ({
    lean: 14,
    head: -10 + wob(t, 3, 5),
    aL: [64, 52 + wob(t, 3, 8)],
    aR: [58, 56 + wob(t, 3, 8)],
    lL: [22, -32],
    lR: [-12, -26],
    dy: 14,
  }),
  bow: (t = 0) => ({
    lean: 48 + wob(t, 0.8, 4),
    head: 14,
    aL: [46, 52],
    aR: [-24, -18],
    lL: [12, -16],
    lR: [-8, -10],
    dy: 10,
  }),
  cheer: (t = 0) => ({
    lean: -4,
    head: -8,
    aL: [142 + wob(t, 3.2, 22), 20],
    aR: [-142 - wob(t, 3.2, 22), -20],
    lL: [14, -12],
    lR: [-14, -12],
    dy: -Math.abs(Math.sin(t * 3.2 * Math.PI)) * 24,
  }),
  reject: (t = 0) => ({
    lean: -8,
    head: wob(t, 4, 9),
    aL: [78 + wob(t, 4, 20), 42],
    aR: [62 - wob(t, 4, 20), 54],
    lL: [12, 0],
    lR: [-12, 0],
  }),

  // 25-37: Comedy & Reactions
  laughHard: (t = 0) => ({
    lean: -18 + wob(t, 5, 6),
    head: -14 + wob(t, 5, 5),
    aL: [24, 96],
    aR: [-110, -25],
    lL: [18, -22],
    lR: [-12, -18],
    dy: 8 + Math.abs(wob(t, 5, 6)),
  }),
  crySob: (t = 0) => ({
    lean: 14,
    head: 16 + wob(t, 4.5, 4),
    aL: { to: 'face' },
    aR: { to: 'face' },
    lL: [10, -10],
    lR: [-10, -10],
    dy: 6 + Math.abs(wob(t, 4.5, 5)),
  }),
  faint: () => ({
    rot: 88,
    lean: -8,
    head: -10,
    aL: [34, 42],
    aR: [-28, -36],
    lL: [16, -24],
    lR: [-8, -14],
    dy: 148,
  }),
  dizzySway: (t = 0) => ({
    lean: wob(t, 1.4, 18),
    head: wob(t, 1.4, -14),
    rot: wob(t, 1.4, 10),
    aL: [55 + wob(t, 2.2, 28), 30],
    aR: [-55 + wob(t, 2.2, 28), -30],
    lL: [14, -12],
    lR: [-14, -12],
    dy: 8,
  }),
  cower: (t = 0) => ({
    lean: 24,
    head: 20 + wob(t, 6, 3),
    aL: { to: 'head' },
    aR: { to: 'face' },
    lL: [52, -98],
    lR: [42, -92],
    dy: 58,
  }),
  yawn: (t = 0) => ({
    lean: -10,
    head: -14 + wob(t, 1, 3),
    aL: [148 + wob(t, 1.2, 8), 24],
    aR: { to: 'mouth' },
    lL: [8, 0],
    lR: [-8, 0],
  }),
  sneeze: (t = 0) => {
    const k = Math.sin(t * 2.4 * Math.PI);
    return k > 0
      ? {
          lean: -14,
          head: -18,
          aL: [24, 62],
          aR: [32, 84],
          lL: [10, 0],
          lR: [-10, 0],
          dy: 0,
        }
      : {
          lean: 32,
          head: 26,
          aL: [-42, -22],
          aR: { to: 'face' },
          lL: [26, -34],
          lR: [-16, -24],
          dy: 18,
        };
  },
  shiver: (t = 0) => ({
    lean: 10,
    head: 10 + wob(t, 12, 4),
    aL: [40 + wob(t, 14, 4), 92],
    aR: [34 - wob(t, 14, 4), 88],
    lL: [14 + wob(t, 14, 4), -18],
    lR: [-14 - wob(t, 14, 4), -18],
    dy: 8 + Math.abs(wob(t, 14, 4)),
  }),
  angryStomp: (t = 0) => {
    const k = Math.sin(t * 3.6 * Math.PI);
    return {
      lean: 8,
      head: 8,
      aL: [38, 68 + wob(t, 5, 12)],
      aR: [-38, -68 - wob(t, 5, 12)],
      lL: [Math.max(0, 38 * k), -Math.max(0, 66 * k)],
      lR: [Math.max(0, -38 * k), -Math.max(0, -66 * k)],
      dy: -Math.abs(k) * 16,
    };
  },
  victoryDance: (t = 0) => ({
    lean: wob(t, 2.5, 12),
    head: wob(t, 2.5, -8),
    aL: [135 + wob(t, 2.5, 32), 34],
    aR: [-85 - wob(t, 2.5, 32), -42],
    lL: [24 + wob(t, 2.5, 14), -32],
    lR: [-24 + wob(t, 2.5, 14), -32],
    dy: 12 - Math.abs(Math.sin(t * 2.5 * Math.PI * 2)) * 20,
  }),
  dab: () => ({
    lean: -6,
    head: 24,
    aL: [146, 8],
    aR: { to: 'face' },
    lL: [18, 0],
    lR: [-14, -8],
  }),
  dramaticKneel: (t = 0) => ({
    lean: -14,
    head: -24 + wob(t, 4, 4),
    aL: [134 + wob(t, 4, 8), 18],
    aR: [-134 - wob(t, 4, 8), -18],
    lL: [14, -104],
    lR: [-8, -100],
    dy: 84,
  }),
  mindBlown: (t = 0) => ({
    lean: -12,
    head: -10 + wob(t, 4, 5),
    aL: [142 + wob(t, 3, 14), -28],
    aR: [-142 - wob(t, 3, 14), 28],
    lL: [16, 0],
    lR: [-16, 0],
  }),

  // 38-45: Daily Life & Work
  cookStir: (t = 0) => ({
    lean: 12,
    head: 14,
    aL: [54, 48],
    aR: [64 + wob(t, 3.8, 14), 46 + wob(t, 3.8, 18)],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  sweep: (t = 0) => ({
    lean: 18,
    head: 16,
    aL: [48 + wob(t, 2.4, 14), 44],
    aR: [32 + wob(t, 2.4, 14), 68],
    lL: [14, -10],
    lR: [-14, -10],
  }),
  carryHeavy: (t = 0) => ({
    lean: -8 + wob(t, 4, 3),
    head: 8,
    aL: [115, 42],
    aR: [98, 54],
    lL: [32, -52],
    lR: [-22, -48],
    dy: 22 + wob(t, 4, 3),
  }),
  readBook: (t = 0) => ({
    lean: 6,
    head: 22 + wob(t, 0.8, 2),
    aL: [52, 74],
    aR: [44, 78],
    lL: [8, 0],
    lR: [-8, 0],
  }),
  selfie: (t = 0) => ({
    lean: -6,
    head: -4 + wob(t, 1.5, 3),
    aL: [128 + wob(t, 1.5, 5), 14],
    aR: [32, -62],
    lL: [12, 0],
    lR: [-12, 0],
  }),
  drinkCup: (t = 0) => {
    const k = 0.5 + 0.5 * Math.sin(t * 2.2 * Math.PI);
    return {
      lean: 2,
      head: -4 * k,
      aL: [24, 38],
      aR: k > 0.35 ? { to: 'mouth' } : [54, 58],
      lL: [6, 0],
      lR: [-6, 0],
    };
  },
  writeNotes: (t = 0) => ({
    lean: 18,
    head: 22,
    aL: [42, 62],
    aR: [54 + wob(t, 7, 10), 66 + wob(t, 7, 10)],
    lL: [88, -88],
    lR: [80, -82],
  }),
  checkWatch: (t = 0) => ({
    lean: 4,
    head: 16 + wob(t, 2, 2),
    aL: [56, 86],
    aR: [-28, 76],
    lL: [8, 0],
    lR: [-8, 0],
  }),

  // 46-50: Sports & Action
  punch: (t = 0) => {
    const k = Math.max(0, Math.sin(t * 3.5 * Math.PI));
    return {
      lean: 12 * k,
      head: 4,
      aL: [46, 98],
      aR: [48 + 52 * k, 88 * (1 - k)],
      lL: [22, -14],
      lR: [-24, -18],
      dy: 8,
    };
  },
  blockGuard: (t = 0) => ({
    lean: 8,
    head: 10,
    aL: { to: 'face' },
    aR: [44 + wob(t, 2.5, 4), 108],
    lL: [26, -30],
    lR: [-22, -26],
    dy: 14,
  }),
  liftWeights: (t = 0) => {
    const k = 0.5 - 0.5 * Math.cos(t * 2.2 * Math.PI);
    return {
      lean: -4 * k,
      head: -4,
      aL: [34 + 102 * k, 64 - 46 * k],
      aR: [-34 - 102 * k, -64 + 46 * k],
      lL: [18, -14],
      lR: [-18, -14],
      dy: 8,
    };
  },
  swim: (t = 0) => ({
    rot: 82,
    lean: -8,
    head: -18,
    aL: [110 + wob(t, 2.5, 58), 22],
    aR: [-110 - wob(t, 2.5, 58), -22],
    lL: [12 + wob(t, 5, 18), -14],
    lR: [-12 - wob(t, 5, 18), -14],
    dy: 46,
  }),
  yogaTree: (t = 0) => ({
    lean: wob(t, 0.8, 2),
    head: 0,
    aL: [148, 22],
    aR: [-148, -22],
    lL: [4, 0],
    lR: [58, -112],
  }),
};
