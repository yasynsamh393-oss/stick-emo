import React, { useMemo, useState } from 'react';
import { Clapperboard, Mic, VolumeX, Sparkles, Play, Sliders, Upload, X, Search, Film, Monitor, Smartphone } from 'lucide-react';
import type { AspectRatio, IdeaConstraints, PropType, ReelMode, SetType, VideoFormat } from '../types/stickman';
import { formatDurationLabel } from '../engine/timing';
import type { StreamProgressEvent } from '../engine/streamClient';
import {
  CHARACTER_TEMPLATES,
  OUTFIT_CATALOG,
  POSE_CATALOG,
  PROP_CATALOG,
  SET_CATALOG,
  SFX_CATALOG,
  SYMPTOM_PRESETS,
} from '../engine/catalog';

interface StartSetupProps {
  duration: number;
  mode: ReelMode;
  videoFormat: VideoFormat;
  aspectRatio: AspectRatio;
  constraints: IdeaConstraints;
  isLoading: boolean;
  loadingProgress?: StreamProgressEvent | null;
  errorMessage: string | null;
  onChangeDuration: (sec: number) => void;
  onChangeMode: (mode: ReelMode) => void;
  onChangeVideoFormat: (fmt: VideoFormat) => void;
  onChangeAspectRatio: (ratio: AspectRatio) => void;
  onChangeConstraints: (next: IdeaConstraints) => void;
  onGenerateIdeas: () => void;
  onLoadPresetIdeas: () => void;
  onLoadDemoReel: (preset: 'wordless' | 'voiceover' | 'microbus' | 'epic') => void;
  onOpenFreeStudio: () => void;
  onOpenLoadFromText: () => void;
}

const CREATIVE_WORLDS: Array<{
  id: string;
  label: string;
  genre: string;
  topic: string;
  sets: SetType[];
  chars: string[];
}> = [
  {
    id: 'world-pyramids',
    label: 'بناء الأهرامات والفرعون',
    genre: 'تاريخ وخيال ملحمي',
    topic: 'سر بناء الهرم الأعظم وصراع العملاق والقزم والفرعون',
    sets: ['pyramid_construction', 'pharaoh_palace'],
    chars: ['pharaoh', 'pyramid_builder', 'giant', 'dwarf'],
  },
  {
    id: 'world-giants-dwarfs',
    label: 'العمالقة والأقزام',
    genre: 'مغامرة وفروق حجم',
    topic: 'تحدي بين عملاق ضخم وقزم ذكي في مملكة العمالقة وقرية الأقزام',
    sets: ['giants_kingdom', 'dwarf_village'],
    chars: ['giant', 'dwarf'],
  },
  {
    id: 'world-princess-dragon',
    label: 'الأميرة والتنين والوحش',
    genre: 'فانتازيا كوميدية',
    topic: 'أميرة ذكية وفارس شجاع في مواجهة التنين والوحش',
    sets: ['princess_tower', 'dragon_cavern'],
    chars: ['princess', 'knight', 'monster'],
  },
  {
    id: 'world-wizard-time',
    label: 'الساحر وبوابة الزمن',
    genre: 'سحر وخيال',
    topic: 'بوابة زمن تفتح بالغلط وتجمع أبطال عصور مختلفة',
    sets: ['enchanted_forest', 'treasure_vault'],
    chars: ['wizard', 'monster', 'pharaoh'],
  },
  {
    id: 'world-cairo',
    label: 'كوميديا الشارع المصري',
    genre: 'كوميديا يومية',
    topic: 'مواقف يومية مضحكة في المواصلات والقهوة والعيادة',
    sets: ['cairo_street', 'microbus_stop', 'ahwa_baladi'],
    chars: ['hero', 'driver', 'friend'],
  },
];

export const StartSetup: React.FC<StartSetupProps> = ({
  duration,
  mode,
  videoFormat,
  aspectRatio,
  constraints,
  isLoading,
  loadingProgress,
  errorMessage,
  onChangeDuration,
  onChangeMode,
  onChangeVideoFormat,
  onChangeAspectRatio,
  onChangeConstraints,
  onGenerateIdeas,
  onLoadPresetIdeas,
  onLoadDemoReel,
  onOpenFreeStudio,
  onOpenLoadFromText,
}) => {
  const [customDuration, setCustomDuration] = useState<string>(
    [30, 45, 60].includes(duration) ? '' : String(duration)
  );
  const [showConstraints, setShowConstraints] = useState(false);
  const [pickerTab, setPickerTab] = useState<'sets' | 'symptoms' | 'props' | 'characters'>('sets');
  const [pickerQuery, setPickerQuery] = useState('');
  const [setCategory, setSetCategory] = useState<string>('الكل');
  const [propCategory, setPropCategory] = useState<string>('الكل');

  const setCategories = useMemo(
    () => ['الكل', ...Array.from(new Set(SET_CATALOG.map((s) => s.category)))],
    []
  );
  const propCategories = useMemo(
    () => ['الكل', ...Array.from(new Set(PROP_CATALOG.filter((p) => p.value !== 'none').map((p) => p.category)))],
    []
  );

  const filteredSets = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return SET_CATALOG.filter((item) => {
      if (setCategory !== 'الكل' && item.category !== setCategory) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.value.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [pickerQuery, setCategory]);

  const filteredProps = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return PROP_CATALOG.filter((p) => {
      if (p.value === 'none') return false;
      if (propCategory !== 'الكل' && p.category !== propCategory) return false;
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.value.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [pickerQuery, propCategory]);

  const filteredSymptoms = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return SYMPTOM_PRESETS;
    return SYMPTOM_PRESETS.filter(
      (s) => s.label.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
    );
  }, [pickerQuery]);

  const filteredCharacters = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return CHARACTER_TEMPLATES;
    return CHARACTER_TEMPLATES.filter(
      (c) => c.label.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [pickerQuery]);

  const presetDurations =
    videoFormat === 'long'
      ? [
          { value: 150, label: '2.5 دقيقة' },
          { value: 180, label: '3 دقائق' },
          { value: 300, label: '5 دقائق' },
          { value: 480, label: '8 دقائق' },
          { value: 600, label: '10 دقائق' },
          { value: 900, label: '15 دقيقة' },
        ]
      : [
          { value: 15, label: '15 ثانية' },
          { value: 30, label: '30 ثانية' },
          { value: 45, label: '45 ثانية' },
          { value: 60, label: 'دقيقة' },
          { value: 90, label: 'دقيقة ونص' },
          { value: 120, label: 'دقيقتين' },
        ];

  const maxAllowedDur = videoFormat === 'long' ? 900 : 120;
  const minAllowedDur = 15;

  const handleCustomDuration = (val: string) => {
    setCustomDuration(val);
    const parsed = Number.parseInt(val, 10);
    if (Number.isFinite(parsed) && parsed >= minAllowedDur && parsed <= maxAllowedDur) {
      onChangeDuration(parsed);
    }
  };

  const toggleItem = <T extends string>(list: T[] | undefined, item: T): T[] => {
    const curr = list || [];
    return curr.includes(item) ? curr.filter((x) => x !== item) : [...curr, item];
  };

  const selectedSets = constraints.selectedSets || [];
  const selectedSymptoms = constraints.selectedSymptoms || [];
  const selectedProps = constraints.selectedProps || [];
  const selectedCharacters = constraints.selectedCharacters || [];
  const totalPicked =
    selectedSets.length +
    selectedSymptoms.length +
    selectedProps.length +
    selectedCharacters.length;

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Main Two-Question Setup Column */}
        <section className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-black leading-[1.3] text-[#F4F3EF] sm:text-4xl text-balance">
              اصنع ريل 9:16 أو فيلم طويل 16:9 بالستيك مان في دقائق
            </h1>
            <p className="text-base text-slate-400 leading-relaxed max-w-2xl">
              شخصيات متنوعة من عمالقة وأقزام وفراعنة ووحوش وتنانين، إضاءة درامية، لافتة سوداء في الأعلى، ومؤثرات صوتية أو تعليق صوتي بـ 24 صوتاً.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#12151E] p-6 space-y-7">
            {/* Format & Aspect Ratio Selector */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-base font-bold text-slate-100">
                  النسخة والأبعاد
                </label>
                <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0B0D12] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onChangeAspectRatio('9:16')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                      aspectRatio === '9:16'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    9:16 عمودي
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeAspectRatio('16:9')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                      aspectRatio === '16:9'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    16:9 عريض
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeVideoFormat('reel')}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-right transition-colors cursor-pointer ${
                    videoFormat === 'reel'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <Smartphone className="h-5 w-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold">نسخة الريل السريع</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      من 15 ثانية حتى 120 ثانية (دقيقتين)
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeVideoFormat('long')}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-right transition-colors cursor-pointer ${
                    videoFormat === 'long'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <Film className="h-5 w-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold">نسخة الفيديوهات الطويلة</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      قصص متعددة الفصول حتى 15 دقيقة (900ث)
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="border-t border-white/10" />

            {/* Question 1: Video Length */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label className="text-base font-bold text-slate-100">
                  1. الفيديو يبقى مدته قد إيه؟
                </label>
                <span className="text-xs font-semibold tabular-nums text-amber-300">
                  {formatDurationLabel(duration)} ({duration}ث)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {presetDurations.map((opt) => {
                  const active = duration === opt.value && !customDuration;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setCustomDuration('');
                        onChangeDuration(opt.value);
                      }}
                      className={`px-3 py-2.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-500'
                          : 'bg-[#0B0D12] text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={videoFormat === 'long' ? 120 : 15}
                  max={maxAllowedDur}
                  step={videoFormat === 'long' ? 30 : 5}
                  aria-label="شريط تحديد المدة"
                  value={Math.min(maxAllowedDur, Math.max(minAllowedDur, duration))}
                  onChange={(e) => {
                    setCustomDuration('');
                    onChangeDuration(Number(e.target.value));
                  }}
                  className="flex-1 accent-amber-500 cursor-pointer"
                />
                <input
                  type="number"
                  min={minAllowedDur}
                  max={maxAllowedDur}
                  aria-label="مدة مخصصة بالثواني"
                  placeholder="بالثواني..."
                  value={customDuration}
                  onChange={(e) => handleCustomDuration(e.target.value)}
                  className="w-24 rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-xs tabular-nums text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-white/10" />

            {/* Question 2: Voiceover or Wordless */}
            <div className="space-y-3">
              <label className="block text-base font-bold text-slate-100">
                2. عايز تعليق صوتي؟
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeMode('voiceover')}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3.5 text-right transition-colors cursor-pointer ${
                    mode === 'voiceover'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <Mic className="h-5 w-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold">أيوه، بتعليق صوتي</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      12 فكرة بخطفة أول ثانية + 24 صوت طبيعي
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeMode('wordless')}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3.5 text-right transition-colors cursor-pointer ${
                    mode === 'wordless'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <VolumeX className="h-5 w-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold">لأ، من غير كلام</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      10 أفكار صامتة بمؤثرات صوتية + إنتاج تلقائي
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="border-t border-white/10" />

            {/* Question 3: Creative World Quick Picks + Scenery, Symptoms, Props & Characters Picker */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-base font-bold text-slate-100">
                  3. اختيارات العالم والمشاهد والأعراض (اختياري)
                </label>
                {totalPicked > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConstraints({
                        ...constraints,
                        genre: '',
                        topic: '',
                        selectedSets: [],
                        selectedSymptoms: [],
                        selectedProps: [],
                        selectedCharacters: [],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-amber-300 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    مسح الكل ({totalPicked})
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">عوالم سريعة:</span>
                {CREATIVE_WORLDS.map((w) => {
                  const active = constraints.topic === w.topic;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        onChangeConstraints({
                          ...constraints,
                          genre: w.genre,
                          topic: w.topic,
                          selectedSets: w.sets,
                          selectedCharacters: w.chars,
                        })
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-white/10 bg-[#0B0D12] text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      {w.label}
                    </button>
                  );
                })}
              </div>

              <div
                role="tablist"
                aria-label="فئات اختيارات الإنتاج"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] p-1 text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'sets'}
                  onClick={() => setPickerTab('sets')}
                  className={`rounded-md px-2.5 py-2 font-bold transition-colors cursor-pointer ${
                    pickerTab === 'sets'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  المشاهد والمناظر{selectedSets.length > 0 ? ` (${selectedSets.length})` : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'symptoms'}
                  onClick={() => setPickerTab('symptoms')}
                  className={`rounded-md px-2.5 py-2 font-bold transition-colors cursor-pointer ${
                    pickerTab === 'symptoms'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  الأعراض والحالات{selectedSymptoms.length > 0 ? ` (${selectedSymptoms.length})` : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'props'}
                  onClick={() => setPickerTab('props')}
                  className={`rounded-md px-2.5 py-2 font-bold transition-colors cursor-pointer ${
                    pickerTab === 'props'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  الأغراض والأدوات{selectedProps.length > 0 ? ` (${selectedProps.length})` : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'characters'}
                  onClick={() => setPickerTab('characters')}
                  className={`rounded-md px-2.5 py-2 font-bold transition-colors cursor-pointer ${
                    pickerTab === 'characters'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  الشخصيات{selectedCharacters.length > 0 ? ` (${selectedCharacters.length})` : ''}
                </button>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#0B0D12] p-3 space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
                    <input
                      type="text"
                      aria-label="بحث سريع في المشاهد والأغراض"
                      value={pickerQuery}
                      onChange={(e) => setPickerQuery(e.target.value)}
                      placeholder="ابحث بسرعة (مثلاً: عيادة، شاورما، فضاء، هاتف...)"
                      className="w-full rounded-lg border border-white/10 bg-[#12151E] pr-8 pl-8 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    {pickerQuery && (
                      <button
                        type="button"
                        aria-label="مسح البحث"
                        onClick={() => setPickerQuery('')}
                        className="absolute left-2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {pickerTab === 'sets' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {setCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSetCategory(cat)}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                          setCategory === cat
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-[#12151E] text-slate-300 border border-white/10 hover:border-white/25'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {pickerTab === 'props' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {propCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPropCategory(cat)}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                          propCategory === cat
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-[#12151E] text-slate-300 border border-white/10 hover:border-white/25'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                <div className="max-h-[188px] overflow-y-auto pt-0.5">
                  {pickerTab === 'sets' && (
                    <div className="flex flex-wrap gap-1.5">
                      {filteredSets.length === 0 ? (
                        <span className="text-xs text-slate-500 py-2">لا توجد مشاهد مطابقة</span>
                      ) : (
                        filteredSets.map((item) => {
                          const active = selectedSets.includes(item.value);
                          return (
                            <button
                              key={item.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                onChangeConstraints({
                                  ...constraints,
                                  selectedSets: toggleItem<SetType>(selectedSets, item.value),
                                })
                              }
                              className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                                  : 'border-white/10 bg-[#12151E] text-slate-300 hover:border-white/25'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}

                  {pickerTab === 'symptoms' && (
                    <div className="flex flex-wrap gap-1.5">
                      {filteredSymptoms.map((sym) => {
                        const active = selectedSymptoms.includes(sym.id);
                        return (
                          <button
                            key={sym.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              onChangeConstraints({
                                ...constraints,
                                selectedSymptoms: toggleItem<string>(selectedSymptoms, sym.id),
                              })
                            }
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                                : 'border-white/10 bg-[#12151E] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {sym.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {pickerTab === 'props' && (
                    <div className="flex flex-wrap gap-1.5">
                      {filteredProps.length === 0 ? (
                        <span className="text-xs text-slate-500 py-2">لا توجد أدوات مطابقة</span>
                      ) : (
                        filteredProps.map((pr) => {
                          const active = selectedProps.includes(pr.value);
                          return (
                            <button
                              key={pr.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                onChangeConstraints({
                                  ...constraints,
                                  selectedProps: toggleItem<PropType>(selectedProps, pr.value),
                                })
                              }
                              className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                                  : 'border-white/10 bg-[#12151E] text-slate-300 hover:border-white/25'
                              }`}
                            >
                              {pr.label}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}

                  {pickerTab === 'characters' && (
                    <div className="flex flex-wrap gap-1.5">
                      {filteredCharacters.map((ch) => {
                        const active = selectedCharacters.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              onChangeConstraints({
                                ...constraints,
                                selectedCharacters: toggleItem<string>(selectedCharacters, ch.id),
                              })
                            }
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                                : 'border-white/10 bg-[#12151E] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {ch.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Constraints Disclosure */}
            <div className="space-y-3">
              <button
                type="button"
                aria-expanded={showConstraints}
                onClick={() => setShowConstraints((v) => !v)}
                className="text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
              >
                {showConstraints ? 'إخفاء القيود الاختيارية' : '+ إضافة قيود اختيارية (النوع، المكان، الموضوع...)'}
              </button>

              {showConstraints && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    type="text"
                    aria-label="النوع"
                    placeholder="النوع (اختياري، مثلاً: كوميديا / غموض)"
                    value={constraints.genre}
                    onChange={(e) =>
                      onChangeConstraints({ ...constraints, genre: e.target.value })
                    }
                    className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label="المكان"
                    placeholder="المكان (اختياري، مثلاً: المواصلات / الشغل)"
                    value={constraints.place}
                    onChange={(e) =>
                      onChangeConstraints({ ...constraints, place: e.target.value })
                    }
                    className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label="الموضوع"
                    placeholder="الموضوع (مثلاً: آخر الشهر / الامتحانات)"
                    value={constraints.topic}
                    onChange={(e) =>
                      onChangeConstraints({ ...constraints, topic: e.target.value })
                    }
                    className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label="ممنوع"
                    placeholder="ممنوع يكون فيها (اختياري)"
                    value={constraints.forbidden}
                    onChange={(e) =>
                      onChangeConstraints({ ...constraints, forbidden: e.target.value })
                    }
                    className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {isLoading && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-amber-500/35 bg-[#0B0D12] px-4 py-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-amber-300">
                    {loadingProgress?.message || 'جاري ابتكار الأفكار بالذكاء الاصطناعي...'}
                  </span>
                  <span className="font-mono tabular-nums text-amber-400 font-bold">
                    {Math.max(4, Math.min(100, loadingProgress?.percent ?? 15))}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${Math.max(6, Math.min(100, loadingProgress?.percent ?? 18))}%` }}
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200 flex flex-wrap items-center justify-between gap-2"
              >
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={onLoadPresetIdeas}
                  className="rounded-md border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                >
                  افتح الأفكار الجاهزة الآن
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isLoading}
                onClick={onGenerateIdeas}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {isLoading
                  ? 'جاري ابتكار الأفكار...'
                  : mode === 'voiceover'
                    ? 'هات 12 فكرة فيرال بالتعليق'
                    : 'هات 10 أفكار صامتة'}
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={onLoadPresetIdeas}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0D12] px-4 py-3 text-sm font-semibold text-slate-200 hover:border-white/30 transition-colors cursor-pointer"
              >
                عرض الأفكار الجاهزة
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={onOpenFreeStudio}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
              >
                <Sliders className="h-4 w-4" />
                استوديو حر (من الصفر)
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={onOpenLoadFromText}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0D12] px-4 py-3 text-sm font-semibold text-slate-200 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                تحميل مشروع من نص (.txt)
              </button>
            </div>
          </div>
        </section>

        {/* Flagship Ready Reels Column */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#12151E] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100">نماذج جاهزة للتشغيل الفوري</h2>
              <Clapperboard className="h-4 w-4 text-amber-400" />
            </div>

            <div className="space-y-4">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-amber-300">
                    ملحمة العمالقة والأقزام وبناء الهرم
                  </h3>
                  <span className="text-xs tabular-nums text-slate-400">24 ث · 16:9</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  بناء الأهرامات + عملاق + قزم + فرعون + أميرة + تنين ووحش وبوابة زمن.
                </p>
                <button
                  type="button"
                  onClick={() => onLoadDemoReel('epic')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  افتح الملحمة 16:9 الآن
                </button>
              </div>

              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-100">
                    الأجرة: خمسين جنيه ورا يسطا!
                  </h3>
                  <span className="text-xs tabular-nums text-slate-400">24 ث</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  شارع + ميكروباص + محطة مترو · 8 لقطات بحركة كاملة وعربيات متحركة وتوك توك.
                </p>
                <button
                  type="button"
                  onClick={() => onLoadDemoReel('microbus')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  افتح في الاستوديو الآن
                </button>
              </div>

              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-100">
                    المنبه: سنة 1760 ضد سنة 2026
                  </h3>
                  <span className="text-xs tabular-nums text-slate-400">28 ث</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  صامت بالمؤثرات فقط · 9 لقطات · شمعة بمسمار حديد ضد 4 موبايلات بتصرخ في 2026.
                </p>
                <button
                  type="button"
                  onClick={() => onLoadDemoReel('wordless')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  افتح في الاستوديو الآن
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-100">
                    المرتب اللي اختفى في 3 ساعات
                  </h3>
                  <span className="text-xs tabular-nums text-slate-400">24.5 ث</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  بتعليق صوتي · 8 لقطات · سكريبت بوسوم Google TTS + محفظة بتتبخر في نص يوم.
                </p>
                <button
                  type="button"
                  onClick={() => onLoadDemoReel('voiceover')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  افتح السكريبت والاستوديو
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-300">بصمة الستايل ومحرك الإنتاج</h3>
            <p className="text-xs text-slate-400 leading-relaxed tabular-nums">
              {SET_CATALOG.length} مشهد وموقع مصنف + {POSE_CATALOG.length} حركة وأنيميشن + {OUTFIT_CATALOG.length - 1} طقم ملابس و16 إكسسوار + {PROP_CATALOG.length - 1} أداة وعنصر متحرك + {SFX_CATALOG.length} مؤثر صوتي وبحث فوري بالتصنيفات.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};
