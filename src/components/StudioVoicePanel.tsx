import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Upload, Sparkles, Volume2, Trash2 } from 'lucide-react';
import type { LineTiming, ReelProject } from '../types/stickman';
import { analyzeAudioInBrowser, base64AudioToObjectUrl } from '../engine/clientVoiceAnalyzer';
import { isFfmpegUnavailableError } from '../engine/exporter';
import { GEMINI_TTS_VOICES } from '../engine/geminiFallback';
import { postJsonWithProgress, type StreamProgressEvent } from '../engine/streamClient';

interface StudioVoicePanelProps {
  project: ReelProject;
  voiceAudioBase64: string | null;
  onVoiceAttached: (data: {
    wavBase64: string;
    duration: number;
    lines: LineTiming[];
    retimeToVoice: boolean;
  }) => void;
  onClearVoice: () => void;
  onUpdateProject: (updater: (prev: ReelProject) => ReelProject) => void;
}

export const StudioVoicePanel: React.FC<StudioVoicePanelProps> = ({
  project,
  voiceAudioBase64,
  onVoiceAttached,
  onClearVoice,
  onUpdateProject,
}) => {
  const [ttsText, setTtsText] = useState<string>(() => {
    const shotLines = project.shots
      .map((s) => s.voiceLine?.trim() || s.actionSummary?.trim() || s.label?.trim() || '')
      .filter(Boolean);
    return project.voiceScript?.plainText || shotLines.join('\n');
  });
  const [ttsVoice, setTtsVoice] = useState<string>('Kore');
  const [retimeToVoice, setRetimeToVoice] = useState(true);
  const [busy, setBusy] = useState(false);
  const [ttsProgress, setTtsProgress] = useState<StreamProgressEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioObjectUrl, setAudioObjectUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!voiceAudioBase64) {
      setAudioObjectUrl(null);
      return;
    }
    const url = base64AudioToObjectUrl(voiceAudioBase64, 'audio/wav');
    setAudioObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [voiceAudioBase64]);

  const getLines = () =>
    ttsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  const analyzeAndAttach = async (audioBase64: string, mimeType: string) => {
    const lines = getLines();
    const resp = await fetch('/api/analyze-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audioBase64,
        mimeType,
        lines,
      }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      code?: string;
      error?: string;
      wavBase64?: string;
      duration?: number;
      lines?: LineTiming[];
    };
    if (!resp.ok) {
      if (isFfmpegUnavailableError(resp.status, data)) {
        const local = await analyzeAudioInBrowser(audioBase64, lines);
        onVoiceAttached({
          wavBase64: local.wavBase64,
          duration: local.duration,
          lines: local.lines,
          retimeToVoice,
        });
        return;
      }
      throw new Error(data.error || 'فشل تحليل الصوت.');
    }
    onVoiceAttached({
      wavBase64: data.wavBase64!,
      duration: data.duration!,
      lines: data.lines || [],
      retimeToVoice,
    });
  };

  const handleGenerateTts = async () => {
    if (!ttsText.trim()) {
      setError('اكتب جمل التعليق الصوتي أولاً.');
      return;
    }
    setBusy(true);
    setError(null);
    setTtsProgress({ phase: 'tts', current: 0, total: 1, percent: 5, message: 'جاري تجهيز المقاطع الصوتية...' });
    try {
      const data = await postJsonWithProgress(
        '/api/tts',
        {
          text: ttsText,
          voiceName: ttsVoice,
        },
        'تعذر توليد الصوت بـ Gemini TTS.',
        {
          timeoutMs: 300_000,
          onProgress: setTtsProgress,
        }
      );
      const audioBase64 = String(data.audioBase64 || '');
      if (
        typeof data.duration === 'number' &&
        data.duration > 0 &&
        Array.isArray(data.lineTimings) &&
        data.lineTimings.length > 0
      ) {
        onVoiceAttached({
          wavBase64: audioBase64,
          duration: data.duration,
          lines: data.lineTimings as LineTiming[],
          retimeToVoice,
        });
      } else {
        await analyzeAndAttach(audioBase64, 'audio/wav');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء توليد الصوت.');
    } finally {
      setBusy(false);
      setTtsProgress(null);
    }
  };

  const toggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        setBusy(true);
        try {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('تعذر قراءة التسجيل.'));
            reader.readAsDataURL(blob);
          });
          await analyzeAndAttach(base64, blob.type);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'فشل تحليل التسجيل.');
        } finally {
          setBusy(false);
        }
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setIsRecording(true);
    } catch {
      setError('تعذر الوصول إلى الميكروفون. تأكد من السماح للمتصفح باستخدامه.');
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الملف الصوتي.'));
        reader.readAsDataURL(file);
      });
      await analyzeAndAttach(base64, file.type || 'audio/wav');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الملف الصوتي.');
    } finally {
      setBusy(false);
    }
  };

  const applyLinesToShots = () => {
    const lines = getLines();
    onUpdateProject((prev) => ({
      ...prev,
      mode: lines.length > 0 ? 'voiceover' : prev.mode,
      shots: prev.shots.map((sh, idx) => ({
        ...sh,
        voiceLine: lines[idx] ?? sh.voiceLine,
      })),
    }));
  };

  return (
    <section className="rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100">استوديو الصوت والتعليق داخل المشهد</h3>
          <p className="text-xs text-slate-400">
            اكتب سطور التعليق الصوتي (سطر لكل لقطة) وولّد الصوت بـ Gemini TTS أو سجّله مباشرة أو ارفع ملفك.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={retimeToVoice}
              onChange={(e) => setRetimeToVoice(e.target.checked)}
              className="accent-amber-500"
            />
            مزامنة توقيت اللقطات تلقائياً مع الصوت
          </label>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="studio-voice-script" className="font-semibold text-slate-300">
            نص التعليق الصوتي (سطر لكل لقطة):
          </label>
          <button
            type="button"
            onClick={applyLinesToShots}
            className="text-amber-400 hover:underline font-semibold cursor-pointer"
          >
            ربط السطور باللقطات
          </button>
        </div>
        <textarea
          id="studio-voice-script"
          rows={4}
          value={ttsText}
          onChange={(e) => setTtsText(e.target.value)}
          placeholder="اكتب هنا كلام التعليق الصوتي بالعامية المصرية..."
          className="w-full rounded-lg border border-white/10 bg-[#0B0D12] p-3 text-xs leading-6 text-slate-100 focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] p-1">
          <select
            aria-label="صوت Gemini TTS داخل الاستوديو"
            value={ttsVoice}
            onChange={(e) => setTtsVoice(e.target.value)}
            className="bg-transparent px-2 py-1 text-xs text-slate-200 focus:outline-none"
          >
            {GEMINI_TTS_VOICES.map((v) => (
              <option key={v.value} value={v.value} className="bg-[#12151E]">
                {v.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={handleGenerateTts}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {busy ? 'جاري التجهيز...' : 'توليد صوت ذكي'}
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={toggleRecording}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
            isRecording
              ? 'border-red-500 bg-red-600 text-white'
              : 'border-white/15 bg-[#0B0D12] text-slate-200 hover:border-white/30'
          }`}
        >
          {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          {isRecording ? 'إيقاف التسجيل' : 'تسجيل مايك'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleUploadFile}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0D12] px-3 py-2 text-xs font-bold text-slate-200 hover:border-white/30 cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          رفع صوت
        </button>

        {voiceAudioBase64 && (
          <button
            type="button"
            onClick={onClearVoice}
            className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-950/30 px-2.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/60 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            إزالة الصوت
          </button>
        )}
      </div>

      {busy && ttsProgress && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-amber-500/30 bg-[#0B0D12] px-3 py-2 space-y-1"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-300">{ttsProgress.message}</span>
            <span className="font-mono tabular-nums text-amber-400 font-bold">{ttsProgress.percent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${Math.max(5, Math.min(100, ttsProgress.percent))}%` }}
            />
          </div>
        </div>
      )}

      {voiceAudioBase64 && (
        <div className="flex items-center gap-3 border-t border-white/10 pt-3">
          <Volume2 className="h-4 w-4 text-amber-400 shrink-0" />
          <audio
            controls
            className="w-full h-9"
            src={audioObjectUrl || undefined}
          />
        </div>
      )}
    </section>
  );
};
