import { renderProjectFrame } from './stickEngine';
import { renderSfxMix, SR } from './sfxEngine';
import { base64AudioToArrayBuffer } from './clientVoiceAnalyzer';
import { packJpegFramesBinary } from './binaryFrames';
import type { AspectRatio, ReelProject, ShotConfig } from '../types/stickman';

export interface ExportProgress {
  phase: 'rasterizing' | 'uploading' | 'encoding' | 'browser_encoding' | 'done';
  current: number;
  total: number;
}

export interface ExportVideoResult {
  blob: Blob;
  filename: string;
  usedBrowserFallback: boolean;
}

export function getRecommendedExportFps(duration: number): number {
  if (duration > 600) return 6;
  if (duration > 300) return 8;
  if (duration > 120) return 12;
  return 24;
}

export function chooseSupportedRecorderMimeType(
  isSupported: (mime: string) => boolean = (m) =>
    typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
): { mimeType: string; ext: 'mp4' | 'webm' } {
  const candidates: Array<{ mimeType: string; ext: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    try {
      if (isSupported(c.mimeType)) return c;
    } catch {
      // ignore unsupported mime query
    }
  }
  return { mimeType: '', ext: 'webm' };
}

export function isFfmpegUnavailableError(status: number, errData?: { code?: string; error?: string }): boolean {
  if (errData?.code === 'FFMPEG_UNAVAILABLE') return true;
  if (status === 503) return true;
  const msg = String(errData?.error || '');
  return /ffmpeg|ffprobe|ENOENT/i.test(msg);
}

export function ensureXmlSafeSvg(
  rawInner: string,
  width = 720,
  height = 1280,
  aspectRatio?: AspectRatio
): string {
  // Replace stray '&' not part of valid XML entities and strip ASCII control chars
  const safeInner = String(rawInner || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)/g, '&amp;');
  const viewBox = aspectRatio === '16:9' ? '0 0 1920 1080' : '0 0 1080 1920';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">${safeInner}</svg>`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stripCustomSvgElements(project: ReelProject): ReelProject {
  return {
    ...project,
    shots: project.shots.map((sh: ShotConfig) => ({
      ...sh,
      customElements: (sh.customElements || []).filter((el) => el.prefab !== 'custom_svg'),
    })),
  };
}

function createGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;
  const imgData = tctx.createImageData(128, 128);
  const d = imgData.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 0xff;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 16;
  }
  tctx.putImageData(imgData, 0, 0);
  return ctx.createPattern(tile, 'repeat');
}

async function loadSvgImage(fullSvg: string): Promise<HTMLImageElement> {
  const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('SVG rasterization failed'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadSvgImageForFrame(
  project: ReelProject,
  svgInner: string,
  t: number,
  w: number,
  h: number,
  aspectRatio: AspectRatio
): Promise<HTMLImageElement> {
  const fullSvg = ensureXmlSafeSvg(svgInner, w, h, aspectRatio);
  try {
    return await loadSvgImage(fullSvg);
  } catch {
    // Retry once without any AI custom_svg fragments so export never aborts
    const fallbackFrame = renderProjectFrame(stripCustomSvgElements(project), t, {
      fastExport: true,
      aspectRatio,
    });
    return await loadSvgImage(ensureXmlSafeSvg(fallbackFrame.svgInner, w, h, aspectRatio));
  }
}

type CachedLabelPill = {
  canvas: OffscreenCanvas | HTMLCanvasElement;
  boxX: number;
  boxY: number;
};

function getOrBuildLabelPill(
  cache: Map<string, CachedLabelPill> | undefined,
  label: string,
  w: number,
  aspectRatio: AspectRatio,
  scale: number
): CachedLabelPill {
  const key = `${aspectRatio}:${w}:${label}`;
  const existing = cache?.get(key);
  if (existing) return existing;

  const fontSize = Math.round((aspectRatio === '16:9' ? 54 : 64) * scale);
  const padX = 40 * scale;
  const padTop = 24 * scale;
  const padBot = 28 * scale;
  const shadowPad = Math.ceil(10 * scale);
  const radius = 26 * scale;

  const measureCanvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(Math.max(1, w), Math.max(1, Math.ceil((fontSize + padTop + padBot) * 1.6)))
      : document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d') as CanvasRenderingContext2D;
  mctx.font = `800 ${fontSize}px Alexandria, sans-serif`;
  const metrics = mctx.measureText(label);
  const boxW = metrics.width + padX * 2;
  const boxH = fontSize + padTop + padBot;
  const boxX = (w - boxW) / 2;
  const boxY = (aspectRatio === '16:9' ? 52 : 86) * scale;

  const pillW = Math.max(1, Math.ceil(boxW + 4));
  const pillH = Math.max(1, Math.ceil(boxH + shadowPad));
  const pillCanvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(pillW, pillH)
      : (() => {
          const c = document.createElement('canvas');
          c.width = pillW;
          c.height = pillH;
          return c;
        })();
  const pctx = pillCanvas.getContext('2d') as CanvasRenderingContext2D;
  pctx.font = `800 ${fontSize}px Alexandria, sans-serif`;
  pctx.textAlign = 'center';
  pctx.textBaseline = 'middle';

  pctx.fillStyle = 'rgba(0,0,0,0.32)';
  drawRoundedRect(pctx, 2, 6 * scale, boxW, boxH, radius);
  pctx.fill();

  pctx.fillStyle = '#0d0d0d';
  drawRoundedRect(pctx, 2, 0, boxW, boxH, radius);
  pctx.fill();

  pctx.fillStyle = '#ffffff';
  pctx.fillText(label, pillW / 2, boxH / 2 + 2 * scale);

  const built: CachedLabelPill = { canvas: pillCanvas, boxX: boxX - 2, boxY };
  cache?.set(key, built);
  return built;
}

function drawDecodedFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  aspectRatio: AspectRatio,
  label: string | undefined,
  grainPattern?: CanvasPattern | null,
  labelCache?: Map<string, CachedLabelPill>
): void {
  const scale = aspectRatio === '16:9' ? w / 1920 : w / 1080;

  ctx.fillStyle = '#0b0d12';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(img, 0, 0, w, h);

  if (grainPattern) {
    ctx.save();
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Draw top Alexandria 800 black label pill matching #label CSS (cached per unique label)
  if (label && label.trim()) {
    const pill = getOrBuildLabelPill(labelCache, label, w, aspectRatio, scale);
    ctx.drawImage(pill.canvas as CanvasImageSource, pill.boxX, pill.boxY);
  }
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality: number): Uint8Array {
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const commaIdx = dataUrl.indexOf(',');
  const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export async function rasterizeFrameToCanvas(
  project: ReelProject,
  t: number,
  canvas: HTMLCanvasElement,
  grainPattern?: CanvasPattern | null
): Promise<void> {
  const aspectRatio = project.aspectRatio ?? '9:16';
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const { svgInner, label } = renderProjectFrame(project, t, { fastExport: true, aspectRatio });
  const img = await loadSvgImageForFrame(project, svgInner, t, w, h, aspectRatio);
  drawDecodedFrameToCanvas(ctx, img, w, h, aspectRatio, label, grainPattern);
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('تم إلغاء تصدير الفيديو.', 'AbortError');
  }
}

async function encodeDirectInBrowserFallback(
  project: ReelProject,
  fps: number,
  voiceBase64?: string,
  onProgress?: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportVideoResult> {
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') {
    throw new Error('المتصفح لا يدعم التصدير المباشر للفيديو.');
  }

  checkAborted(signal);
  const aspectRatio = project.aspectRatio ?? '9:16';
  const isLong = project.duration > 180;
  const width = aspectRatio === '16:9' ? (isLong ? 854 : 1280) : isLong ? 480 : 720;
  const height = aspectRatio === '16:9' ? (isLong ? 480 : 720) : isLong ? 854 : 1280;
  const totalFrames = Math.max(12, Math.round(project.duration * fps));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = width;
  workCanvas.height = height;
  const workCtx = workCanvas.getContext('2d', { alpha: false });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx || !workCtx) {
    throw new Error('تعذر تهيئة لوحة الرسم للتصدير.');
  }
  const grainPattern = isLong ? null : createGrainPattern(workCtx);

  const captureStream = canvas.captureStream(fps);
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  let audioCtx: AudioContext | null = null;
  const tracks: MediaStreamTrack[] = [...captureStream.getVideoTracks()];

  if (AudioCtx) {
    try {
      audioCtx = new AudioCtx();
      const dest = audioCtx.createMediaStreamDestination();

      if (project.duration <= 120) {
        const sfxSamples = renderSfxMix(project.duration, project.tone, project.cues);
        const sfxBuf = audioCtx.createBuffer(1, sfxSamples.length, SR);
        sfxBuf.copyToChannel(sfxSamples as Float32Array<ArrayBuffer>, 0);
        const sfxGain = audioCtx.createGain();
        sfxGain.gain.value = voiceBase64 ? 0.35 : 0.9;
        const sfxSrc = audioCtx.createBufferSource();
        sfxSrc.buffer = sfxBuf;
        sfxSrc.connect(sfxGain).connect(dest);
        sfxSrc.start(audioCtx.currentTime + 0.05);
      } else {
        // Lightweight looping ambient + individual SFX cues so 15-min export does not allocate 170MB+ float arrays
        const { synthesizeAmbientBed, synthesizeSfx } = await import('./sfxEngine');
        const ambSamples = synthesizeAmbientBed(project.tone, 4.5);
        const ambBuf = audioCtx.createBuffer(1, ambSamples.length, SR);
        ambBuf.copyToChannel(ambSamples as Float32Array<ArrayBuffer>, 0);
        const ambNode = audioCtx.createBufferSource();
        ambNode.buffer = ambBuf;
        ambNode.loop = true;
        const ambGain = audioCtx.createGain();
        ambGain.gain.value = voiceBase64 ? 0.28 : 0.7;
        ambNode.connect(ambGain).connect(dest);
        ambNode.start(audioCtx.currentTime + 0.05);

        const cueCache = new Map<string, AudioBuffer>();
        const t0 = audioCtx.currentTime + 0.05;
        for (let idx = 0; idx < project.cues.length; idx++) {
          const cue = project.cues[idx];
          const key = `${cue.name}_${cue.d ?? 0}`;
          let buf = cueCache.get(key);
          if (!buf) {
            const sig = synthesizeSfx(cue.name, { d: cue.d }, idx + 1);
            buf = audioCtx.createBuffer(1, sig.length, SR);
            buf.copyToChannel(sig as Float32Array<ArrayBuffer>, 0);
            cueCache.set(key, buf);
          }
          const node = audioCtx.createBufferSource();
          node.buffer = buf;
          const g = audioCtx.createGain();
          g.gain.value = Math.pow(10, (cue.gainDb ?? 0) / 20) * (voiceBase64 ? 0.35 : 0.85);
          node.connect(g).connect(dest);
          node.start(t0 + Math.max(0, cue.t));
        }
      }

      if (voiceBase64) {
        const raw = base64AudioToArrayBuffer(voiceBase64);
        const voiceBuf = await audioCtx.decodeAudioData(raw.slice(0));
        const voiceSrc = audioCtx.createBufferSource();
        voiceSrc.buffer = voiceBuf;
        voiceSrc.connect(dest);
        voiceSrc.start(audioCtx.currentTime + 0.05);
      }

      tracks.push(...dest.stream.getAudioTracks());
    } catch {
      // Proceed video-only if audio track setup is blocked
    }
  }

  const combined = new MediaStream(tracks);
  const chosen = chooseSupportedRecorderMimeType();
  const recorder = new MediaRecorder(
    combined,
    chosen.mimeType
      ? { mimeType: chosen.mimeType, videoBitsPerSecond: isLong ? 2_200_000 : 3_500_000 }
      : { videoBitsPerSecond: isLong ? 2_200_000 : 3_500_000 }
  );

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      const outType = chosen.mimeType || 'video/webm';
      resolve(new Blob(chunks, { type: outType }));
    };
    recorder.onerror = () => reject(new Error('فشل تسجيل الفيديو داخل المتصفح.'));
  });

  recorder.start(500);
  const frameMs = 1000 / fps;
  try {
    for (let i = 0; i < totalFrames; i++) {
      checkAborted(signal);
      const tStart = performance.now();
      await rasterizeFrameToCanvas(project, i / fps, workCanvas, grainPattern);
      ctx.drawImage(workCanvas, 0, 0, width, height);
      if (i % 4 === 0 || i === totalFrames - 1) {
        onProgress?.({ phase: 'browser_encoding', current: i + 1, total: totalFrames });
      }
      const elapsed = performance.now() - tStart;
      const waitMs = Math.max(4, frameMs - elapsed);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  } catch (err) {
    if (recorder.state !== 'inactive') recorder.stop();
    if (audioCtx) await audioCtx.close().catch(() => {});
    throw err;
  }

  recorder.stop();
  const blob = await stopped;
  if (audioCtx) {
    await audioCtx.close().catch(() => {});
  }
  onProgress?.({ phase: 'done', current: totalFrames, total: totalFrames });

  return {
    blob,
    filename: `stickman-reel.${chosen.ext}`,
    usedBrowserFallback: true,
  };
}

export async function exportReelToMp4(
  project: ReelProject,
  options: {
    voiceBase64?: string;
    fps?: number;
    signal?: AbortSignal;
    onProgress?: (p: ExportProgress) => void;
  }
): Promise<ExportVideoResult> {
  checkAborted(options.signal);
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading wait errors
    }
  }

  const aspectRatio = project.aspectRatio ?? '9:16';
  const fps = options.fps ?? getRecommendedExportFps(project.duration);
  const totalFrames = Math.max(12, Math.round(project.duration * fps));
  const isLong = project.duration > 180;

  // Probe server FFmpeg BEFORE rasterizing thousands of frames into memory
  const startResp = await fetch('/api/export-mp4/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ totalFrames }),
    signal: options.signal,
  });

  if (!startResp.ok) {
    let errData: { code?: string; error?: string } | undefined;
    try {
      errData = (await startResp.json()) as { code?: string; error?: string };
    } catch {
      // ignore
    }
    if (isFfmpegUnavailableError(startResp.status, errData)) {
      return encodeDirectInBrowserFallback(
        project,
        fps,
        options.voiceBase64,
        options.onProgress,
        options.signal
      );
    }
    throw new Error(errData?.error || 'تعذر بدء جلسة تصدير MP4 على الخادم.');
  }

  const startJson = (await startResp.json()) as { sessionId: string; ffmpegReady?: boolean };
  if (startJson.ffmpegReady === false) {
    return encodeDirectInBrowserFallback(
      project,
      fps,
      options.voiceBase64,
      options.onProgress,
      options.signal
    );
  }
  const { sessionId } = startJson;

  // Stream rasterize (pipelined SVG prefetch + parallel OffscreenCanvas JPEG pool) & upload binary chunks in background
  const w = aspectRatio === '16:9' ? (isLong ? 854 : 960) : isLong ? 480 : 540;
  const h = aspectRatio === '16:9' ? (isLong ? 480 : 540) : isLong ? 854 : 960;
  const jpegQuality = isLong ? 0.66 : 0.70;

  const CHUNK_SIZE = 48;
  const CONCURRENCY = 12;
  const MAX_INFLIGHT_UPLOADS = 3;
  const rasterStride = fps >= 20 ? 2 : 1;
  const canOffscreen = typeof OffscreenCanvas !== 'undefined';
  const labelPillCache = new Map<string, CachedLabelPill>();

  type CanvasWorker = {
    canvas: OffscreenCanvas | HTMLCanvasElement;
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  };

  const workerPool: CanvasWorker[] = Array.from({ length: canOffscreen ? CONCURRENCY : 1 }, () => {
    if (canOffscreen) {
      const oc = new OffscreenCanvas(w, h);
      const octx = oc.getContext('2d', { alpha: false, willReadFrequently: true });
      if (!octx) throw new Error('تعذر تهيئة لوحة الرسم للتصدير.');
      return { canvas: oc, ctx: octx };
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const cctx = c.getContext('2d', { alpha: false, willReadFrequently: true });
    if (!cctx) throw new Error('تعذر تهيئة لوحة الرسم للتصدير.');
    return { canvas: c, ctx: cctx };
  });

  const encodeWorkerToJpeg = async (
    worker: CanvasWorker,
    img: HTMLImageElement,
    label: string | undefined
  ): Promise<Uint8Array> => {
    drawDecodedFrameToCanvas(
      worker.ctx as CanvasRenderingContext2D,
      img,
      w,
      h,
      aspectRatio,
      label,
      null,
      labelPillCache
    );
    if (canOffscreen && worker.canvas instanceof OffscreenCanvas) {
      const blob = await worker.canvas.convertToBlob({ type: 'image/jpeg', quality: jpegQuality });
      return new Uint8Array(await blob.arrayBuffer());
    }
    return canvasToJpegBytes(worker.canvas as HTMLCanvasElement, jpegQuality);
  };

  type PreparedBatch = {
    sub: number;
    subEnd: number;
    rendered: Array<{ frameIdx: number; t: number; svgInner: string; label: string }>;
    reuseFlags: boolean[];
    imgsPromise: Promise<Array<HTMLImageElement | null>>;
  };

  let prevSvgKey = '';
  let prevShotLabel = '';
  let prevJpegBytes: Uint8Array | null = null;
  const inFlightUploads: Array<Promise<{ ffmpegUnavailable?: boolean } | void>> = [];

  const prepareSubBatch = (sub: number, subEnd: number): PreparedBatch => {
    const rendered = Array.from({ length: subEnd - sub }, (_, k) => {
      const frameIdx = sub + k;
      const t = frameIdx / fps;
      const frame = renderProjectFrame(project, t, { fastExport: true, aspectRatio });
      return { frameIdx, t, ...frame };
    });

    const reuseFlags = rendered.map((item, k) => {
      const hasPrev = k > 0 || prevSvgKey !== '';
      const isShotCut = (item.label ?? '') !== prevShotLabel;
      const key = `${item.label ?? ''}::${item.svgInner}`;
      const isIdentical = hasPrev && key === prevSvgKey;
      // Classic hand-drawn animation on twos: for 24fps reels, rasterize 12 unique cels/sec (always fresh on shot cuts)
      const isOnTwosHold = rasterStride > 1 && hasPrev && !isShotCut && item.frameIdx % rasterStride !== 0;
      const canReuse = isIdentical || isOnTwosHold;
      prevShotLabel = item.label ?? '';
      if (!canReuse) {
        prevSvgKey = key;
      }
      return canReuse;
    });

    const imgsPromise = Promise.all(
      rendered.map((item, k) =>
        reuseFlags[k]
          ? Promise.resolve(null)
          : loadSvgImageForFrame(project, item.svgInner, item.t, w, h, aspectRatio)
      )
    );

    return { sub, subEnd, rendered, reuseFlags, imgsPromise };
  };

  const uploadBinaryChunk = async (startIndex: number, frames: Uint8Array[]) => {
    const packed = packJpegFramesBinary(frames);
    const qs = `sessionId=${encodeURIComponent(sessionId)}&startIndex=${startIndex}`;
    const chunkResp = await fetch(`/api/export-mp4/chunk-bin?${qs}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: packed as Uint8Array<ArrayBuffer>,
      signal: options.signal,
    });
    if (!chunkResp.ok) {
      let errData: { code?: string; error?: string } | undefined;
      try {
        errData = (await chunkResp.json()) as { code?: string; error?: string };
      } catch {
        // ignore
      }
      if (isFfmpegUnavailableError(chunkResp.status, errData)) {
        return { ffmpegUnavailable: true };
      }
      throw new Error(errData?.error || 'فشل رفع إطارات الفيديو إلى الخادم.');
    }
    return { ffmpegUnavailable: false };
  };

  // Build ordered list of sub-batch ranges so we can prefetch sub-batch N+1 while encoding N
  const subRanges: Array<{ chunkStart: number; sub: number; subEnd: number; isChunkEnd: boolean }> = [];
  for (let offset = 0; offset < totalFrames; offset += CHUNK_SIZE) {
    const batchEnd = Math.min(totalFrames, offset + CHUNK_SIZE);
    for (let sub = offset; sub < batchEnd; sub += CONCURRENCY) {
      const subEnd = Math.min(batchEnd, sub + CONCURRENCY);
      subRanges.push({ chunkStart: offset, sub, subEnd, isChunkEnd: subEnd === batchEnd });
    }
  }

  let nextPrepared: PreparedBatch | null =
    subRanges.length > 0 ? prepareSubBatch(subRanges[0].sub, subRanges[0].subEnd) : null;
  let batchJpegs: Uint8Array[] = [];

  for (let rIdx = 0; rIdx < subRanges.length; rIdx++) {
    checkAborted(options.signal);
    const range = subRanges[rIdx];
    const current = nextPrepared!;

    // Overlap SVG decoding of the next sub-batch with OffscreenCanvas JPEG encoding of current batch
    nextPrepared =
      rIdx + 1 < subRanges.length
        ? prepareSubBatch(subRanges[rIdx + 1].sub, subRanges[rIdx + 1].subEnd)
        : null;

    const imgs = await current.imgsPromise;
    checkAborted(options.signal);

    let encodedFrames: Array<Uint8Array | null>;
    if (canOffscreen) {
      encodedFrames = await Promise.all(
        current.rendered.map((item, k) => {
          const img = imgs[k];
          if (!img) return Promise.resolve(null);
          return encodeWorkerToJpeg(workerPool[k % workerPool.length], img, item.label);
        })
      );
    } else {
      encodedFrames = new Array<Uint8Array | null>(current.rendered.length);
      for (let k = 0; k < current.rendered.length; k++) {
        const img = imgs[k];
        encodedFrames[k] = img
          ? await encodeWorkerToJpeg(workerPool[0], img, current.rendered[k].label)
          : null;
      }
    }

    for (let k = 0; k < encodedFrames.length; k++) {
      const bytes = encodedFrames[k];
      if (bytes) {
        prevJpegBytes = bytes;
        batchJpegs.push(bytes);
      } else if (prevJpegBytes) {
        batchJpegs.push(prevJpegBytes);
      }
    }

    options.onProgress?.({ phase: 'rasterizing', current: range.subEnd, total: totalFrames });

    if (range.isChunkEnd) {
      const chunkFrames = batchJpegs;
      batchJpegs = [];
      if (inFlightUploads.length >= MAX_INFLIGHT_UPLOADS) {
        const oldest = inFlightUploads.shift()!;
        const prevStatus = await oldest;
        if (prevStatus && prevStatus.ffmpegUnavailable) {
          return encodeDirectInBrowserFallback(
            project,
            fps,
            options.voiceBase64,
            options.onProgress,
            options.signal
          );
        }
      }
      inFlightUploads.push(uploadBinaryChunk(range.chunkStart, chunkFrames));
    }
  }

  if (inFlightUploads.length > 0) {
    const statuses = await Promise.all(inFlightUploads);
    if (statuses.some((s) => s && s.ffmpegUnavailable)) {
      return encodeDirectInBrowserFallback(
        project,
        fps,
        options.voiceBase64,
        options.onProgress,
        options.signal
      );
    }
  }

  options.onProgress?.({ phase: 'encoding', current: totalFrames, total: totalFrames });

  const finishResp = await fetch('/api/export-mp4/finish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId,
      fps,
      duration: project.duration,
      tone: project.tone,
      cues: project.cues,
      voiceBase64: options.voiceBase64,
    }),
    signal: options.signal,
  });

  if (!finishResp.ok) {
    let errData: { code?: string; error?: string } | undefined;
    try {
      errData = (await finishResp.json()) as { code?: string; error?: string };
    } catch {
      // ignore json parse
    }
    if (isFfmpegUnavailableError(finishResp.status, errData)) {
      return encodeDirectInBrowserFallback(
        project,
        fps,
        options.voiceBase64,
        options.onProgress,
        options.signal
      );
    }
    throw new Error(errData?.error || 'فشل ترميز ملف الفيديو MP4.');
  }

  options.onProgress?.({ phase: 'done', current: totalFrames, total: totalFrames });
  const blob = await finishResp.blob();
  return {
    blob,
    filename: 'stickman-reel.mp4',
    usedBrowserFallback: false,
  };
}
