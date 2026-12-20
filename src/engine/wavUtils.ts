import type { LineTiming } from '../types/stickman.ts';
import { countWords } from './timing.ts';

export interface TtsTextChunk {
  index: number;
  text: string;
  lines: string[];
  wordCount: number;
}

/**
 * Splits long scripts (up to 15 min / ~2,200 words) into safe TTS chunks (~175 words each)
 * so Gemini TTS never hits per-request audio duration caps (~4 minutes) and preserves exact lines.
 */
export function splitTextIntoTtsChunks(
  rawText: string,
  maxWordsPerChunk = 175,
  maxCharsPerChunk = 1350
): TtsTextChunk[] {
  const cleanedLines = String(rawText || '')
    .split(/\n+/)
    .map((l) => l.replace(/\[[a-z_]+\]/gi, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (cleanedLines.length === 0) {
    return [];
  }

  // If a single long paragraph was pasted without newlines, split by Arabic/Latin sentence punctuation
  const expandedUnits: string[] = [];
  for (const line of cleanedLines) {
    if (countWords(line) <= maxWordsPerChunk && line.length <= maxCharsPerChunk) {
      expandedUnits.push(line);
      continue;
    }
    const sentences = line
      .split(/(?<=[.!?؟،;؛])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length <= 1) {
      // Fallback hard word split if no punctuation exists
      const words = line.split(/\s+/);
      for (let i = 0; i < words.length; i += maxWordsPerChunk) {
        expandedUnits.push(words.slice(i, i + maxWordsPerChunk).join(' '));
      }
    } else {
      for (const s of sentences) {
        if (countWords(s) <= maxWordsPerChunk) {
          expandedUnits.push(s);
        } else {
          const words = s.split(/\s+/);
          for (let i = 0; i < words.length; i += maxWordsPerChunk) {
            expandedUnits.push(words.slice(i, i + maxWordsPerChunk).join(' '));
          }
        }
      }
    }
  }

  const chunks: TtsTextChunk[] = [];
  let bucket: string[] = [];
  let bucketWords = 0;
  let bucketChars = 0;

  for (const unit of expandedUnits) {
    const w = Math.max(1, countWords(unit));
    const c = unit.length;
    if (
      bucket.length > 0 &&
      (bucketWords + w > maxWordsPerChunk || bucketChars + c + 1 > maxCharsPerChunk)
    ) {
      chunks.push({
        index: chunks.length,
        text: bucket.join('\n'),
        lines: [...bucket],
        wordCount: bucketWords,
      });
      bucket = [];
      bucketWords = 0;
      bucketChars = 0;
    }
    bucket.push(unit);
    bucketWords += w;
    bucketChars += c + 1;
  }

  if (bucket.length > 0) {
    chunks.push({
      index: chunks.length,
      text: bucket.join('\n'),
      lines: [...bucket],
      wordCount: bucketWords,
    });
  }

  return chunks;
}

export interface DecodedPcmChunk {
  pcmBytes: Uint8Array;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
}

/**
 * Extracts raw PCM sample payload & metadata from a Gemini TTS response buffer
 * (either RIFF WAV or raw linear PCM 16-bit LE).
 */
export function extractPcmFromAudioBuffer(
  buf: Uint8Array,
  fallbackSampleRate = 24000
): DecodedPcmChunk {
  const isRiff =
    buf.length >= 44 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x41 &&
    buf[10] === 0x56 &&
    buf[11] === 0x45;

  if (!isRiff) {
    return {
      pcmBytes: buf.subarray(0, buf.length - (buf.length % 2)),
      sampleRate: fallbackSampleRate,
      channels: 1,
      bitsPerSample: 16,
    };
  }

  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let channels = 1;
  let sampleRate = fallbackSampleRate;
  let bitsPerSample = 16;
  let dataStart = 44;
  let dataLen = buf.length - 44;

  let offset = 12;
  while (offset + 8 <= buf.length) {
    const id = String.fromCharCode(
      buf[offset],
      buf[offset + 1],
      buf[offset + 2],
      buf[offset + 3]
    );
    const chunkSize = view.getUint32(offset + 4, true);
    if (id === 'fmt ' && offset + 24 <= buf.length) {
      channels = Math.max(1, view.getUint16(offset + 10, true));
      sampleRate = Math.max(8000, view.getUint32(offset + 12, true));
      bitsPerSample = Math.max(8, view.getUint16(offset + 22, true));
    } else if (id === 'data') {
      dataStart = offset + 8;
      dataLen = Math.min(chunkSize, buf.length - dataStart);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  return {
    pcmBytes: buf.subarray(dataStart, dataStart + dataLen),
    sampleRate,
    channels,
    bitsPerSample,
  };
}

/**
 * Downmixes/resamples any 16-bit PCM chunk cleanly to 24kHz mono 16-bit LE samples.
 */
export function normalizePcmTo24kMono(chunk: DecodedPcmChunk): Int16Array {
  const bytesPerSample = chunk.bitsPerSample === 8 ? 1 : 2;
  const frameStride = bytesPerSample * chunk.channels;
  const totalInFrames = Math.floor(chunk.pcmBytes.length / Math.max(1, frameStride));
  if (totalInFrames === 0) return new Int16Array(0);

  const view = new DataView(
    chunk.pcmBytes.buffer,
    chunk.pcmBytes.byteOffset,
    chunk.pcmBytes.byteLength
  );

  const monoIn = new Float32Array(totalInFrames);
  for (let i = 0; i < totalInFrames; i++) {
    let sum = 0;
    for (let ch = 0; ch < chunk.channels; ch++) {
      const bytePos = i * frameStride + ch * bytesPerSample;
      if (bytesPerSample === 2) {
        sum += view.getInt16(bytePos, true) / 32768;
      } else {
        sum += (view.getUint8(bytePos) - 128) / 128;
      }
    }
    monoIn[i] = sum / chunk.channels;
  }

  const targetRate = 24000;
  if (chunk.sampleRate === targetRate) {
    const out = new Int16Array(totalInFrames);
    for (let i = 0; i < totalInFrames; i++) {
      const clamped = Math.max(-1, Math.min(1, monoIn[i]));
      out[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
    }
    return out;
  }

  const outFrames = Math.max(1, Math.round((totalInFrames * targetRate) / chunk.sampleRate));
  const out = new Int16Array(outFrames);
  const ratio = totalInFrames / outFrames;
  for (let i = 0; i < outFrames; i++) {
    const pos = i * ratio;
    const idx0 = Math.min(totalInFrames - 1, Math.floor(pos));
    const idx1 = Math.min(totalInFrames - 1, idx0 + 1);
    const frac = pos - idx0;
    const val = monoIn[idx0] * (1 - frac) + monoIn[idx1] * frac;
    const clamped = Math.max(-1, Math.min(1, val));
    out[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
  }
  return out;
}

export interface StitchedWavResult {
  wavBytes: Uint8Array;
  duration: number;
  chunkRanges: Array<{ start: number; end: number; lineCount: number }>;
  lineTimings: LineTiming[];
}

/**
 * Stitches synthesized TTS chunks into one continuous 24kHz mono 16-bit WAV file
 * and computes exact per-line timing windows across the stitched timeline.
 */
export function stitchWavChunks(
  chunks: Array<{ audioBytes: Uint8Array; sampleRate?: number; lines: string[] }>,
  gapSeconds = 0.22
): StitchedWavResult {
  const TARGET_RATE = 24000;
  const gapSamples = Math.max(0, Math.round(gapSeconds * TARGET_RATE));
  const decodedMono: Array<{ samples: Int16Array; lines: string[] }> = [];

  let totalSamples = 0;
  for (let i = 0; i < chunks.length; i++) {
    const pcmChunk = extractPcmFromAudioBuffer(chunks[i].audioBytes, chunks[i].sampleRate ?? TARGET_RATE);
    const mono = normalizePcmTo24kMono(pcmChunk);
    decodedMono.push({ samples: mono, lines: chunks[i].lines });
    totalSamples += mono.length;
    if (i < chunks.length - 1) {
      totalSamples += gapSamples;
    }
  }

  const dataSize = totalSamples * 2;
  const wavBytes = new Uint8Array(44 + dataSize);
  const view = new DataView(wavBytes.buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, TARGET_RATE, true);
  view.setUint32(28, TARGET_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let writeSampleOffset = 0;
  const chunkRanges: Array<{ start: number; end: number; lineCount: number }> = [];
  const lineTimings: LineTiming[] = [];

  for (let i = 0; i < decodedMono.length; i++) {
    const { samples, lines } = decodedMono[i];
    const byteStart = 44 + writeSampleOffset * 2;
    const targetView = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
    wavBytes.set(targetView, byteStart);

    const startSec = writeSampleOffset / TARGET_RATE;
    const durSec = samples.length / TARGET_RATE;
    const endSec = startSec + durSec;

    chunkRanges.push({
      start: Number(startSec.toFixed(2)),
      end: Number(endSec.toFixed(2)),
      lineCount: lines.length,
    });

    if (lines.length > 0 && durSec > 0) {
      const totalChars = lines.reduce((acc, l) => acc + Math.max(1, l.length), 0);
      let cursor = startSec;
      for (let j = 0; j < lines.length; j++) {
        const share = (Math.max(1, lines[j].length) / totalChars) * durSec;
        const lStart = Number(cursor.toFixed(2));
        const lEnd = Number(
          (j === lines.length - 1 ? endSec : Math.min(endSec, cursor + share)).toFixed(2)
        );
        cursor = lEnd;
        lineTimings.push({
          i: lineTimings.length + 1,
          text: lines[j],
          start: lStart,
          end: Math.max(lStart + 0.2, lEnd),
        });
      }
    }

    writeSampleOffset += samples.length;
    if (i < decodedMono.length - 1) {
      writeSampleOffset += gapSamples;
    }
  }

  return {
    wavBytes,
    duration: Number((totalSamples / TARGET_RATE).toFixed(2)),
    chunkRanges,
    lineTimings,
  };
}
