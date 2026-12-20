import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Mic, Square, Upload, Sparkles, ArrowLeft, Volume2 } from 'lucide-react';
import type { LineTiming, VoiceoverScript } from '../types/stickman';
import { analyzeAudioInBrowser, base64AudioToObjectUrl } from '../engine/clientVoiceAnalyzer';
import { isFfmpegUnavailableError } from '../engine/exporter';
import { GEMINI_TTS_VOICES } from '../engine/geminiFallback';
import { formatDurationLabel } from '../engine/timing';
import { postJsonWithProgress, type StreamProgressEvent } from '../engine/streamClient';

interface VoiceoverStudioProps {
  ideaTitle: string;
  targetDuration: number;
  script: VoiceoverScript;
  voiceAudioBase64: string | null;
  voiceDuration: number | null;
  lineTimings: LineTiming[];
  isLoading: boolean;
  loadingProgress?: StreamProgressEvent | null;
  errorMessage: string | null;
  onUpdateScript: (next: VoiceoverScript) => void;
  onVoiceAnalyzed: (data: {
    wavBase64: string;
    duration: number;
    lines: LineTiming[];
  }) => void;
  onBuildVideoOnVoice: () => void;
}

export const VoiceoverStudio: React.FC<VoiceoverStudioProps> = ({
  ideaTitle,
  targetDuration,
  script,
  voiceAudioBase64,
  voiceDuration,
  lineTimings,
  isLoading,
  loadingProgress,
  errorMessage,
  onUpdateScript,
  onVoiceAnalyzed,
  onBuildVideoOnVoice,
}) => {
  const [copiedPlain, setCopiedPlain] = useState(false);
  const [copiedTts, setCopiedTts] = useState(false);
  const [ttsVoice, setTtsVoice] = useState<string>('Kore');
  const [busyVoice, setBusyVoice] = useState(false);
  const [ttsProgress, setTtsProgress] = useState<StreamProgressEvent | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showAllTimings, setShowAllTimings] = useState(false);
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

  const copyText = async (txt: string, which: 'plain' | 'tts') => {
    try {
      await navigator.clipboard.writeText(txt);
      if (which === 'plain') {
        setCopiedPlain(true);
        setTimeout(() => setCopiedPlain(false), 1800);
      } else {
        setCopiedTts(true);
        setTimeout(() => setCopiedTts(false), 1800);
      }
    } catch {
      setVoiceError('تعذر النسخ التلقائي — حدد النص وانسخه يدوياً.');
    }
  };

  const analyzeAudioBase64 = async (audioBase64: string, mimeType: string) => {
    const resp = await fetch('/api/analyze-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audioBase64,
        mimeType,
        lines: script.lines,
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
        const local = await analyzeAudioInBrowser(audioBase64, script.lines);
        onVoiceAnalyzed({
          wavBase64: local.wavBase64,
          duration: local.duration,
          lines: local.lines,
        });
        return;
      }
      throw new Error(data.error || 'فشل تحليل الصوت.');
    }
    onVoiceAnalyzed({
      wavBase64: data.wavBase64!,
      duration: data.duration!,
      lines: data.lines || [],
    });
  };

  const handleGenerateTts = async () => {
    setBusyVoice(true);
    setVoiceError(null);
    setTtsProgress({ phase: 'tts', current: 0, total: 1, percent: 5, message: 'جاري تجهيز المقاطع الصوتية...' });
    try {
      const data = await postJsonWithProgress(
        '/api/tts',
        {
          text: script.plainText,
          voiceName: ttsVoice,
        },
        'فشل توليد الصوت.',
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
        onVoiceAnalyzed({
          wavBase64: audioBase64,
          duration: data.duration,
          lines: data.lineTimings as LineTiming[],
        });
      } else {
        await analyzeAudioBase64(audioBase64, 'audio/wav');
      }
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'حدث خطأ أثناء توليد الصوت.');
    } finally {
      setBusyVoice(false);
      setTtsProgress(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyVoice(true);
    setVoiceError(null);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الملف الصوتي.'));
        reader.readAsDataURL(file);
      });
      await analyzeAudioBase64(base64, file.type || 'audio/wav');
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'فشل معالجة الملف الصوتي.');
    } finally {
      setBusyVoice(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    setVoiceError(null);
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
        setBusyVoice(true);
        try {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('فشل قراءة التسجيل.'));
            reader.readAsDataURL(blob);
          });
          await analyzeAudioBase64(base64, blob.type);
        } catch (err) {
          setVoiceError(err instanceof Error ? err.message : 'فشل تحليل التسجيل.');
        } finally {
          setBusyVoice(false);
        }
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setIsRecording(true);
    } catch {
      setVoiceError('تعذر الوصول إلى الميكروفون. تأكد من السماح للمتصفح باستخدامه.');
    }
  };

  const handlePlainChange = (val: string) => {
    const lines = val
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const words = val.trim().split(/\s+/).filter(Boolean).length;
    onUpdateScript({
      ...script,
      plainText: val,
      lines,
      wordCount: words,
      estimatedSeconds: Number((words / 2.4).toFixed(1)),
    });
  };

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-100">{ideaTitle}</h1>
          <p className="text-xs tabular-nums text-slate-400">
            المدة المتوقعة: حوالي {script.estimatedSeconds} ثانية ({script.wordCount} كلمة) · الهدف: {formatDurationLabel(targetDuration)}
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading || busyVoice}
          onClick={onBuildVideoOnVoice}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? 'جاري بناء اللقطات على الصوت...' : 'ابني الفيديو على الصوت ده'}
          <ArrowLeft className="h-4 w-4" />
        </button>
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-500/35 bg-[#12151E] px-4 py-3.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-bold text-amber-300">
              {loadingProgress?.message || 'جاري بناء اللقطات على الصوت...'}
            </span>
            <span className="font-mono tabular-nums text-amber-400 font-bold">
              {Math.max(4, Math.min(100, loadingProgress?.percent ?? 12))}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0D12]">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${Math.max(6, Math.min(100, loadingProgress?.percent ?? 15))}%` }}
            />
          </div>
        </div>
      )}

      {(errorMessage || voiceError) && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          {errorMessage || voiceError}
        </div>
      )}

      {/* Dual Script Versions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Version 1: Plain */}
        <section className="rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-100">
              1) النص الصوتي — نسخة عادية للنسخ
            </h2>
            <button
              type="button"
              onClick={() => copyText(script.plainText, 'plain')}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0D12] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
            >
              {copiedPlain ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedPlain ? 'اتنسخ' : 'نسخ'}
            </button>
          </div>
          <textarea
            aria-label="النص الصوتي العادي"
            rows={10}
            value={script.plainText}
            onChange={(e) => handlePlainChange(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#0B0D12] p-3.5 text-sm leading-7 text-slate-100 focus:border-amber-500 focus:outline-none"
          />
        </section>

        {/* Version 2: Google TTS with Emotions */}
        <section className="rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-100">
              2) النص الصوتي — نسخة TTS Google (مع الانفعالات)
            </h2>
            <button
              type="button"
              onClick={() => copyText(script.ttsText, 'tts')}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0D12] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
            >
              {copiedTts ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedTts ? 'اتنسخ' : 'نسخ'}
            </button>
          </div>
          <textarea
            aria-label="نسخة TTS Google مع الانفعالات"
            rows={10}
            value={script.ttsText}
            onChange={(e) => onUpdateScript({ ...script, ttsText: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-[#0B0D12] p-3.5 text-sm leading-7 text-amber-100/90 focus:border-amber-500 focus:outline-none"
          />
          <p className="text-xs text-slate-400">
            وسوم الانفعالات بتشتغل مع الأدوات اللي بتقرا إشارات الأداء. لو سمعت الأداة بتنطق الوسوم بصوت عالي، استخدم النسخة العادية.
          </p>
        </section>
      </div>

      {/* Audio Source Section */}
      <section className="rounded-xl border border-white/10 bg-[#12151E] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-100">
              جهّز الصوت (سجّله أو ارفعه أو ولّده)
            </h2>
            <p className="text-xs text-slate-400">
              أول ما الصوت يوصل، بنكتشف الوقفات بالملّي ثانية ونربط كل جملة بكادرها تلقائياً.
            </p>
          </div>

          {voiceDuration !== null && (
            <span className="text-xs font-mono tabular-nums text-amber-400 font-bold">
              مدة الصوت الفعلي: {voiceDuration} ث (طول الفيديو: {(voiceDuration + 0.6).toFixed(1)} ث)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Option 1: Gemini TTS */}
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B0D12] p-1.5">
            <select
              aria-label="اختيار صوت Gemini TTS"
              value={ttsVoice}
              onChange={(e) => setTtsVoice(e.target.value)}
              className="bg-transparent px-2 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none"
            >
              {GEMINI_TTS_VOICES.map((v) => (
                <option key={v.value} value={v.value} className="bg-[#12151E]">
                  {v.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busyVoice}
              onClick={handleGenerateTts}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {busyVoice ? 'جاري التوليد...' : 'توليد بـ Gemini TTS'}
            </button>
          </div>

          {/* Option 2: Record with Mic */}
          <button
            type="button"
            disabled={busyVoice}
            onClick={toggleRecording}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              isRecording
                ? 'border-red-500 bg-red-600 text-white'
                : 'border-white/15 bg-[#0B0D12] text-slate-200 hover:border-white/30'
            }`}
          >
            {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {isRecording ? 'إيقاف التسجيل' : 'تسجيل بالميكروفون'}
          </button>

          {/* Option 3: Upload Audio File */}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            type="button"
            disabled={busyVoice}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0D12] px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-white/30 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            رفع ملف صوتي (WAV / MP3)
          </button>
        </div>

        {busyVoice && ttsProgress && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-amber-500/30 bg-[#0B0D12] px-3.5 py-2.5 space-y-1.5"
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

        {/* Audio Player + Line Timings */}
        {voiceAudioBase64 && (
          <div className="space-y-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-amber-400 shrink-0" />
              <audio
                controls
                className="w-full h-10"
                src={audioObjectUrl || undefined}
              />
            </div>

            {lineTimings.length > 0 && (
              <div className="space-y-2.5">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-2 px-3 font-semibold">#</th>
                        <th className="py-2 px-3 font-semibold">البداية</th>
                        <th className="py-2 px-3 font-semibold">النهاية</th>
                        <th className="py-2 px-3 font-semibold">الجملة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(lineTimings.length > 40 && !showAllTimings
                        ? lineTimings.slice(0, 30)
                        : lineTimings
                      ).map((lt) => (
                        <tr key={lt.i} className="border-b border-white/5 text-slate-200">
                          <td className="py-2 px-3 font-mono tabular-nums text-amber-400">{lt.i}</td>
                          <td className="py-2 px-3 font-mono tabular-nums">{lt.start.toFixed(2)}s</td>
                          <td className="py-2 px-3 font-mono tabular-nums">{lt.end.toFixed(2)}s</td>
                          <td className="py-2 px-3">{lt.text}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {lineTimings.length > 40 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTimings((v) => !v)}
                    className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-500/40 cursor-pointer"
                  >
                    {showAllTimings
                      ? 'طي القائمة (عرض أول 30 جملة فقط)'
                      : `عرض كل الجمل (${lineTimings.length})`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};
