import React from 'react';
import type { ReelMode, StudioStep } from '../types/stickman';

interface HeaderProps {
  activeStep: StudioStep;
  mode: ReelMode;
  canExport: boolean;
  onSelectStep: (step: StudioStep) => void;
  onOpenSaveLoad: (tab: 'save' | 'load') => void;
  onExportMp4: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeStep,
  mode,
  canExport,
  onSelectStep,
  onOpenSaveLoad,
  onExportMp4,
}) => {
  const navItems: Array<{ id: StudioStep; label: string; hidden?: boolean }> = [
    { id: 'start', label: 'البداية' },
    { id: 'ideas', label: 'الأفكار' },
    { id: 'voiceover', label: 'الصوت', hidden: mode === 'wordless' },
    { id: 'studio', label: 'الاستوديو' },
  ];

  return (
    <header className="w-full border-b border-white/10 bg-[#0B0D12]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-3 sm:py-3.5">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectStep('start')}
          className="text-base sm:text-lg font-extrabold tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors cursor-pointer"
        >
          ستيك مان ستوديو
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="خطوات الإنتاج"
          className="order-3 w-full flex items-center justify-center gap-6 border-t border-white/5 pt-2 sm:order-none sm:w-auto sm:border-0 sm:pt-0 overflow-x-auto"
        >
          {navItems
            .filter((item) => !item.hidden)
            .map((item) => {
              const isActive = activeStep === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStep(item.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-amber-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-2 sm:-bottom-3.5 h-0.5 bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
        </nav>

        {/* Zone 3: Save/Load + 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSaveLoad(activeStep === 'start' ? 'load' : 'save')}
            className="rounded-lg border border-white/15 bg-[#12151E] px-3 py-2 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
          >
            حفظ / تحميل نص
          </button>
          <button
            type="button"
            onClick={onExportMp4}
            disabled={!canExport}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 whitespace-nowrap shrink-0 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            تصدير MP4
          </button>
        </div>
      </div>
    </header>
  );
};
