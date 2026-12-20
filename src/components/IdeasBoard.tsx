import React, { useState } from 'react';
import { RefreshCw, ArrowLeft, Combine, PenLine, Shuffle } from 'lucide-react';
import type { ReelMode, VoiceoverIdea, WordlessIdea } from '../types/stickman';
import { getSetLabel } from '../engine/sceneRules';
import { formatDurationLabel } from '../engine/timing';
import { PROP_CATALOG, SCENE_PREFAB_CATALOG } from '../engine/catalog';
import type { StreamProgressEvent } from '../engine/streamClient';

const formatPropLabel = (val: string) =>
  PROP_CATALOG.find((p) => p.value === val)?.label || val;
const formatPrefabLabel = (val: string) =>
  SCENE_PREFAB_CATALOG.find((e) => e.value === val)?.label || val;

interface IdeasBoardProps {
  mode: ReelMode;
  duration: number;
  wordlessIdeas: WordlessIdea[];
  voiceoverIdeas: VoiceoverIdea[];
  isLoading: boolean;
  loadingProgress?: StreamProgressEvent | null;
  errorMessage: string | null;
  onRefreshIdeas: (mixHint?: string) => void;
  onShufflePresets: () => void;
  onSelectWordlessIdea: (idea: WordlessIdea) => void;
  onSelectVoiceoverIdea: (idea: VoiceoverIdea) => void;
  onSubmitCustomIdea: (title: string, details: string) => void;
}

export const IdeasBoard: React.FC<IdeasBoardProps> = ({
  mode,
  duration,
  wordlessIdeas,
  voiceoverIdeas,
  isLoading,
  loadingProgress,
  errorMessage,
  onRefreshIdeas,
  onShufflePresets,
  onSelectWordlessIdea,
  onSelectVoiceoverIdea,
  onSubmitCustomIdea,
}) => {
  const [mixA, setMixA] = useState('1');
  const [mixB, setMixB] = useState('2');
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDetails, setCustomDetails] = useState('');

  const handleMix = () => {
    const idxA = Math.max(0, Number.parseInt(mixA, 10) - 1);
    const idxB = Math.max(0, Number.parseInt(mixB, 10) - 1);
    if (mode === 'voiceover' && voiceoverIdeas[idxA] && voiceoverIdeas[idxB]) {
      onRefreshIdeas(
        `اخلط الفكرة رقم ${mixA} (${voiceoverIdeas[idxA].title}) مع الفكرة رقم ${mixB} (${voiceoverIdeas[idxB].title}) وهات أفكار جديدة مبنية على الدمج ده.`
      );
    } else if (mode === 'wordless' && wordlessIdeas[idxA] && wordlessIdeas[idxB]) {
      onRefreshIdeas(
        `اخلط الفكرة رقم ${mixA} (${wordlessIdeas[idxA].title}) مع الفكرة رقم ${mixB} (${wordlessIdeas[idxB].title}).`
      );
    }
  };

  const activeCount = mode === 'voiceover' ? voiceoverIdeas.length : wordlessIdeas.length;

  const REMIX_STYLES = [
    {
      label: 'عمالقة وأقزام',
      hint: 'ركّز هذه الدفعة على قصص العمالقة والأقزام وفروق الحجم الكوميدية والمطاردات بينهم.',
    },
    {
      label: 'بناء الأهرامات والفرعون',
      hint: 'ركّز على قصص بناء الأهرامات وقصر الفرعون وحيل العمال والمفاجآت التاريخية الكوميدية.',
    },
    {
      label: 'أميرة ووحش وتنين',
      hint: 'ركّز على قصص الأميرة والوحش والتنين والفارس والساحر بمفارقات كوميدية مبتكرة.',
    },
    {
      label: 'زمان ضد دلوقتي',
      hint: 'ركّز على مقارنات زمان ضد دلوقتي وبوابات الزمن والسفر عبر العصور.',
    },
    {
      label: 'بلوت تويست صادم',
      hint: 'اجعل كل فكرة مبنية على غموض وتصعيد وتويست غير متوقع تماماً في النهاية.',
    },
  ];

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-100">
            {mode === 'voiceover'
              ? `الـ ${voiceoverIdeas.length || 12} فكرة دي معمولة لفيديو ${formatDurationLabel(duration)} بتعليق صوتي`
              : `الـ ${wordlessIdeas.length || 10} أفكار دي معمولة لفيديو ${formatDurationLabel(duration)} من غير كلام`}
          </h1>
          <p className="text-xs text-slate-400">
            اختار فكرة عشان نبدأ إنتاجها فوراً، أو اخلط فكرتين أو اطلب بدائل بستايل مختلف.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#12151E] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-white/30 cursor-pointer"
          >
            <PenLine className="h-3.5 w-3.5" />
            فكرتك الخاصة
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onShufflePresets}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#12151E] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-500/40 hover:text-amber-300 disabled:opacity-50 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            تبديل أفكار جاهزة
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRefreshIdeas()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            {mode === 'voiceover' ? 'هات 12 تانيين' : 'هات 10 أفكار جديدة'}
          </button>
        </div>
      </div>

      {/* Mix Two Ideas + Quick Alternatives Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#12151E] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
          <Combine className="h-4 w-4 text-amber-400" />
          <span className="font-semibold">اخلط فكرتين:</span>
          <input
            type="number"
            min={1}
            max={Math.max(2, activeCount)}
            aria-label="رقم الفكرة الأولى"
            value={mixA}
            onChange={(e) => setMixA(e.target.value)}
            className="w-14 rounded border border-white/10 bg-[#0B0D12] px-2 py-1 text-center font-mono tabular-nums text-slate-100"
          />
          <span>و</span>
          <input
            type="number"
            min={1}
            max={Math.max(2, activeCount)}
            aria-label="رقم الفكرة الثانية"
            value={mixB}
            onChange={(e) => setMixB(e.target.value)}
            className="w-14 rounded border border-white/10 bg-[#0B0D12] px-2 py-1 text-center font-mono tabular-nums text-slate-100"
          />
          <button
            type="button"
            disabled={isLoading}
            onClick={handleMix}
            className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            ادمجهم
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400">بدائل سريعة:</span>
          {REMIX_STYLES.map((style) => (
            <button
              key={style.label}
              type="button"
              disabled={isLoading}
              onClick={() => onRefreshIdeas(style.hint)}
              className="rounded-md border border-white/10 bg-[#0B0D12] px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-amber-500/40 hover:text-amber-300 disabled:opacity-50 cursor-pointer"
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {customOpen && (
        <div className="rounded-xl border border-amber-500/30 bg-[#12151E] p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-100">اكتب فكرتك الخاصة</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              aria-label="عنوان الفكرة"
              placeholder="عنوان قصير للفكرة"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              aria-label="تفاصيل الفكرة"
              placeholder="احكي الموقف أو التويست في سطرين..."
              value={customDetails}
              onChange={(e) => setCustomDetails(e.target.value)}
              className="sm:col-span-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={isLoading || !customTitle.trim()}
            onClick={() => onSubmitCustomIdea(customTitle.trim(), customDetails.trim())}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
          >
            {mode === 'voiceover' ? 'اكتب السكريبت الصوتي للفكرة دي' : 'ابدأ إنتاج الفكرة دي'}
          </button>
        </div>
      )}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-500/35 bg-[#12151E] px-4 py-3.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-bold text-amber-300">
              {loadingProgress?.message || 'جاري التجهيز بالذكاء الاصطناعي...'}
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

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {/* Ideas Grid */}
      {mode === 'wordless' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wordlessIdeas.map((idea, idx) => (
            <article
              key={idea.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-4 hover:border-white/25 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-amber-400 font-bold">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{idea.format}</span>
                </div>
                <h2 className="text-base font-extrabold text-slate-100">{idea.title}</h2>
                <dl className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <div>
                    <dt className="inline font-bold text-slate-400">اللافتة: </dt>
                    <dd className="inline">{idea.labels.join(' ← ')}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">الهوك: </dt>
                    <dd className="inline">{idea.hook}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">التصعيد: </dt>
                    <dd className="inline">{idea.escalation}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">الضحكة: </dt>
                    <dd className="inline">{idea.punchline}</dd>
                  </div>
                </dl>
                {(idea.suggestedSet ||
                  (idea.suggestedCharacters && idea.suggestedCharacters.length > 0) ||
                  (idea.suggestedProps && idea.suggestedProps.length > 0) ||
                  (idea.suggestedElements && idea.suggestedElements.length > 0)) && (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                    {idea.suggestedSet && (
                      <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-slate-300">
                        المشهد: {getSetLabel(idea.suggestedSet)}
                      </span>
                    )}
                    {idea.suggestedCharacters && idea.suggestedCharacters.length > 0 && (
                      <span className="rounded bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-amber-300">
                        الشخصيات: {idea.suggestedCharacters.join(' + ')}
                      </span>
                    )}
                    {idea.suggestedProps && idea.suggestedProps.length > 0 && (
                      <span className="rounded bg-sky-500/10 border border-sky-500/25 px-2 py-0.5 text-sky-300">
                        الأدوات: {idea.suggestedProps.map(formatPropLabel).join('، ')}
                      </span>
                    )}
                    {idea.suggestedElements && idea.suggestedElements.length > 0 && (
                      <span className="rounded bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-emerald-300">
                        العناصر: {idea.suggestedElements.map(formatPrefabLabel).join('، ')}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSelectWordlessIdea(idea)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-50 transition-colors cursor-pointer"
              >
                اختار الفكرة وأنتج الفيديو
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {voiceoverIdeas.map((idea, idx) => (
            <article
              key={idea.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-4 hover:border-white/25 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-amber-400 font-bold">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{idea.genre}</span>
                </div>
                <h2 className="text-base font-extrabold text-slate-100">{idea.title}</h2>
                <dl className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <div>
                    <dt className="inline font-bold text-amber-300/90">الخطفة: </dt>
                    <dd className="inline">
                      {idea.hookImage} — «{idea.hookLine}»
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">الفكرة: </dt>
                    <dd className="inline">{idea.premise}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">التصعيد: </dt>
                    <dd className="inline">{idea.escalation}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">المفاجأة: </dt>
                    <dd className="inline">{idea.twist}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-400">الشخصيات والأماكن: </dt>
                    <dd className="inline">{idea.charactersAndPlaces}</dd>
                  </div>
                </dl>
                {(idea.suggestedSet ||
                  (idea.suggestedCharacters && idea.suggestedCharacters.length > 0) ||
                  (idea.suggestedProps && idea.suggestedProps.length > 0) ||
                  (idea.suggestedElements && idea.suggestedElements.length > 0)) && (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                    {idea.suggestedSet && (
                      <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-slate-300">
                        المشهد: {getSetLabel(idea.suggestedSet)}
                      </span>
                    )}
                    {idea.suggestedCharacters && idea.suggestedCharacters.length > 0 && (
                      <span className="rounded bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-amber-300">
                        الشخصيات: {idea.suggestedCharacters.join(' + ')}
                      </span>
                    )}
                    {idea.suggestedProps && idea.suggestedProps.length > 0 && (
                      <span className="rounded bg-sky-500/10 border border-sky-500/25 px-2 py-0.5 text-sky-300">
                        الأدوات: {idea.suggestedProps.map(formatPropLabel).join('، ')}
                      </span>
                    )}
                    {idea.suggestedElements && idea.suggestedElements.length > 0 && (
                      <span className="rounded bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-emerald-300">
                        العناصر: {idea.suggestedElements.map(formatPrefabLabel).join('، ')}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSelectVoiceoverIdea(idea)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-50 transition-colors cursor-pointer"
              >
                اكتب التعليق الصوتي للفكرة دي
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};
