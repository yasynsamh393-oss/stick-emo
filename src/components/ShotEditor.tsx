import React, { useEffect, useState } from 'react';
import {
  Volume2,
  Plus,
  Trash2,
  Copy,
  Check,
  Layers,
  Users,
  Camera,
  Music,
  ArrowUp,
  ArrowDown,
  FileText,
  Clock,
} from 'lucide-react';
import type {
  AmbientTone,
  EffectMarkType,
  ReelProject,
  SceneElement,
  SceneElementPrefab,
  SetType,
  SfxName,
  ShotConfig,
} from '../types/stickman';
import { synthesizeSfx, SR } from '../engine/sfxEngine';
import {
  addShotToProject,
  createDefaultSceneElement,
  deleteShotFromProject,
  duplicateElementInShot,
  duplicateShotInProject,
  moveShotInProject,
  scaleProjectDuration,
  updateShotDuration,
} from '../engine/projectOps';
import { ActorControlsPanel } from './ActorControlsPanel';
import {
  SCENE_PREFAB_CATALOG,
  SET_CATALOG,
  SFX_CATALOG,
} from '../engine/catalog';
import { SearchablePicker } from './SearchablePicker';

interface ShotEditorProps {
  project: ReelProject;
  selectedShotId: string | null;
  selectedActorIdx?: number;
  onSelectActorIdx?: (idx: number) => void;
  selectedElementIdx?: number;
  onSelectElementIdx?: (idx: number) => void;
  onSelectShot: (shot: ShotConfig) => void;
  onSelectShotId?: (shotId: string) => void;
  onUpdateShot: (shotId: string, updater: (shot: ShotConfig) => ShotConfig) => void;
  onUpdateProject: (updater: (proj: ReelProject) => ReelProject) => void;
  onOpenSaveLoad?: (tab: 'save' | 'load') => void;
}

const CUSTOM_SVG_TEMPLATES: Array<{ label: string; svg: string }> = [
  {
    label: 'لافتة',
    svg: '<rect x="-85" y="-42" width="170" height="84" rx="14" fill="#ffd166" stroke="#151312" stroke-width="6"/><text x="0" y="10" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="26" fill="#151312">مفاجأة!</text>',
  },
  {
    label: 'دائرة متوهجة',
    svg: '<circle cx="0" cy="0" r="64" fill="#ef476f" fill-opacity="0.35" stroke="#ef476f" stroke-width="6"/><circle cx="0" cy="0" r="34" fill="#ffd166" stroke="#151312" stroke-width="5"/>',
  },
  {
    label: 'نجمة',
    svg: '<polygon points="0,-72 20,-22 72,-22 30,10 46,62 0,30 -46,62 -30,10 -72,-22 -20,-22" fill="#ffd166" stroke="#151312" stroke-width="6" stroke-linejoin="round"/>',
  },
  {
    label: 'سهم',
    svg: '<path d="M-75 -18 H20 V-45 L80 0 L20 45 V18 H-75 Z" fill="#06d6a0" stroke="#151312" stroke-width="6" stroke-linejoin="round"/>',
  },
];

const SFX_QUICK_PRESETS: Array<{ name: SfxName; label: string }> = [
  { name: 'pop', label: 'Pop' },
  { name: 'whoosh', label: 'Whoosh' },
  { name: 'thud', label: 'Thud' },
  { name: 'ding', label: 'Ding' },
  { name: 'gasp', label: 'Gasp' },
  { name: 'alarm', label: 'Alarm' },
  { name: 'car_horn', label: 'كلاكس' },
  { name: 'cash_register', label: 'كاشير' },
  { name: 'applause', label: 'تصفيق' },
];

const EFFECT_OPTIONS: Array<{ value: EffectMarkType; label: string }> = [
  { value: 'none', label: 'بدون مؤثر بصري' },
  { value: 'pop', label: 'نص مفاجئ (Pop)' },
  { value: 'zzz', label: 'نوم (Zzz)' },
  { value: 'shakeLines', label: 'خطوط اهتزاز' },
  { value: 'speedLines', label: 'خطوط سرعة' },
  { value: 'thought', label: 'سحابة تفكير' },
];

type InspectorTab = 'scene' | 'actors' | 'elements' | 'sfx';

export const ShotEditor: React.FC<ShotEditorProps> = ({
  project,
  selectedShotId,
  selectedActorIdx: controlledActorIdx,
  onSelectActorIdx,
  selectedElementIdx: controlledElementIdx,
  onSelectElementIdx,
  onSelectShot,
  onSelectShotId,
  onUpdateShot,
  onUpdateProject,
  onOpenSaveLoad,
}) => {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectorTab>('actors');
  const [internalActorIdx, setInternalActorIdx] = useState(0);
  const [internalElementIdx, setInternalElementIdx] = useState(0);
  const [totalDurationDraft, setTotalDurationDraft] = useState<string>(
    String(Number(project.duration.toFixed(1)))
  );

  useEffect(() => {
    setTotalDurationDraft(String(Number(project.duration.toFixed(1))));
  }, [project.duration]);

  const selectedActorIdx = controlledActorIdx ?? internalActorIdx;
  const setSelectedActorIdx = onSelectActorIdx ?? setInternalActorIdx;
  const selectedElementIdx = controlledElementIdx ?? internalElementIdx;
  const setSelectedElementIdx = onSelectElementIdx ?? setInternalElementIdx;

  const selectedShot =
    project.shots.find((s) => s.id === selectedShotId) || project.shots[0];

  useEffect(() => {
    if (controlledActorIdx === undefined) setInternalActorIdx(0);
    if (controlledElementIdx === undefined) setInternalElementIdx(0);
  }, [selectedShot?.id, controlledActorIdx, controlledElementIdx]);

  const actors = selectedShot?.actors || [];
  const safeActorIdx = Math.min(selectedActorIdx, Math.max(0, actors.length - 1));

  const elements = selectedShot?.customElements || [];
  const safeElementIdx = Math.min(selectedElementIdx, Math.max(0, elements.length - 1));
  const activeElement = elements[safeElementIdx];

  const previewSfx = async (name: SfxName, opts?: { d?: number; gainDb?: number }) => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx({ sampleRate: SR });
      const gainLin = opts?.gainDb !== undefined ? Math.pow(10, opts.gainDb / 20) : 1;
      const sig = synthesizeSfx(name, { d: opts?.d ?? 0.7 }, Math.min(2, Math.max(0.05, gainLin)));
      const buf = ctx.createBuffer(1, sig.length, SR);
      buf.copyToChannel(new Float32Array(sig), 0);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start();
    } catch {
      // ignore audio error
    }
  };

  const updateElement = (elIdx: number, patch: Partial<SceneElement>) => {
    if (!selectedShot) return;
    onUpdateShot(selectedShot.id, (sh) => ({
      ...sh,
      customElements: (sh.customElements || []).map((el, idx) =>
        idx === elIdx ? { ...el, ...patch } : el
      ),
    }));
  };

  const handleAddShot = () => {
    let nextId = '';
    onUpdateProject((proj) => {
      const res = addShotToProject(proj);
      nextId = res.newShotId;
      return res.project;
    });
    setTimeout(() => {
      if (nextId) onSelectShotId?.(nextId);
    }, 0);
  };

  const handleDuplicateShot = () => {
    if (!selectedShot) return;
    let nextId = '';
    onUpdateProject((proj) => {
      const res = duplicateShotInProject(proj, selectedShot.id);
      nextId = res.newShotId;
      return res.project;
    });
    setTimeout(() => {
      if (nextId) onSelectShotId?.(nextId);
    }, 0);
  };

  const handleDeleteShot = () => {
    if (!selectedShot || project.shots.length <= 1) return;
    let nextId = '';
    onUpdateProject((proj) => {
      const res = deleteShotFromProject(proj, selectedShot.id);
      nextId = res.nextSelectedId;
      return res.project;
    });
    setTimeout(() => {
      if (nextId) onSelectShotId?.(nextId);
    }, 0);
  };

  const copyCaption = async () => {
    const txt = `${project.captionSuggestion || ''}\n${(project.hashtags || []).join(' ')}`.trim();
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Shot Table + Timeline Management */}
      <section className="rounded-xl border border-white/10 bg-[#12151E] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              aria-label="عنوان المشروع"
              value={project.title}
              onChange={(e) =>
                onUpdateProject((p) => ({ ...p, title: e.target.value }))
              }
              className="rounded-md border border-white/10 bg-[#0B0D12] px-2.5 py-1 text-sm font-bold text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <span className="text-xs text-slate-400">
              {project.shots.length} لقطة · {project.duration.toFixed(1)} ث ·{' '}
              {project.mode === 'voiceover' ? 'بتعليق صوتي' : 'صامت SFX'}
            </span>

            <div className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0B0D12] px-2 py-1 text-[11px]">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-slate-400">المدة الكلية:</span>
              <input
                type="number"
                step={0.5}
                min={Math.max(0.5, project.shots.length * 0.5)}
                max={900}
                aria-label="المدة الكلية للمشروع بالثواني"
                value={totalDurationDraft}
                onChange={(e) => setTotalDurationDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const parsed = Number(totalDurationDraft);
                    if (Number.isFinite(parsed) && parsed > 0) {
                      onUpdateProject((p) => scaleProjectDuration(p, parsed));
                    }
                  }
                }}
                className="w-14 rounded border border-white/10 bg-[#12151E] px-1.5 py-0.5 text-center font-mono tabular-nums text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const parsed = Number(totalDurationDraft);
                  if (Number.isFinite(parsed) && parsed > 0) {
                    onUpdateProject((p) => scaleProjectDuration(p, parsed));
                  }
                }}
                className="rounded bg-white/10 px-2 py-0.5 font-semibold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer"
              >
                تطبيق
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleAddShot}
              className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1.5 font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة لقطة
            </button>
            <button
              type="button"
              onClick={handleDuplicateShot}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0B0D12] px-2.5 py-1.5 font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              تكرار
            </button>
            {project.shots.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteShot}
                className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/30 px-2.5 py-1.5 font-semibold text-red-300 hover:bg-red-950/60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                حذف
              </button>
            )}
            {onOpenSaveLoad && (
              <button
                type="button"
                onClick={() => onOpenSaveLoad('save')}
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 font-semibold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                حفظ / تحميل نص
              </button>
            )}
            <select
              aria-label="خلفية الجو"
              value={project.tone}
              onChange={(e) =>
                onUpdateProject((p) => ({ ...p, tone: e.target.value as AmbientTone }))
              }
              className="rounded-md border border-white/10 bg-[#0B0D12] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
            >
              <option value="room">هدوء غرفة</option>
              <option value="night">ليل وصرار</option>
              <option value="none">صمت تام</option>
            </select>
            <button
              type="button"
              onClick={() =>
                onUpdateProject((p) => ({
                  ...p,
                  aspectRatio: p.aspectRatio === '16:9' ? '9:16' : '16:9',
                }))
              }
              className="rounded-md border border-white/15 bg-[#0B0D12] px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:border-amber-500/50 cursor-pointer"
            >
              {project.aspectRatio === '16:9' ? '16:9 عريض' : '9:16 عمودي'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[260px]">
          <table className="w-full text-right text-xs">
            <thead className="sticky top-0 bg-[#12151E] border-b border-white/10 text-slate-400">
              <tr>
                <th className="py-2 px-2 font-semibold">#</th>
                <th className="py-2 px-2 font-semibold">الوقت والمدة (ث)</th>
                <th className="py-2 px-2 font-semibold">اللافتة</th>
                <th className="py-2 px-2 font-semibold">الشخصيات / العناصر</th>
                <th className="py-2 px-2 font-semibold">الحركة / التعليق</th>
                <th className="py-2 px-2 font-semibold text-center">ترتيب</th>
              </tr>
            </thead>
            <tbody>
              {project.shots.map((sh, rowIdx) => {
                const active = selectedShot?.id === sh.id;
                const shotDur = Number(Math.max(0.5, sh.end - sh.start).toFixed(2));
                return (
                  <tr
                    key={sh.id}
                    className={`border-b border-white/5 transition-colors ${
                      active ? 'bg-amber-500/10 text-slate-100' : 'text-slate-300 hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-2 px-2 font-mono tabular-nums font-bold">
                      <button
                        type="button"
                        onClick={() => onSelectShot(sh)}
                        className="text-amber-400 hover:underline cursor-pointer"
                      >
                        {sh.index}
                      </button>
                    </td>
                    <td className="py-2 px-2 font-mono tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400">
                          {sh.start.toFixed(1)}–{sh.end.toFixed(1)}s
                        </span>
                        <div className="inline-flex items-center rounded border border-white/10 bg-[#0B0D12]">
                          <button
                            type="button"
                            aria-label={`إنقاص مدة اللقطة ${sh.index}`}
                            onClick={() =>
                              onUpdateProject((p) =>
                                updateShotDuration(
                                  p,
                                  sh.id,
                                  Math.max(0.5, Number((shotDur - 0.5).toFixed(2)))
                                )
                              )
                            }
                            className="px-1.5 py-0.5 text-slate-300 hover:text-amber-300 cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            step={0.5}
                            min={0.5}
                            max={120}
                            aria-label={`مدة اللقطة ${sh.index} بالثواني`}
                            value={shotDur}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              if (Number.isFinite(nextVal) && nextVal >= 0.5) {
                                onUpdateProject((p) => updateShotDuration(p, sh.id, nextVal));
                              }
                            }}
                            className="w-10 bg-transparent py-0.5 text-center text-[11px] font-mono tabular-nums text-amber-300 focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label={`زيادة مدة اللقطة ${sh.index}`}
                            onClick={() =>
                              onUpdateProject((p) =>
                                updateShotDuration(
                                  p,
                                  sh.id,
                                  Math.min(120, Number((shotDur + 0.5).toFixed(2)))
                                )
                              )
                            }
                            className="px-1.5 py-0.5 text-slate-300 hover:text-amber-300 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2 font-semibold">
                      <span className="block max-w-[115px] truncate">{sh.label || '—'}</span>
                    </td>
                    <td className="py-2 px-2 text-slate-400 whitespace-nowrap">
                      {sh.actors.length} شخصية · {sh.customElements?.length || 0} عنصر
                    </td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={() => onSelectShot(sh)}
                        className="text-right truncate block max-w-[155px] xl:max-w-[195px] hover:text-amber-300 cursor-pointer"
                      >
                        {sh.voiceLine ? `«${sh.voiceLine}» — ${sh.actionSummary}` : sh.actionSummary}
                      </button>
                    </td>
                    <td className="py-2 px-2 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={rowIdx === 0}
                          aria-label={`نقل لقطة ${sh.index} لأعلى`}
                          onClick={() => onUpdateProject((p) => moveShotInProject(p, sh.id, 'up'))}
                          className="rounded border border-white/10 bg-[#0B0D12] p-1 text-slate-300 hover:text-amber-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={rowIdx === project.shots.length - 1}
                          aria-label={`نقل لقطة ${sh.index} لأسفل`}
                          onClick={() => onUpdateProject((p) => moveShotInProject(p, sh.id, 'down'))}
                          className="rounded border border-white/10 bg-[#0B0D12] p-1 text-slate-300 hover:text-amber-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Shot Inspector with Full Control Tabs */}
      {selectedShot && (
        <section className="rounded-xl border border-white/10 bg-[#12151E] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                تعديل اللقطة #{selectedShot.index} ({selectedShot.start.toFixed(1)}s – {selectedShot.end.toFixed(1)}s)
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] p-1 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('actors')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer ${
                  activeTab === 'actors' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                الشخصيات ({actors.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('elements')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer ${
                  activeTab === 'elements' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                العناصر الحية ({elements.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('scene')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer ${
                  activeTab === 'scene' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                المشهد والكاميرا
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sfx')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold cursor-pointer ${
                  activeTab === 'sfx' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Music className="h-3.5 w-3.5" />
                المؤثرات ({project.cues.length})
              </button>
            </div>
          </div>

          {/* TAB 1: ALL ACTORS CONTROL */}
          {activeTab === 'actors' && (
            <ActorControlsPanel
              shot={selectedShot}
              selectedActorIdx={safeActorIdx}
              onSelectActorIdx={setSelectedActorIdx}
              onUpdateShot={onUpdateShot}
            />
          )}

          {/* TAB 2: ALL SCENE ELEMENTS CONTROL */}
          {activeTab === 'elements' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {elements.map((el, idx) => (
                    <button
                      key={el.id}
                      type="button"
                      onClick={() => setSelectedElementIdx(idx)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        idx === safeElementIdx
                          ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                          : 'border-white/10 bg-[#0B0D12] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {idx + 1}. {el.label || SCENE_PREFAB_CATALOG.find((p) => p.value === el.prefab)?.label || el.prefab}
                    </button>
                  ))}

                  <div className="min-w-[200px]">
                    <SearchablePicker<SceneElementPrefab>
                      ariaLabel="إضافة عنصر مشهد"
                      title="إضافة عنصر حي للمشهد"
                      value=""
                      actionButtonLabel="+ إضافة عنصر للمشهد..."
                      options={SCENE_PREFAB_CATALOG}
                      onChange={(prefab) => {
                        const nextIdx = elements.length;
                        onUpdateShot(selectedShot.id, (sh) => ({
                          ...sh,
                          customElements: [...(sh.customElements || []), createDefaultSceneElement(prefab)],
                        }));
                        setSelectedElementIdx(nextIdx);
                      }}
                      searchPlaceholder="ابحث عن عنصر (ميكروباص، كرسي، قطة، سرير...)"
                      triggerClassName="border-dashed border-amber-500/50 bg-[#0B0D12] text-amber-400"
                    />
                  </div>
                </div>

                {activeElement && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = elements.length;
                        onUpdateShot(selectedShot.id, (sh) =>
                          duplicateElementInShot(sh, safeElementIdx)
                        );
                        setSelectedElementIdx(nextIdx);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#0B0D12] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      تكرار العنصر
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateShot(selectedShot.id, (sh) => ({
                          ...sh,
                          customElements: (sh.customElements || []).filter(
                            (_, idx) => idx !== safeElementIdx
                          ),
                        }));
                        setSelectedElementIdx(Math.max(0, safeElementIdx - 1));
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/30 px-2.5 py-1 text-xs text-red-300 hover:bg-red-950/60 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      حذف هذا العنصر
                    </button>
                  </div>
                )}
              </div>

              {!activeElement ? (
                <p className="rounded-lg border border-white/10 bg-[#0B0D12] p-4 text-xs text-slate-400">
                  لا توجد عناصر مضافة في هذه اللقطة بعد. اختر من قائمة «+ إضافة عنصر للمشهد» لإضافة ميكروباص، مترو، قطة، إشارة مرور، أو رسم SVG مخصص.
                </p>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">النوع</label>
                      <SearchablePicker<SceneElementPrefab>
                        ariaLabel="نوع العنصر"
                        title="اختيار نوع العنصر"
                        value={activeElement.prefab}
                        options={SCENE_PREFAB_CATALOG}
                        onChange={(prefab) => updateElement(safeElementIdx, { prefab })}
                        searchPlaceholder="ابحث عن عنصر أو مركبة..."
                        triggerClassName="bg-[#0B0D12] py-2"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">الطبقة</label>
                      <select
                        aria-label="طبقة العنصر"
                        value={activeElement.layer}
                        onChange={(e) =>
                          updateElement(safeElementIdx, { layer: e.target.value as 'bg' | 'fg' })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-slate-100"
                      >
                        <option value="bg">خلف الشخصيات</option>
                        <option value="fg">أمام الشخصيات</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">النص / الاسم</label>
                      <input
                        type="text"
                        aria-label="نص العنصر"
                        value={activeElement.label || ''}
                        onChange={(e) => updateElement(safeElementIdx, { label: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-slate-100"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">الحجم (Scale)</label>
                      <input
                        type="number"
                        step={0.1}
                        min={0.3}
                        max={2.5}
                        aria-label="حجم العنصر"
                        value={activeElement.scale ?? 1}
                        onChange={(e) =>
                          updateElement(safeElementIdx, { scale: Number(e.target.value) || 1 })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-center font-mono tabular-nums text-slate-100"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">اللون</label>
                      <input
                        type="color"
                        aria-label="لون العنصر"
                        value={activeElement.color || '#1d4ed8'}
                        onChange={(e) => updateElement(safeElementIdx, { color: e.target.value })}
                        className="h-9 w-full rounded border border-white/10 bg-[#0B0D12] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
                      <span className="text-slate-400">X:</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          aria-label="موقع العنصر X"
                          value={Math.round(activeElement.x)}
                          onChange={(e) =>
                            updateElement(safeElementIdx, { x: Number(e.target.value) || 0 })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                        <span className="text-slate-500">←</span>
                        <input
                          type="number"
                          aria-label="نهاية العنصر X"
                          placeholder="ثابت"
                          value={activeElement.xEnd !== undefined ? Math.round(activeElement.xEnd) : ''}
                          onChange={(e) =>
                            updateElement(safeElementIdx, {
                              xEnd: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
                      <span className="text-slate-400">Y:</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          aria-label="موقع العنصر Y"
                          value={Math.round(activeElement.y)}
                          onChange={(e) =>
                            updateElement(safeElementIdx, { y: Number(e.target.value) || 0 })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                        <span className="text-slate-500">←</span>
                        <input
                          type="number"
                          aria-label="نهاية العنصر Y"
                          placeholder="ثابت"
                          value={activeElement.yEnd !== undefined ? Math.round(activeElement.yEnd) : ''}
                          onChange={(e) =>
                            updateElement(safeElementIdx, {
                              yEnd: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
                      <span className="text-slate-400">الدوران (Rot):</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          aria-label="دوران العنصر"
                          value={Math.round(activeElement.rot ?? 0)}
                          onChange={(e) =>
                            updateElement(safeElementIdx, { rot: Number(e.target.value) || 0 })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                        <span className="text-slate-500">←</span>
                        <input
                          type="number"
                          aria-label="نهاية دوران العنصر"
                          placeholder="ثابت"
                          value={activeElement.rotEnd !== undefined ? Math.round(activeElement.rotEnd) : ''}
                          onChange={(e) =>
                            updateElement(safeElementIdx, {
                              rotEnd: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                        />
                      </div>
                    </div>
                  </div>

                  {activeElement.prefab === 'custom_svg' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="block text-[11px] text-slate-400">كود SVG المخصص:</label>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {CUSTOM_SVG_TEMPLATES.map((tpl) => (
                            <button
                              key={tpl.label}
                              type="button"
                              onClick={() => updateElement(safeElementIdx, { svg: tpl.svg })}
                              className="rounded border border-white/15 bg-[#0B0D12] px-2 py-1 text-[11px] font-semibold text-amber-300 hover:border-amber-500/50 cursor-pointer"
                            >
                              قالب: {tpl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        dir="ltr"
                        aria-label="كود SVG المخصص"
                        value={activeElement.svg || ''}
                        onChange={(e) => updateElement(safeElementIdx, { svg: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-[#0B0D12] p-2.5 font-mono text-[11px] text-amber-200 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SCENE, CAMERA, LIGHTING, DURATION, EFFECTS */}
          {activeTab === 'scene' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">اللافتة العلوية</label>
                  <input
                    type="text"
                    aria-label="اللافتة العلوية"
                    value={selectedShot.label}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.id, (sh) => ({ ...sh, label: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">المكان (Set)</label>
                  <SearchablePicker<SetType>
                    ariaLabel="المكان"
                    title="اختيار المشهد والخلفية (84 مشهد مصنف)"
                    value={selectedShot.set}
                    options={SET_CATALOG}
                    onChange={(nextSet) =>
                      onUpdateShot(selectedShot.id, (sh) => ({ ...sh, set: nextSet }))
                    }
                    searchPlaceholder="ابحث عن مشهد (ميكروباص، محكمة، مطعم، فضاء...)"
                    triggerClassName="bg-[#0B0D12] py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">مدة اللقطة (ثانية)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    max={30}
                    aria-label="مدة اللقطة بالثواني"
                    value={Number((selectedShot.end - selectedShot.start).toFixed(2))}
                    onChange={(e) =>
                      onUpdateProject((proj) =>
                        updateShotDuration(proj, selectedShot.id, Number(e.target.value))
                      )
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-center font-mono tabular-nums text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">الكادر (Framing)</label>
                  <select
                    aria-label="الكادر"
                    value={selectedShot.framing}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.id, (sh) => ({
                        ...sh,
                        framing: e.target.value as ShotConfig['framing'],
                      }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-slate-100"
                  >
                    <option value="wide">Wide (واسع)</option>
                    <option value="medium">Medium (متوسط)</option>
                    <option value="closeup">Closeup (قريب)</option>
                    <option value="detail">Detail (تفاصيل)</option>
                  </select>
                </div>
              </div>

              {/* Action summary, voice line, environment progress, cover layers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">وصف الحركة</label>
                  <input
                    type="text"
                    aria-label="وصف حركة اللقطة"
                    value={selectedShot.actionSummary || ''}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.id, (sh) => ({ ...sh, actionSummary: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-slate-400">جملة التعليق الصوتي</label>
                  <input
                    type="text"
                    aria-label="جملة التعليق الصوتي"
                    placeholder="نص التعليق في هذه اللقطة..."
                    value={selectedShot.voiceLine || ''}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.id, (sh) => ({
                        ...sh,
                        voiceLine: e.target.value || undefined,
                      }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-slate-100"
                  />
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 flex flex-col justify-between gap-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>تقدم الزمن بالخلفية</span>
                    <span className="font-mono text-amber-300">
                      {selectedShot.timeProgress !== undefined
                        ? selectedShot.timeProgress.toFixed(2)
                        : 'تلقائي'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      aria-label="تقدم الزمن بالخلفية"
                      value={selectedShot.timeProgress ?? 0.5}
                      onChange={(e) =>
                        onUpdateShot(selectedShot.id, (sh) => ({
                          ...sh,
                          timeProgress: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    {selectedShot.timeProgress !== undefined && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            timeProgress: undefined,
                          }))
                        }
                        className="text-[10px] text-slate-400 hover:text-amber-300 cursor-pointer shrink-0"
                      >
                        تلقائي
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* Full Camera Keyframes (Z, X, Y, R start->end) */}
                <div className="rounded-lg border border-white/10 bg-[#0B0D12] p-3 space-y-2.5">
                  <div className="font-bold text-slate-300">الكاميرا (بداية ← نهاية: Zoom / X / Y / ميل)</div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Z بداية</span>
                      <input
                        type="number"
                        step={0.05}
                        min={0.6}
                        max={3.5}
                        aria-label="زوم الكاميرا بداية"
                        value={selectedShot.camStart.z}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camStart: { ...sh.camStart, z: Number(e.target.value) || 1.3 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Z نهاية</span>
                      <input
                        type="number"
                        step={0.05}
                        min={0.6}
                        max={3.5}
                        aria-label="زوم الكاميرا نهاية"
                        value={selectedShot.camEnd.z}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camEnd: { ...sh.camEnd, z: Number(e.target.value) || 1.35 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">X بداية</span>
                      <input
                        type="number"
                        aria-label="موقع الكاميرا X بداية"
                        value={Math.round(selectedShot.camStart.x)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camStart: { ...sh.camStart, x: Number(e.target.value) || 540 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">X نهاية</span>
                      <input
                        type="number"
                        aria-label="موقع الكاميرا X نهاية"
                        value={Math.round(selectedShot.camEnd.x)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camEnd: { ...sh.camEnd, x: Number(e.target.value) || 540 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Y بداية</span>
                      <input
                        type="number"
                        aria-label="موقع الكاميرا Y بداية"
                        value={Math.round(selectedShot.camStart.y)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camStart: { ...sh.camStart, y: Number(e.target.value) || 960 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Y نهاية</span>
                      <input
                        type="number"
                        aria-label="موقع الكاميرا Y نهاية"
                        value={Math.round(selectedShot.camEnd.y)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camEnd: { ...sh.camEnd, y: Number(e.target.value) || 960 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">ميل R بداية</span>
                      <input
                        type="number"
                        step={1}
                        min={-30}
                        max={30}
                        aria-label="ميل الكاميرا R بداية"
                        value={selectedShot.camStart.r ?? 0}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camStart: { ...sh.camStart, r: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">ميل R نهاية</span>
                      <input
                        type="number"
                        step={1}
                        min={-30}
                        max={30}
                        aria-label="ميل الكاميرا R نهاية"
                        value={selectedShot.camEnd.r ?? 0}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            camEnd: { ...sh.camEnd, r: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Full Lighting, Cover Layers, Shake & Effect */}
                <div className="rounded-lg border border-white/10 bg-[#0B0D12] p-3 space-y-2.5">
                  <div className="font-bold text-slate-300">الإضاءة والطبقات والمؤثر البصري</div>

                  <div className="grid grid-cols-5 gap-2 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block">لون النور</span>
                      <input
                        type="color"
                        aria-label="لون الإضاءة"
                        value={selectedShot.light.color}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, color: e.target.value },
                          }))
                        }
                        className="h-7 w-full rounded border border-white/10 bg-[#12151E] cursor-pointer"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">X إضاءة</span>
                      <input
                        type="number"
                        aria-label="موقع الإضاءة X"
                        value={Math.round(selectedShot.light.x)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, x: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Y إضاءة</span>
                      <input
                        type="number"
                        aria-label="موقع الإضاءة Y"
                        value={Math.round(selectedShot.light.y)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, y: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">نطاق R</span>
                      <input
                        type="number"
                        step={50}
                        min={150}
                        max={2200}
                        aria-label="نطاق الإضاءة"
                        value={Math.round(selectedShot.light.r)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, r: Math.max(150, Number(e.target.value) || 800) },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">توهج</span>
                      <input
                        type="number"
                        step={0.05}
                        min={0}
                        max={1}
                        aria-label="قوة التوهج"
                        value={Number((selectedShot.light.glow ?? 0.45).toFixed(2))}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: {
                              ...sh.light,
                              glow: Math.max(0, Math.min(1, Number(e.target.value) || 0)),
                            },
                          }))
                        }
                        className="w-full rounded border border-white/10 bg-[#12151E] py-1 text-center font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                      <span>الظلام</span>
                      <input
                        type="range"
                        min={0}
                        max={0.95}
                        step={0.05}
                        aria-label="شدة الظلام المحيط"
                        value={selectedShot.light.dark}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, dark: Number(e.target.value) },
                          }))
                        }
                        className="w-20 accent-amber-500"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedShot.light.followProp)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            light: { ...sh.light, followProp: e.target.checked },
                          }))
                        }
                        className="accent-amber-500"
                      />
                      تتبع الأداة
                    </label>
                    <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedShot.blanketCover)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            blanketCover: e.target.checked,
                          }))
                        }
                        className="accent-amber-500"
                      />
                      بطانية
                    </label>
                    <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedShot.deskCover)}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            deskCover: e.target.checked,
                          }))
                        }
                        className="accent-amber-500"
                      />
                      مكتب أمامي
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                    <select
                      aria-label="المؤثر البصري"
                      value={selectedShot.effect?.type || 'none'}
                      onChange={(e) => {
                        const type = e.target.value as EffectMarkType;
                        onUpdateShot(selectedShot.id, (sh) => ({
                          ...sh,
                          effect: type === 'none' ? undefined : { ...sh.effect, type, text: sh.effect?.text || '!' },
                        }));
                      }}
                      className="rounded border border-white/10 bg-[#12151E] px-2 py-1 text-slate-100"
                    >
                      {EFFECT_OPTIONS.map((ef) => (
                        <option key={ef.value} value={ef.value}>{ef.label}</option>
                      ))}
                    </select>
                    {selectedShot.effect && (
                      <>
                        <input
                          type="text"
                          aria-label="نص المؤثر البصري"
                          placeholder="نص"
                          value={selectedShot.effect.text || ''}
                          onChange={(e) =>
                            onUpdateShot(selectedShot.id, (sh) => ({
                              ...sh,
                              effect: sh.effect ? { ...sh.effect, text: e.target.value } : undefined,
                            }))
                          }
                          className="w-16 rounded border border-white/10 bg-[#12151E] px-2 py-1 text-slate-100"
                        />
                        <input
                          type="number"
                          aria-label="موقع المؤثر X"
                          placeholder="X"
                          value={selectedShot.effect.x !== undefined ? Math.round(selectedShot.effect.x) : ''}
                          onChange={(e) =>
                            onUpdateShot(selectedShot.id, (sh) => ({
                              ...sh,
                              effect: sh.effect
                                ? { ...sh.effect, x: e.target.value === '' ? undefined : Number(e.target.value) }
                                : undefined,
                            }))
                          }
                          className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono text-slate-100"
                        />
                        <input
                          type="number"
                          aria-label="موقع المؤثر Y"
                          placeholder="Y"
                          value={selectedShot.effect.y !== undefined ? Math.round(selectedShot.effect.y) : ''}
                          onChange={(e) =>
                            onUpdateShot(selectedShot.id, (sh) => ({
                              ...sh,
                              effect: sh.effect
                                ? { ...sh.effect, y: e.target.value === '' ? undefined : Number(e.target.value) }
                                : undefined,
                            }))
                          }
                          className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono text-slate-100"
                        />
                      </>
                    )}
                    <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedShot.shakeAt !== undefined}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            shakeAt: e.target.checked ? 0.18 : undefined,
                          }))
                        }
                        className="accent-amber-500"
                      />
                      اهتزاز
                    </label>
                    {selectedShot.shakeAt !== undefined && (
                      <input
                        type="number"
                        step={0.05}
                        min={0}
                        max={30}
                        aria-label="توقيت الاهتزاز بالثواني"
                        value={selectedShot.shakeAt}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.id, (sh) => ({
                            ...sh,
                            shakeAt: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono text-amber-300"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SFX CUES */}
          {activeTab === 'sfx' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-300">
                  المؤثرات الصوتية ({project.cues.length})
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SFX_QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        const tCue = Number((selectedShot.start + 0.1).toFixed(2));
                        onUpdateProject((p) => ({
                          ...p,
                          cues: [...p.cues, { t: tCue, name: preset.name, gainDb: -3, d: 0.7 }].sort(
                            (a, b) => a.t - b.t
                          ),
                        }));
                        previewSfx(preset.name, { d: 0.7, gainDb: -3 });
                      }}
                      className="rounded border border-white/10 bg-[#0B0D12] px-2 py-1 text-[11px] font-semibold text-amber-300 hover:border-amber-500/50 cursor-pointer"
                    >
                      + {preset.label}
                    </button>
                  ))}
                  <div className="min-w-[190px]">
                    <SearchablePicker<SfxName>
                      ariaLabel="اختيار مؤثر صوتي لإضافته"
                      title="المؤثرات الصوتية (21 صوت مصنف)"
                      value=""
                      actionButtonLabel={`+ إضافة مؤثر عند ${selectedShot.start.toFixed(1)}s`}
                      options={SFX_CATALOG}
                      onPreviewOption={(name) => previewSfx(name, { d: 0.7, gainDb: -3 })}
                      previewButtonTitle="سماع"
                      onChange={(name) => {
                        const tCue = Number((selectedShot.start + 0.1).toFixed(2));
                        onUpdateProject((p) => ({
                          ...p,
                          cues: [...p.cues, { t: tCue, name, gainDb: -3, d: 0.7 }].sort(
                            (a, b) => a.t - b.t
                          ),
                        }));
                        previewSfx(name, { d: 0.7, gainDb: -3 });
                      }}
                      searchPlaceholder="ابحث عن صوت (كلاكس، تصفيق، كاشير، بوب...)"
                      triggerClassName="bg-amber-500 text-slate-950 font-bold border-amber-400 hover:bg-amber-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.cues.map((cue, idx) => (
                  <div
                    key={`${cue.t}-${cue.name}-${idx}`}
                    className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-1.5 text-xs"
                  >
                    <label className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      توقيت
                      <input
                        type="number"
                        step={0.1}
                        min={0}
                        max={project.duration}
                        aria-label={`توقيت المؤثر ${idx + 1}`}
                        value={Number(cue.t.toFixed(1))}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            cues: p.cues.map((c, i) =>
                              i === idx ? { ...c, t: Math.max(0, Number(e.target.value) || 0) } : c
                            ),
                          }))
                        }
                        className="w-12 rounded bg-[#12151E] px-1 py-0.5 text-center font-mono tabular-nums text-amber-400"
                      />
                    </label>
                    <div className="min-w-[165px]">
                      <SearchablePicker<SfxName>
                        ariaLabel={`نوع المؤثر ${idx + 1}`}
                        title="تغيير المؤثر الصوتي"
                        value={cue.name}
                        options={SFX_CATALOG}
                        onPreviewOption={(name) => previewSfx(name, { d: cue.d, gainDb: cue.gainDb })}
                        previewButtonTitle="سماع"
                        onChange={(name) =>
                          onUpdateProject((p) => ({
                            ...p,
                            cues: p.cues.map((c, i) =>
                              i === idx ? { ...c, name } : c
                            ),
                          }))
                        }
                        triggerClassName="py-1 text-[11px]"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      dB
                      <input
                        type="number"
                        step={1}
                        min={-24}
                        max={6}
                        aria-label={`شدة الصوت dB للمؤثر ${idx + 1}`}
                        value={cue.gainDb}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            cues: p.cues.map((c, i) =>
                              i === idx
                                ? { ...c, gainDb: Math.max(-24, Math.min(6, Number(e.target.value) || 0)) }
                                : c
                            ),
                          }))
                        }
                        className="w-11 rounded bg-[#12151E] px-1 py-0.5 text-center font-mono tabular-nums text-slate-200"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      المدة
                      <input
                        type="number"
                        step={0.1}
                        min={0.1}
                        max={5}
                        aria-label={`مدة المؤثر ${idx + 1}`}
                        value={cue.d ?? 0.7}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            cues: p.cues.map((c, i) =>
                              i === idx
                                ? { ...c, d: Math.max(0.1, Math.min(5, Number(e.target.value) || 0.7)) }
                                : c
                            ),
                          }))
                        }
                        className="w-11 rounded bg-[#12151E] px-1 py-0.5 text-center font-mono tabular-nums text-slate-200"
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={`سماع ${cue.name} ${idx + 1}`}
                      onClick={() => previewSfx(cue.name, { d: cue.d, gainDb: cue.gainDb })}
                      className="text-slate-400 hover:text-amber-400 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`حذف ${cue.name} ${idx + 1}`}
                      onClick={() =>
                        onUpdateProject((p) => ({
                          ...p,
                          cues: p.cues.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Editable Caption & Hashtags */}
      <section className="rounded-xl border border-white/10 bg-[#12151E] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-300">كابشن وهاشتاج النشر (قابل للتعديل):</div>
          <button
            type="button"
            onClick={copyCaption}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
          >
            {copiedCaption ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedCaption ? 'تم النسخ' : 'نسخ الكابشن'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            aria-label="نص الكابشن"
            placeholder="اكتب كابشن الفيديو هنا..."
            value={project.captionSuggestion || ''}
            onChange={(e) =>
              onUpdateProject((p) => ({ ...p, captionSuggestion: e.target.value }))
            }
            className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-slate-100 focus:border-amber-500 focus:outline-none"
          />
          <input
            type="text"
            aria-label="الهاشتاجات"
            placeholder="#ستيك_مان #كوميديا"
            value={(project.hashtags || []).join(' ')}
            onChange={(e) =>
              onUpdateProject((p) => ({
                ...p,
                hashtags: e.target.value
                  .split(/\s+/)
                  .map((t) => t.trim())
                  .filter(Boolean),
              }))
            }
            className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-amber-300 focus:border-amber-500 focus:outline-none"
          />
        </div>
      </section>
    </div>
  );
};
