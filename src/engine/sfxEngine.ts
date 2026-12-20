import type { AmbientTone, SfxCue, SfxName } from '../types/stickman.ts';

export const SR = 48000;

// Deterministic PRNG (Mulberry32) so SFX buffers are reproducible
function createRng(seed = 1): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianNoise(n: number, rng: () => number): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 2) {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    const mag = Math.sqrt(-2.0 * Math.log(u1));
    out[i] = mag * Math.cos(2.0 * Math.PI * u2);
    if (i + 1 < n) {
      out[i + 1] = mag * Math.sin(2.0 * Math.PI * u2);
    }
  }
  return out;
}

function lp(x: Float32Array, k: number | Float32Array = 0.05): Float32Array {
  const y = new Float32Array(x.length);
  let acc = 0;
  if (typeof k === 'number') {
    for (let i = 0; i < x.length; i++) {
      acc += k * (x[i] - acc);
      y[i] = acc;
    }
  } else {
    for (let i = 0; i < x.length; i++) {
      acc += k[i] * (x[i] - acc);
      y[i] = acc;
    }
  }
  return y;
}

function hp(x: Float32Array, k = 0.05): Float32Array {
  const low = lp(x, k);
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    y[i] = x[i] - low[i];
  }
  return y;
}

function env(n: number, a = 0.005, r = 0.1): Float32Array {
  const out = new Float32Array(n);
  const safeA = Math.max(a, 1e-4);
  const safeR = Math.max(r, 1e-4);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = Math.min(1, t / safeA) * Math.exp(-t / safeR);
  }
  return out;
}

function tone(
  freq: number | Float32Array,
  dur: number,
  shape: 'sine' | 'square' | 'saw' = 'sine'
): Float32Array {
  const n = Math.max(1, Math.floor(SR * dur));
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const f = typeof freq === 'number' ? freq : freq[Math.min(i, freq.length - 1)];
    ph += (2 * Math.PI * f) / SR;
    if (shape === 'sine') {
      out[i] = Math.sin(ph);
    } else if (shape === 'square') {
      out[i] = Math.sign(Math.sin(ph)) * 0.5;
    } else {
      out[i] = 2 * ((ph / (2 * Math.PI)) % 1) - 1;
    }
  }
  return out;
}

function linspace(start: number, end: number, n: number): Float32Array {
  const out = new Float32Array(n);
  if (n <= 1) {
    if (n === 1) out[0] = start;
    return out;
  }
  const step = (end - start) / (n - 1);
  for (let i = 0; i < n; i++) {
    out[i] = start + step * i;
  }
  return out;
}

export function synthesizeSfx(name: SfxName, opts: { d?: number } = {}, seed = 1): Float32Array {
  const rng = createRng(seed);
  const nOf = (d: number) => Math.max(1, Math.floor(SR * d));

  switch (name) {
    case 'pop': {
      const d = 0.12;
      const n = nOf(d);
      const sig = tone(linspace(900, 300, n), d);
      const e = env(n, 0.002, 0.03);
      return sig.map((v, i) => v * e[i]);
    }
    case 'tap': {
      const d = 0.05;
      const n = nOf(d);
      const sig = hp(gaussianNoise(n, rng), 0.3);
      const e = env(n, 0.001, 0.008);
      return sig.map((v, i) => v * e[i] * 0.8);
    }
    case 'tick': {
      const d = 0.03;
      const n = nOf(d);
      const sig = tone(2500, d);
      const e = env(n, 0.0005, 0.004);
      return sig.map((v, i) => v * e[i]);
    }
    case 'whoosh': {
      const d = opts.d ?? 0.45;
      const n = nOf(d);
      const x = gaussianNoise(n, rng);
      const k = new Float32Array(n);
      const win = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1);
        const s = Math.sin(Math.PI * t) ** 2;
        k[i] = 0.02 + 0.25 * s;
        win[i] = s * 3;
      }
      const low = lp(x, k);
      return low.map((v, i) => v * win[i]);
    }
    case 'thud': {
      const d = 0.35;
      const n = nOf(d);
      const t1 = tone(linspace(120, 45, n), d);
      const n1 = lp(gaussianNoise(n, rng), 0.05);
      const e = env(n, 0.002, 0.09);
      return t1.map((v, i) => (v + 0.3 * n1[i]) * e[i]);
    }
    case 'clink': {
      const d = 0.9;
      const n = nOf(d);
      const partials: Array<[number, number, number]> = [
        [2350, 0.25, 1],
        [3720, 0.18, 0.6],
        [5310, 0.1, 0.4],
        [1180, 0.3, 0.3],
      ];
      const out = new Float32Array(n);
      for (const [f, r, g] of partials) {
        const tSig = tone(f, d);
        const e = env(n, 0.001, r);
        for (let i = 0; i < n; i++) {
          out[i] += tSig[i] * e[i] * g * 0.5;
        }
      }
      return out;
    }
    case 'ding': {
      const d = 1.2;
      const n = nOf(d);
      const t1 = tone(1320, d);
      const t2 = tone(2640, d);
      const t3 = tone(3960, d);
      const e = env(n, 0.002, 0.35);
      return t1.map((v, i) => (v + 0.5 * t2[i] + 0.2 * t3[i]) * e[i] * 0.5);
    }
    case 'alarm': {
      const d = opts.d ?? 3.0;
      const n = nOf(d);
      const out = new Float32Array(n);
      const pat: Array<[number, number]> = [
        [1568, 0.09],
        [2093, 0.09],
        [1568, 0.09],
      ];
      let t = 0;
      while (t < d - 0.4) {
        for (const [f, ln] of pat) {
          const s = Math.floor(SR * t);
          const sn = nOf(ln);
          const sq = tone(f, ln, 'square');
          const hi = tone(f * 2, ln, 'sine');
          const e = env(sn, 0.003, 0.2);
          for (let j = 0; j < sn && s + j < n; j++) {
            out[s + j] += (sq[j] * 0.6 + hi[j] * 0.2) * e[j] * 0.7;
          }
          t += ln + 0.03;
        }
        t += 0.35;
      }
      return out;
    }
    case 'buzz': {
      const d = opts.d ?? 1.5;
      const n = nOf(d);
      const gate = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        gate[i] = (i / SR) % 0.6 < 0.4 ? 1 : 0;
      }
      const gSmooth = lp(gate, 0.01);
      const saw = tone(160, d, 'saw');
      return saw.map((v, i) => v * gSmooth[i] * 0.4);
    }
    case 'snore': {
      const d = opts.d ?? 1.6;
      const n = nOf(d);
      const x = lp(gaussianNoise(n, rng), 0.04);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1);
        const am = (1 + Math.sin(2 * Math.PI * 38 * u * d)) / 2;
        out[i] = x[i] * am * Math.sin(Math.PI * u) ** 1.5 * 2.2;
      }
      return out;
    }
    case 'gasp': {
      const d = 0.35;
      const n = nOf(d);
      const x = hp(lp(gaussianNoise(n, rng), 0.25), 0.02);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1);
        out[i] = x[i] * Math.sin(Math.PI * u) ** 0.6 * 1.4;
      }
      return out;
    }
    case 'boing': {
      const d = 0.6;
      const n = nOf(d);
      const f = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        f[i] = 220 + 90 * Math.sin(2 * Math.PI * 9 * t) * Math.exp(-t * 4);
      }
      const sig = tone(f, d);
      const e = env(n, 0.003, 0.25);
      return sig.map((v, i) => v * e[i]);
    }
    case 'riser': {
      const d = opts.d ?? 1.5;
      const n = nOf(d);
      const f = new Float32Array(n);
      const ramp = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1);
        f[i] = 200 * Math.pow(1400 / 200, u);
        ramp[i] = u * u;
      }
      const sig = tone(f, d);
      const nSig = lp(gaussianNoise(n, rng), 0.1);
      return sig.map((v, i) => (v * 0.35 + nSig[i] * 0.4) * ramp[i]);
    }
    case 'heartbeat': {
      const d = opts.d ?? 2.0;
      const n = nOf(d);
      const out = new Float32Array(n);
      const thudSeg = synthesizeSfx('thud', {}, seed + 9).slice(0, nOf(0.25));
      let t = 0;
      while (t < d - 0.3) {
        for (const dt of [0, 0.18]) {
          const s = Math.floor(SR * (t + dt));
          const gain = dt === 0 ? 1 : 0.7;
          for (let j = 0; j < thudSeg.length && s + j < n; j++) {
            out[s + j] += thudSeg[j] * gain;
          }
        }
        t += 0.8;
      }
      return out;
    }
    case 'scratch': {
      const d = 0.45;
      const n = nOf(d);
      const x = hp(gaussianNoise(n, rng), 0.2);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1);
        out[i] = x[i] * Math.abs(Math.sin(2 * Math.PI * 7 * u)) * (1 - u) * 1.2;
      }
      return out;
    }
    case 'sting': {
      const d = 1.0;
      const n = nOf(d);
      const f = linspace(330, 180, n);
      const fHalf = f.map((v) => v / 2);
      const s1 = tone(f, d, 'saw');
      const s2 = tone(fHalf, d, 'sine');
      const e = env(n, 0.01, 0.5);
      return s1.map((v, i) => (v * 0.3 + s2[i] * 0.4) * e[i]);
    }
    case 'car_horn': {
      const d = 0.55;
      const n = nOf(d);
      const s1 = tone(349.2, d, 'saw');
      const s2 = tone(440.0, d, 'saw');
      const sub = tone(174.6, d, 'sine');
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const tSec = i / SR;
        const gate1 = tSec < 0.14 ? Math.min(1, tSec / 0.012) * Math.min(1, (0.14 - tSec) / 0.02) : 0;
        const gate2 = tSec >= 0.21 ? Math.min(1, (tSec - 0.21) / 0.015) * Math.min(1, (d - tSec) / 0.04) : 0;
        const gate = Math.max(gate1, gate2);
        out[i] = (s1[i] * 0.35 + s2[i] * 0.35 + sub[i] * 0.3) * gate;
      }
      return lp(out, 0.18);
    }
    case 'cash_register': {
      const d = 0.72;
      const n = nOf(d);
      const click = hp(gaussianNoise(n, rng), 0.7);
      const bell1 = tone(1865, d, 'sine');
      const bell2 = tone(2489, d, 'sine');
      const bell3 = tone(3730, d, 'sine');
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const tSec = i / SR;
        const mech = tSec < 0.09 ? click[i] * Math.exp(-tSec * 36) * 0.45 : 0;
        const ring =
          tSec >= 0.08
            ? (bell1[i] * 0.4 + bell2[i] * 0.45 + bell3[i] * 0.2) * Math.exp(-(tSec - 0.08) * 6.5)
            : 0;
        out[i] = mech + ring;
      }
      return out;
    }
    case 'splash': {
      const d = 0.65;
      const n = nOf(d);
      const spray = hp(lp(gaussianNoise(n, rng), 0.35), 0.88);
      const fDrop = linspace(460, 120, n);
      const bloop = tone(fDrop, d, 'sine');
      const eSpray = env(n, 0.015, 0.25);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const tSec = i / SR;
        const bubble = Math.sin(2 * Math.PI * (650 + Math.sin(tSec * 40) * 180) * tSec) * Math.exp(-tSec * 8) * 0.18;
        out[i] = (spray[i] * 0.9 * eSpray[i]) + (bloop[i] * Math.exp(-tSec * 14) * 0.4) + bubble;
      }
      return out;
    }
    case 'applause': {
      const d = 1.35;
      const n = nOf(d);
      const bed = hp(lp(gaussianNoise(n, rng), 0.45), 0.85);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const tSec = i / SR;
        const fade = Math.min(1, tSec / 0.12) * Math.min(1, (d - tSec) / 0.35);
        out[i] = bed[i] * 0.32 * fade;
      }
      // Scatter individual crisp handclaps
      for (let c = 0; c < 28; c++) {
        const startIdx = Math.floor(rng() * (n - Math.floor(SR * 0.08)));
        const clapLen = Math.floor(SR * 0.045);
        const pitch = 0.7 + rng() * 0.25;
        const cl = hp(gaussianNoise(clapLen, rng), pitch);
        for (let j = 0; j < clapLen && startIdx + j < n; j++) {
          const u = j / clapLen;
          out[startIdx + j] += cl[j] * Math.exp(-u * 6.5) * 0.45;
        }
      }
      return out;
    }
    case 'laser_zap': {
      const d = 0.34;
      const n = nOf(d);
      const f = linspace(1950, 110, n);
      const s1 = tone(f, d, 'saw');
      const s2 = tone(f.map((v) => v * 1.5), d, 'sine');
      const e = env(n, 0.004, 0.14);
      return s1.map((v, i) => (v * 0.55 + s2[i] * 0.25) * e[i]);
    }
  }
}

export function synthesizeAmbientBed(kind: AmbientTone, dur: number): Float32Array {
  const n = Math.max(1, Math.floor(SR * dur));
  if (kind === 'none') return new Float32Array(n);

  const buildShortBed = (segDur: number, segN: number): Float32Array => {
    const rng = createRng(77);
    const x = lp(gaussianNoise(segN, rng), 0.008);
    const mult = kind === 'room' ? 2.5 : 3.5;
    const buf = new Float32Array(segN);
    if (kind === 'night') {
      const cricket = tone(4300, segDur, 'sine');
      for (let i = 0; i < segN; i++) {
        const t = i / SR;
        const chirp = (t * 14) % 1 < 0.25 && t % 2.3 < 0.9 ? 0.02 : 0;
        buf[i] = (x[i] * mult + cricket[i] * chirp) * 0.25;
      }
    } else {
      for (let i = 0; i < segN; i++) {
        buf[i] = x[i] * mult * 0.25;
      }
    }
    return buf;
  };

  if (dur <= 4.6) {
    return buildShortBed(dur, n);
  }

  // Generate one 4.6s tile and crossfade edges for click-free looping on long videos
  const tileDur = 4.6;
  const tileN = Math.floor(SR * tileDur);
  const tile = buildShortBed(tileDur, tileN);
  const xfade = Math.min(2400, Math.floor(tileN * 0.05));
  for (let i = 0; i < xfade; i++) {
    const k = i / xfade;
    tile[i] = tile[i] * k + tile[tileN - xfade + i] * (1 - k);
  }
  const usableN = tileN - xfade;
  const out = new Float32Array(n);
  let offset = 0;
  while (offset < n) {
    const copyLen = Math.min(usableN, n - offset);
    out.set(tile.subarray(0, copyLen), offset);
    offset += copyLen;
  }
  return out;
}

/**
 * Mixes ambient tone + all SFX cues into a normalized mono Float32Array at 48 kHz.
 */
export function renderSfxMix(dur: number, toneKind: AmbientTone, cues: SfxCue[]): Float32Array {
  const safeDur = Math.max(0.5, dur);
  const out = synthesizeAmbientBed(toneKind, safeDur);

  cues.forEach((cue, idx) => {
    const sig = synthesizeSfx(cue.name, { d: cue.d }, idx + 1);
    const gain = Math.pow(10, (cue.gainDb ?? 0) / 20);
    const startSample = Math.max(0, Math.floor(SR * cue.t));
    for (let i = 0; i < sig.length && startSample + i < out.length; i++) {
      out[startSample + i] += sig[i] * gain;
    }
  });

  let maxAbs = 1e-6;
  for (let i = 0; i < out.length; i++) {
    const a = Math.abs(out[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = 0.89 / maxAbs;
  for (let i = 0; i < out.length; i++) {
    out[i] *= scale;
  }
  return out;
}

/**
 * Encodes a mono Float32Array as a 48 kHz 16-bit stereo WAV file.
 */
export function encodeStereoWav(mono: Float32Array, sampleRate = SR): Uint8Array {
  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = mono.length * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < mono.length; i++) {
    const sample = Math.max(-1, Math.min(1, mono[i]));
    const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    view.setInt16(offset, int16, true);
    view.setInt16(offset + 2, int16, true);
    offset += 4;
  }

  return new Uint8Array(buffer);
}
