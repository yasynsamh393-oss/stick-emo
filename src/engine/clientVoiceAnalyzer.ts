import { buildSpeechSegmentsFromSilences, mapLinesToSegments } from './timing';
import type { LineTiming } from '../types/stickman';

export interface AnalyzedVoiceResult {
  duration: number;
  segments: Array<{ start: number; end: number }>;
  lines: LineTiming[];
  wavBase64: string;
}

/**
 * Pure PCM silence detector matching ffmpeg `silencedetect=noise=-35dB:d=0.18`.
 * Scans 20ms windows and returns pause intervals [start, end] in seconds.
 */
export function detectSilencesFromPcm(
  samples: Float32Array,
  sampleRate: number,
  noiseDb = -35,
  minSilenceSec = 0.18
): Array<{ start: number; end: number }> {
  if (!samples.length || sampleRate <= 0) return [];
  const threshold = Math.pow(10, noiseDb / 20);
  const winSize = Math.max(1, Math.floor(sampleRate * 0.02));
  const silences: Array<{ start: number; end: number }> = [];
  let silentStartSample: number | null = null;

  for (let i = 0; i < samples.length; i += winSize) {
    const end = Math.min(samples.length, i + winSize);
    let sumSq = 0;
    for (let j = i; j < end; j++) {
      sumSq += samples[j] * samples[j];
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - i));
    if (rms < threshold) {
      if (silentStartSample === null) {
        silentStartSample = i;
      }
    } else if (silentStartSample !== null) {
      const startSec = silentStartSample / sampleRate;
      const endSec = i / sampleRate;
      if (endSec - startSec >= minSilenceSec) {
        silences.push({
          start: Number(startSec.toFixed(2)),
          end: Number(endSec.toFixed(2)),
        });
      }
      silentStartSample = null;
    }
  }

  if (silentStartSample !== null) {
    const startSec = silentStartSample / sampleRate;
    const endSec = samples.length / sampleRate;
    if (endSec - startSec >= minSilenceSec) {
      silences.push({
        start: Number(startSec.toFixed(2)),
        end: Number(endSec.toFixed(2)),
      });
    }
  }

  return silences;
}

/**
 * Encodes stereo Float32 channels into a standard 16-bit PCM WAV buffer.
 */
export function encodeStereoWavBytesFromChannels(
  left: Float32Array,
  right: Float32Array,
  sampleRate = 48000
): Uint8Array {
  const n = Math.min(left.length, right.length);
  const dataSize = n * 4;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let pos = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(pos, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(pos + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    pos += 4;
  }

  return new Uint8Array(buf);
}

export function encodeMonoWavBytes(
  mono: Float32Array,
  sampleRate = 24000
): Uint8Array {
  const n = mono.length;
  const dataSize = n * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  writeStr(22, '');
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let pos = 44;
  for (let i = 0; i < n; i++) {
    const m = Math.max(-1, Math.min(1, mono[i]));
    view.setInt16(pos, m < 0 ? m * 0x8000 : m * 0x7fff, true);
    pos += 2;
  }

  return new Uint8Array(buf);
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64AudioToArrayBuffer(audioBase64: string): ArrayBuffer {
  const payload = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
  const binary = atob(payload.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Pure browser-side voice decoder + WAV converter + silence mapper
 * used automatically whenever server-side ffmpeg is unavailable.
 * Uses 24kHz mono for >120s audio (up to 15 min) so browser/mobile memory stays safe.
 */
export async function analyzeAudioInBrowser(
  audioBase64: string,
  lines: string[]
): Promise<AnalyzedVoiceResult> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('المتصفح لا يدعم معالجة الصوت محلياً.');
  }

  const ctx = new AudioCtx();
  try {
    const rawBuf = base64AudioToArrayBuffer(audioBase64);
    const decoded = await ctx.decodeAudioData(rawBuf.slice(0));
    const duration = Math.max(0.5, decoded.duration);

    const isLongAudio = duration > 120;
    const targetRate = isLongAudio ? 24000 : 48000;
    const targetChannels = isLongAudio ? 1 : 2;
    const totalSamples = Math.max(1, Math.round(duration * targetRate));
    const offline = new OfflineAudioContext(targetChannels, totalSamples, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();

    const left = rendered.getChannelData(0);
    const right = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : left;

    const mono =
      targetChannels === 1
        ? left
        : (() => {
            const m = new Float32Array(left.length);
            for (let i = 0; i < left.length; i++) {
              m[i] = (left[i] + right[i]) * 0.5;
            }
            return m;
          })();

    const silences = detectSilencesFromPcm(mono, targetRate, -35, 0.18);
    const segments = buildSpeechSegmentsFromSilences(duration, silences);
    const mappedLines = mapLinesToSegments(lines || [], segments, duration);
    const wavBytes = isLongAudio
      ? encodeMonoWavBytes(mono, targetRate)
      : encodeStereoWavBytesFromChannels(left, right, targetRate);

    return {
      duration: Number(duration.toFixed(2)),
      segments,
      lines: mappedLines,
      wavBase64: uint8ToBase64(wavBytes),
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function base64AudioToObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const clean = base64.includes(',') ? base64.split(',')[1] : base64;
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}
