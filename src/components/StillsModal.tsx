import React, { useEffect, useState } from 'react';
import { X, Download, Loader2, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import { renderProjectFrame } from '../engine/stickEngine';
import type { ExportProgress } from '../engine/exporter';
import type { AspectRatio, ReelProject } from '../types/stickman';

interface StillsModalProps {
  open: boolean;
  project: ReelProject;
  onClose: () => void;
  onJumpToTime: (t: number) => void;
}

const STILLS_PAGE_SIZE = 24;

export const StillsModal: React.FC<StillsModalProps> = ({
  open,
  project,
  onClose,
  onJumpToTime,
}) => {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [open, project.shots.length]);

  if (!open) return null;

  const aspectRatio = project.aspectRatio ?? '9:16';
  const isWide = aspectRatio === '16:9';
  const totalPages = Math.max(1, Math.ceil(project.shots.length / STILLS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleShots = project.shots.slice(
    safePage * STILLS_PAGE_SIZE,
    (safePage + 1) * STILLS_PAGE_SIZE
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="فحص لقطات الجودة"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#12151E] p-6 pb-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-100">
              لقطات فحص الجودة (Contact Sheet)
            </h2>
            <p className="text-xs text-slate-400">
              منتصف كل لقطة للتأكد من وضوح الشخصية والإضاءة وعدم تداخل اللافتة العلوية ({project.shots.length} لقطة).
            </p>
          </div>
          <div className="flex items-center gap-2">
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-1 text-xs text-slate-300">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  aria-label="الصفحة السابقة"
                  className="p-1 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono tabular-nums px-1">
                  {safePage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  aria-label="الصفحة التالية"
                  className="p-1 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <button
              type="button"
              aria-label="إغلاق"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-[#0B0D12] p-2 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={`grid gap-3 ${
            isWide
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
              : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5'
          }`}
        >
          {visibleShots.map((sh) => {
            const midTime = (sh.start + sh.end) / 2;
            const frame = renderProjectFrame(project, midTime, {
              fastExport: true,
              aspectRatio,
            });
            return (
              <button
                key={sh.id}
                type="button"
                onClick={() => {
                  onJumpToTime(midTime);
                  onClose();
                }}
                className="group text-right space-y-1.5 cursor-pointer"
              >
                <div
                  className={`relative w-full overflow-hidden rounded-lg border border-white/15 bg-[#0b0d12] group-hover:border-amber-500 transition-colors ${
                    isWide ? 'aspect-video' : 'aspect-[9/16]'
                  }`}
                >
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox={isWide ? '0 0 1920 1080' : '0 0 1080 1920'}
                    dangerouslySetInnerHTML={{ __html: frame.svgInner }}
                  />
                  {frame.label && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '7.8%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontFamily: 'Alexandria, sans-serif',
                        fontWeight: 800,
                        fontSize: '10px',
                        color: '#fff',
                        background: '#0d0d0d',
                        padding: '3px 7px',
                        borderRadius: '5px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {frame.label}
                    </div>
                  )}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-400">
                  #{sh.index} · {midTime.toFixed(1)}s · {sh.framing}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ExportModalProps {
  open: boolean;
  aspectRatio?: AspectRatio;
  progress: ExportProgress | null;
  downloadUrl: string | null;
  downloadFilename?: string;
  errorMessage: string | null;
  onClose: () => void;
  onCancel?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  aspectRatio = '9:16',
  progress,
  downloadUrl,
  downloadFilename = 'stickman-reel.mp4',
  errorMessage,
  onClose,
  onCancel,
}) => {
  if (!open) return null;

  const pct =
    progress && progress.total > 0
      ? Math.round((progress.current / progress.total) * 100)
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تصدير فيديو MP4"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12151E] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-100">
            تصدير الفيديو {aspectRatio === '16:9' ? '16:9' : '9:16'}
          </h2>
          <button
            type="button"
            aria-label="إغلاق نافذة التصدير"
            onClick={() => {
              if (!downloadUrl && !errorMessage) onCancel?.();
              onClose();
            }}
            className="rounded-lg border border-white/10 bg-[#0B0D12] p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorMessage ? (
          <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-xs text-red-200">
            {errorMessage}
          </div>
        ) : downloadUrl ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
              <CheckCircle2 className="h-5 w-5" />
              تم تجهيز الفيديو بنجاح!
            </div>
            <a
              href={downloadUrl}
              download={downloadFilename}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
            >
              <Download className="h-4 w-4" />
              تحميل الفيديو ({downloadFilename.endsWith('.webm') ? 'WebM' : 'MP4'})
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-amber-400 shrink-0" />
                <span>
                  {progress?.phase === 'encoding'
                    ? 'جاري دمج الصوت والترميز بـ FFmpeg...'
                    : progress?.phase === 'browser_encoding'
                      ? `جاري الترميز المباشر (${progress?.current ?? 0} / ${progress?.total ?? 0})...`
                      : progress?.phase === 'uploading'
                        ? `جاري رفع الإطارات (${progress?.current ?? 0} / ${progress?.total ?? 0})...`
                        : `جاري رسم ورفع الإطارات (${progress?.current ?? 0} / ${progress?.total ?? 0})...`}
                </span>
              </div>
              <span className="font-mono tabular-nums text-amber-400 font-bold">{pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0D12]">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${progress?.phase === 'encoding' ? 100 : pct}%` }}
              />
            </div>
            {onCancel && (
              <button
                type="button"
                onClick={() => {
                  onCancel();
                  onClose();
                }}
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] py-2 text-xs font-semibold text-slate-300 hover:border-red-500/40 hover:text-red-300 cursor-pointer"
              >
                إلغاء التصدير
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
