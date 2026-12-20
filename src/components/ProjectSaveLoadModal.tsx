import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Upload, X } from 'lucide-react';
import type { ReelProject } from '../types/stickman';
import {
  parseProjectFromText,
  serializeProjectToText,
  type SerializedProjectResult,
} from '../engine/projectOps';

interface ProjectSaveLoadModalProps {
  open: boolean;
  initialTab: 'save' | 'load';
  project: ReelProject;
  voiceAudioBase64: string | null;
  voiceDuration: number | null;
  onClose: () => void;
  onLoadProject: (result: SerializedProjectResult) => void;
}

export const ProjectSaveLoadModal: React.FC<ProjectSaveLoadModalProps> = ({
  open,
  initialTab,
  project,
  voiceAudioBase64,
  voiceDuration,
  onClose,
  onLoadProject,
}) => {
  const [tab, setTab] = useState<'save' | 'load'>(initialTab);
  const [includeVoiceAudio, setIncludeVoiceAudio] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loadText, setLoadText] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setLoadError(null);
      setCopied(false);
    }
  }, [open, initialTab]);

  const exportedText = useMemo(() => {
    if (!open) return '';
    return serializeProjectToText(project, {
      includeVoiceAudio,
      voiceAudioBase64,
      voiceDuration,
    });
  }, [open, project, includeVoiceAudio, voiceAudioBase64, voiceDuration]);

  if (!open) return null;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(exportedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback selection copy ignored if clipboard blocked
    }
  };

  const handleDownloadTxt = () => {
    const safeSlug = (project.title || 'stickman-project')
      .trim()
      .replace(/[^\w\u0600-\u06FF-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'stickman-project';
    const blob = new Blob([exportedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadError(null);
    try {
      const text = await file.text();
      setLoadText(text);
    } catch {
      setLoadError('تعذر قراءة الملف المختار.');
    }
  };

  const handleSubmitLoad = () => {
    setLoadError(null);
    try {
      const result = parseProjectFromText(loadText);
      onLoadProject(result);
      setLoadText('');
      onClose();
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'تعذر فهم النص وتحميل المشروع.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="حفظ وتحميل المشروع"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#12151E] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-extrabold text-slate-100">
                حفظ وتحميل المشروع كنص (.txt)
              </h2>
              <p className="text-xs text-slate-400">
                احفظ مشروعك كملف نصي نزله على جهازك، أو الصق النص لاحقاً لتحميله فوراً بكل مشاهده وأزمنته.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="إغلاق نافذة الحفظ والتحميل"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-[#0B0D12] p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="خيارات الحفظ والتحميل"
          className="grid grid-cols-2 gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] p-1 text-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'save'}
            onClick={() => setTab('save')}
            className={`rounded-md px-3 py-2 font-bold transition-colors cursor-pointer ${
              tab === 'save'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            حفظ وتنزيل نص المشروع
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'load'}
            onClick={() => {
              setTab('load');
              setLoadError(null);
            }}
            className={`rounded-md px-3 py-2 font-bold transition-colors cursor-pointer ${
              tab === 'load'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            تحميل مشروع من نص
          </button>
        </div>

        {tab === 'save' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                المشروع: <strong className="text-amber-300">{project.title}</strong> ({project.shots.length} لقطة · {project.duration.toFixed(1)} ث)
              </span>
              {voiceAudioBase64 && (
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={includeVoiceAudio}
                    onChange={(e) => setIncludeVoiceAudio(e.target.checked)}
                    className="accent-amber-500"
                  />
                  تضمين ملف الصوت داخل النص
                </label>
              )}
            </div>

            <textarea
              readOnly
              dir="ltr"
              aria-label="نص المشروع المحفوظ"
              value={exportedText}
              rows={11}
              className="w-full rounded-xl border border-white/10 bg-[#0B0D12] p-3 font-mono text-[11px] leading-relaxed text-slate-200 focus:border-amber-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                تنزيل ملف نصي (.txt)
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0D12] px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-white/30 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? 'تم نسخ النص!' : 'نسخ النص'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300">
                الصق النص المحفوظ بالأسفل أو اختر ملف (.txt) ليتم فهمه وتحميل المشروع:
              </span>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0D12] px-3 py-1.5 font-semibold text-amber-300 hover:border-amber-500/40 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                اختيار ملف (.txt)
                <input
                  type="file"
                  accept=".txt,.json,text/plain"
                  aria-label="اختيار ملف نصي للمشروع"
                  onChange={handleFilePick}
                  className="sr-only"
                />
              </label>
            </div>

            <textarea
              dir="ltr"
              aria-label="ألصق نص المشروع هنا"
              placeholder="=== STICKMAN REEL PROJECT v1 === ..."
              value={loadText}
              onChange={(e) => {
                setLoadText(e.target.value);
                if (loadError) setLoadError(null);
              }}
              rows={11}
              className="w-full rounded-xl border border-white/10 bg-[#0B0D12] p-3 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
            />

            {loadError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
              >
                {loadError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSubmitLoad}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                فهم وتحميل المشروع
              </button>

              {loadText && (
                <button
                  type="button"
                  onClick={() => {
                    setLoadText('');
                    setLoadError(null);
                  }}
                  className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  مسح النص
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
