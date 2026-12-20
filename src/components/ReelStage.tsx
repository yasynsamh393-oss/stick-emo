import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Images,
  Move,
} from 'lucide-react';
import { camLerp, clamp, lin, renderProjectFrame, span } from '../engine/stickEngine';
import { stagePointToWorldPoint } from '../engine/projectOps';
import { renderSfxMix, SR } from '../engine/sfxEngine';
import { formatTimecode } from '../engine/timing';
import type { ReelProject } from '../types/stickman';

export type StageDragTarget = 'none' | 'actor' | 'element' | 'light';

interface ReelStageProps {
  project: ReelProject;
  currentTime: number;
  selectedShotId: string | null;
  voiceAudioBase64: string | null;
  onTimeChange: (t: number) => void;
  onSelectShot: (shotId: string) => void;
  onOpenStills: () => void;
  onStageWorldDrag?: (target: 'actor' | 'element' | 'light', x: number, y: number) => void;
}

function detectCompactOrTouchDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return (
    window.matchMedia('(max-width: 768px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export const ReelStage: React.FC<ReelStageProps> = ({
  project,
  currentTime,
  voiceAudioBase64,
  onTimeChange,
  onSelectShot,
  onOpenStills,
  onStageWorldDrag,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [muted, setMuted] = useState(false);
  const [dragTarget, setDragTarget] = useState<StageDragTarget>('none');
  const [isDraggingStage, setIsDraggingStage] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(detectCompactOrTouchDevice);
  const [playingShotId, setPlayingShotId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const timecodeRef = useRef<HTMLSpanElement | null>(null);
  const scrubberRef = useRef<HTMLInputElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number>(0);
  const lastPaintTsRef = useRef<number>(0);
  const timeRef = useRef<number>(currentTime);
  const onTimeChangeRef = useRef(onTimeChange);
  onTimeChangeRef.current = onTimeChange;
  const projectRef = useRef(project);
  projectRef.current = project;

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sfxSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const decodedVoiceBufferRef = useRef<{ base64: string; buffer: AudioBuffer } | null>(null);

  if (!isPlaying) {
    timeRef.current = currentTime;
  }

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 768px), (pointer: coarse)');
    const update = () => setIsMobileDevice(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Pre-synthesize SFX mix for short reels; for long videos (>120s) schedule a 4.6s loop + individual cues to avoid 170MB+ RAM stalls
  const isLongTimeline = project.duration > 120;
  const sfxSamples = useMemo(
    () => (isLongTimeline ? null : renderSfxMix(project.duration, project.tone, project.cues)),
    [isLongTimeline, project.duration, project.tone, project.cues]
  );

  // Pre-decode voiceover audio once whenever voiceAudioBase64 changes
  useEffect(() => {
    if (!voiceAudioBase64) {
      decodedVoiceBufferRef.current = null;
      return;
    }
    if (decodedVoiceBufferRef.current?.base64 === voiceAudioBase64) return;

    let cancelled = false;
    (async () => {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx({ sampleRate: SR });
        }
        const clean = voiceAudioBase64.includes(',') ? voiceAudioBase64.split(',')[1] : voiceAudioBase64;
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const decoded = await audioCtxRef.current.decodeAudioData(bytes.buffer.slice(0));
        if (!cancelled) {
          decodedVoiceBufferRef.current = { base64: voiceAudioBase64, buffer: decoded };
        }
      } catch {
        // ignore decode errors on unsupported headless environments
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [voiceAudioBase64]);

  const activeCueNodesRef = useRef<AudioBufferSourceNode[]>([]);
  const stopAudioNodes = () => {
    try {
      sfxSourceRef.current?.stop();
    } catch {
      // ignore
    }
    try {
      voiceSourceRef.current?.stop();
    } catch {
      // ignore
    }
    for (const node of activeCueNodesRef.current) {
      try {
        node.stop();
      } catch {
        // ignore
      }
    }
    activeCueNodesRef.current = [];
    sfxSourceRef.current = null;
    voiceSourceRef.current = null;
  };

  const startAudioPlayback = async (startOffset: number) => {
    if (muted) return;
    stopAudioNodes();
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx({ sampleRate: SR });
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (sfxSamples) {
        const sfxBuf = ctx.createBuffer(1, sfxSamples.length, SR);
        sfxBuf.copyToChannel(sfxSamples as Float32Array<ArrayBuffer>, 0);

        const sfxNode = ctx.createBufferSource();
        sfxNode.buffer = sfxBuf;
        const sfxGain = ctx.createGain();
        sfxGain.gain.value = voiceAudioBase64 ? 0.35 : 0.9;
        sfxNode.connect(sfxGain).connect(ctx.destination);
        sfxNode.start(0, Math.max(0, Math.min(project.duration - 0.05, startOffset)));
        sfxSourceRef.current = sfxNode;
      } else {
        // Lightweight scheduling for long videos (zero 170MB allocation)
        const { synthesizeAmbientBed, synthesizeSfx } = await import('../engine/sfxEngine');
        const ambSamples = synthesizeAmbientBed(project.tone, 4.5);
        const ambBuf = ctx.createBuffer(1, ambSamples.length, SR);
        ambBuf.copyToChannel(ambSamples as Float32Array<ArrayBuffer>, 0);
        const ambNode = ctx.createBufferSource();
        ambNode.buffer = ambBuf;
        ambNode.loop = true;
        const ambGain = ctx.createGain();
        ambGain.gain.value = voiceAudioBase64 ? 0.28 : 0.7;
        ambNode.connect(ambGain).connect(ctx.destination);
        ambNode.start(0, startOffset % 4.2);
        sfxSourceRef.current = ambNode;

        const cueCache = new Map<string, AudioBuffer>();
        const scheduled: AudioBufferSourceNode[] = [];
        const baseNow = ctx.currentTime;
        const maxWindowSec = 180; // schedule upcoming 3 minutes of cues without flooding WebAudio graph
        for (let idx = 0; idx < project.cues.length; idx++) {
          const cue = project.cues[idx];
          if (cue.t < startOffset - 0.25 || cue.t > startOffset + maxWindowSec) continue;
          const key = `${cue.name}_${cue.d ?? 0}`;
          let buf = cueCache.get(key);
          if (!buf) {
            const sig = synthesizeSfx(cue.name, { d: cue.d }, idx + 1);
            buf = ctx.createBuffer(1, sig.length, SR);
            buf.copyToChannel(sig as Float32Array<ArrayBuffer>, 0);
            cueCache.set(key, buf);
          }
          const node = ctx.createBufferSource();
          node.buffer = buf;
          const g = ctx.createGain();
          g.gain.value = Math.pow(10, (cue.gainDb ?? 0) / 20) * (voiceAudioBase64 ? 0.35 : 0.85);
          node.connect(g).connect(ctx.destination);
          const delay = Math.max(0, cue.t - startOffset);
          node.start(baseNow + delay);
          scheduled.push(node);
        }
        activeCueNodesRef.current = scheduled;
      }

      if (voiceAudioBase64) {
        let decoded =
          decodedVoiceBufferRef.current?.base64 === voiceAudioBase64
            ? decodedVoiceBufferRef.current.buffer
            : null;
        if (!decoded) {
          const clean = voiceAudioBase64.includes(',') ? voiceAudioBase64.split(',')[1] : voiceAudioBase64;
          const bin = atob(clean);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
          decodedVoiceBufferRef.current = { base64: voiceAudioBase64, buffer: decoded };
        }
        const vNode = ctx.createBufferSource();
        vNode.buffer = decoded;
        vNode.connect(ctx.destination);
        if (startOffset < decoded.duration) {
          vNode.start(0, Math.max(0, startOffset));
        }
        voiceSourceRef.current = vNode;
      }
    } catch {
      // Ignore WebAudio decode failures in headless browser environments
    }
  };

  // Decoupled imperative playback loop: avoids 60-120Hz React re-renders of App/ShotEditor on mobile!
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAudioNodes();
      setPlayingShotId(null);
      return;
    }

    startAudioPlayback(timeRef.current);
    const nowInit = performance.now();
    lastFrameTsRef.current = nowInit;
    lastPaintTsRef.current = 0;
    const minFrameIntervalMs = isMobileDevice ? 41.5 : 33.3; // 24fps mobile / 30fps desktop
    let lastShotId = '';

    const tick = (now: number) => {
      const proj = projectRef.current;
      const dt = Math.min(0.25, (now - lastFrameTsRef.current) / 1000);
      lastFrameTsRef.current = now;
      let next = timeRef.current + dt;
      let stoppedAtEnd = false;

      if (next >= proj.duration) {
        if (loop) {
          next = 0;
          startAudioPlayback(0);
        } else {
          next = proj.duration;
          stoppedAtEnd = true;
        }
      }

      timeRef.current = next;

      if (stoppedAtEnd || now - lastPaintTsRef.current >= minFrameIntervalMs) {
        lastPaintTsRef.current = now;
        const projAspect = proj.aspectRatio ?? '9:16';
        const rendered = renderProjectFrame(proj, next, {
          fastPreview: true,
          aspectRatio: projAspect,
        });
        if (svgRef.current) {
          svgRef.current.innerHTML = rendered.svgInner;
        }
        if (labelRef.current) {
          labelRef.current.textContent = rendered.label || '';
          labelRef.current.style.display = rendered.label ? 'block' : 'none';
        }
        if (timecodeRef.current) {
          timecodeRef.current.textContent = `${formatTimecode(next)} / ${formatTimecode(proj.duration)}`;
        }
        if (scrubberRef.current) {
          scrubberRef.current.value = String(next);
        }
        if (rendered.activeShot.id !== lastShotId) {
          lastShotId = rendered.activeShot.id;
          setPlayingShotId(lastShotId);
        }
      }

      if (stoppedAtEnd) {
        setIsPlaying(false);
        onTimeChangeRef.current(next);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAudioNodes();
    };
  }, [isPlaying, loop, muted, isMobileDevice, project.duration, sfxSamples, voiceAudioBase64]);

  const aspectRatio = project.aspectRatio ?? '9:16';
  const isWide = aspectRatio === '16:9';

  const frame = useMemo(
    () => renderProjectFrame(project, currentTime, { fastPreview: isMobileDevice, aspectRatio }),
    [project, currentTime, isMobileDevice, aspectRatio]
  );

  // Keep SVG, label, and scrubber synchronized when paused/scrubbed/edited
  useEffect(() => {
    if (isPlaying) return;
    if (svgRef.current) {
      svgRef.current.innerHTML = frame.svgInner;
    }
    if (labelRef.current) {
      labelRef.current.textContent = frame.label || '';
      labelRef.current.style.display = frame.label ? 'block' : 'none';
    }
    if (scrubberRef.current) {
      scrubberRef.current.value = String(currentTime);
    }
  }, [frame.svgInner, frame.label, currentTime, isPlaying]);

  const activeCamera = useMemo(() => {
    const sh = frame.activeShot;
    const dur = Math.max(0.05, sh.end - sh.start);
    const lt = clamp(currentTime - sh.start, 0, dur);
    const k = span(lt, 0, dur, lin);
    return camLerp(sh.camStart, sh.camEnd, k);
  }, [frame.activeShot, currentTime]);

  const dispatchStageDrag = (clientX: number, clientY: number) => {
    if (dragTarget === 'none' || !onStageWorldDrag || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const worldPt = stagePointToWorldPoint(clientX, clientY, rect, activeCamera, aspectRatio);
    onStageWorldDrag(dragTarget, worldPt.x, worldPt.y);
  };

  const pauseAndSyncTime = () => {
    if (isPlaying) {
      setIsPlaying(false);
      onTimeChange(timeRef.current);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseAndSyncTime();
      return;
    }
    if (currentTime >= project.duration - 0.05) {
      timeRef.current = 0;
      onTimeChange(0);
    } else {
      timeRef.current = currentTime;
    }
    setIsPlaying(true);
  };

  const stepFrame = (delta: number) => {
    const baseTime = isPlaying ? timeRef.current : currentTime;
    setIsPlaying(false);
    const next = Math.max(0, Math.min(project.duration, baseTime + delta / 30));
    timeRef.current = next;
    onTimeChange(next);
  };

  const highlightedShotId = isPlaying && playingShotId ? playingShotId : frame.activeShot.id;

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* 9:16 Phone Stage Container (1080x1920 virtual space scaled via SVG viewBox) */}
      <div
        ref={stageRef}
        data-testid="reel-stage"
        data-playing={isPlaying ? 'true' : 'false'}
        onPointerDown={(e) => {
          if (dragTarget === 'none' || !onStageWorldDrag) return;
          e.preventDefault();
          pauseAndSyncTime();
          setIsDraggingStage(true);
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          dispatchStageDrag(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!isDraggingStage || dragTarget === 'none') return;
          dispatchStageDrag(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (!isDraggingStage) return;
          setIsDraggingStage(false);
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerCancel={() => setIsDraggingStage(false)}
        style={{ transform: 'translateZ(0)' }}
        className={`relative w-full overflow-hidden rounded-2xl border bg-[#0b0d12] shadow-2xl select-none touch-none will-change-transform ${
          isWide ? 'max-w-[560px] aspect-video' : 'max-w-[330px] aspect-[9/16]'
        } ${
          dragTarget !== 'none'
            ? `border-amber-400/70 ring-2 ring-amber-400/30 ${
                isDraggingStage ? 'cursor-grabbing' : 'cursor-grab'
              }`
            : 'border-white/15'
        }`}
      >
        <svg
          ref={svgRef}
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox={isWide ? '0 0 1920 1080' : '0 0 1080 1920'}
          preserveAspectRatio="xMidYMid slice"
        />

        {/* Exact Black Alexandria 800 Label Pill */}
        <div
          ref={labelRef}
          className="pointer-events-none"
          style={{
            display: frame.label ? 'block' : 'none',
            position: 'absolute',
            top: isWide ? '3.4%' : '4.5%',
            left: '50%',
            transform: 'translateX(-50%)',
            direction: 'rtl',
            fontFamily: 'Alexandria, sans-serif',
            fontWeight: 800,
            fontSize: isWide ? 'clamp(11px, 1.35vw, 15px)' : 'clamp(13px, 1.8vw, 19px)',
            lineHeight: 1.1,
            color: '#ffffff',
            background: '#0d0d0d',
            padding: isWide ? '5px 12px 6px' : '7px 14px 9px',
            borderRadius: isWide ? '7px' : '9px',
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
          }}
        >
          {frame.label}
        </div>
      </div>

      {/* Interactive Stage Drag Mode Bar */}
      {onStageWorldDrag && (
        <div
          className={`w-full ${
            isWide ? 'max-w-[560px]' : 'max-w-[330px]'
          } rounded-xl border border-white/10 bg-[#12151E] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]`}
        >
          <span className="inline-flex items-center gap-1 font-bold text-slate-300">
            <Move className="h-3.5 w-3.5 text-amber-400" />
            تحريك على الشاشة:
          </span>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'none', label: 'إيقاف' },
                { id: 'actor', label: 'الشخصية' },
                { id: 'element', label: 'العنصر' },
                { id: 'light', label: 'الإضاءة' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-label={`وضع التحريك: ${opt.label}`}
                aria-pressed={dragTarget === opt.id}
                onClick={() => setDragTarget(opt.id)}
                className={`rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  dragTarget === opt.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-[#0B0D12] text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Transport & Timeline Scrubber */}
      <div
        className={`w-full ${
          isWide ? 'max-w-[560px]' : 'max-w-[330px]'
        } rounded-xl border border-white/10 bg-[#12151E] p-3 sm:p-3.5 space-y-2.5 sm:space-y-3`}
      >
        {/* Shot markers bar */}
        <div className="relative h-2 w-full rounded-full bg-[#0B0D12] overflow-hidden flex">
          {project.shots.map((sh) => {
            const widthPct = ((sh.end - sh.start) / Math.max(0.1, project.duration)) * 100;
            const isCurrent = sh.id === highlightedShotId;
            return (
              <button
                key={sh.id}
                type="button"
                title={`لقطة ${sh.index}: ${sh.label}`}
                aria-label={`الانتقال إلى لقطة ${sh.index}`}
                onClick={() => {
                  setIsPlaying(false);
                  timeRef.current = sh.start;
                  onSelectShot(sh.id);
                  onTimeChange(sh.start);
                }}
                style={{ width: `${widthPct}%` }}
                className={`h-full border-l border-[#0B0D12] transition-colors cursor-pointer ${
                  isCurrent ? 'bg-amber-500' : 'bg-slate-700 hover:bg-slate-500'
                }`}
              />
            );
          })}
        </div>

        {/* Range Scrubber */}
        <input
          ref={scrubberRef}
          type="range"
          min={0}
          max={project.duration}
          step={0.04}
          aria-label="شريط الزمن"
          defaultValue={currentTime}
          onChange={(e) => {
            const val = Number(e.target.value);
            setIsPlaying(false);
            timeRef.current = val;
            onTimeChange(val);
          }}
          className="w-full accent-amber-500 cursor-pointer"
        />

        {/* Controls */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              onClick={togglePlay}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              aria-label="إرجاع للبداية"
              onClick={() => {
                setIsPlaying(false);
                timeRef.current = 0;
                onTimeChange(0);
              }}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              aria-label="فريم سابق"
              onClick={() => stepFrame(-1)}
              className="flex h-8 w-7 sm:h-9 sm:w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 hover:text-white cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="فريم تالي"
              onClick={() => stepFrame(1)}
              className="flex h-8 w-7 sm:h-9 sm:w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 hover:text-white cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
          </div>

          <span
            ref={timecodeRef}
            dir="ltr"
            className="text-[10px] sm:text-[11px] font-mono tabular-nums whitespace-nowrap text-slate-300"
          >
            {formatTimecode(currentTime)} / {formatTimecode(project.duration)}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={loop ? 'تعطيل التكرار' : 'تفعيل التكرار'}
              aria-pressed={loop}
              onClick={() => setLoop((v) => !v)}
              className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                loop
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                  : 'border-white/10 bg-[#0B0D12] text-slate-400'
              }`}
            >
              <Repeat className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              onClick={() => setMuted((v) => !v)}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 hover:text-white cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-400" /> : <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            pauseAndSyncTime();
            onOpenStills();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0B0D12] py-2 text-xs font-semibold text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
        >
          <Images className="h-3.5 w-3.5" />
          فحص لقطات الجودة (Contact Sheet)
        </button>
      </div>
    </div>
  );
};
