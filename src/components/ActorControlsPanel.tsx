import React from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import type {
  CharacterActorConfig,
  PropType,
  ShotConfig,
  StickAccessories,
  StickEyeType,
  StickMouthType,
  StickOutfitType,
  StickPoseName,
} from '../types/stickman';
import { createDefaultActor, duplicateActorInShot } from '../engine/projectOps';
import {
  CHARACTER_TEMPLATES,
  OUTFIT_CATALOG,
  POSE_CATALOG,
  PROP_CATALOG,
  SYMPTOM_PRESETS,
} from '../engine/catalog';
import { SearchablePicker, type PickerOption } from './SearchablePicker';

const POSE_END_OPTIONS: Array<PickerOption<StickPoseName | ''>> = [
  { value: '', label: 'نفس البداية (ثابت)', category: 'إعداد افتراضي' },
  ...POSE_CATALOG,
];

const EYE_OPTIONS: StickEyeType[] = [
  'open',
  'wide',
  'closed',
  'happy',
  'tired',
  'angry',
  'side',
  'dead',
];

const MOUTH_OPTIONS: StickMouthType[] = [
  'smile',
  'grin',
  'flat',
  'frown',
  'wavy',
  'open',
  'O',
  'scream',
];

type ToggleableAccessoryKey =
  | 'cap'
  | 'hijab'
  | 'hair'
  | 'beard'
  | 'tie'
  | 'glasses'
  | 'mustache'
  | 'tarboosh'
  | 'crown'
  | 'turban'
  | 'sunglasses'
  | 'headphones'
  | 'bowtie'
  | 'scarf'
  | 'medicalMask'
  | 'backpack';

const ACCESSORY_DEFS: Array<{
  key: ToggleableAccessoryKey;
  label: string;
  defaultColor: string;
}> = [
  { key: 'cap', label: 'كاب', defaultColor: '#c8231f' },
  { key: 'tarboosh', label: 'طربوش', defaultColor: '#991b1b' },
  { key: 'turban', label: 'عمامة', defaultColor: '#e2e8f0' },
  { key: 'crown', label: 'تاج', defaultColor: '#f59e0b' },
  { key: 'hijab', label: 'حجاب', defaultColor: '#8e44ad' },
  { key: 'hair', label: 'شعر', defaultColor: '#2b2623' },
  { key: 'beard', label: 'دقن', defaultColor: '#2b2623' },
  { key: 'mustache', label: 'شنب', defaultColor: '#2b2623' },
  { key: 'glasses', label: 'نظارة', defaultColor: '#2b2623' },
  { key: 'sunglasses', label: 'نظارة شمس', defaultColor: '#0f172a' },
  { key: 'headphones', label: 'سماعة رأس', defaultColor: '#ef4444' },
  { key: 'medicalMask', label: 'كمامة طبية', defaultColor: '#bae6fd' },
  { key: 'tie', label: 'كرافتة', defaultColor: '#1d4ed8' },
  { key: 'bowtie', label: 'فيونكة', defaultColor: '#b91c1c' },
  { key: 'scarf', label: 'كوفية / شال', defaultColor: '#dc2626' },
  { key: 'backpack', label: 'شنطة ضهر', defaultColor: '#b45309' },
];

const OVERLAY_DEFS: Array<{
  key: 'sweat' | 'tear' | 'blush' | 'drool' | 'lids' | 'dizzy' | 'fever';
  label: string;
}> = [
  { key: 'dizzy', label: 'دوخة ونجوم' },
  { key: 'fever', label: 'سخونية وحرارة' },
  { key: 'sweat', label: 'عرق' },
  { key: 'tear', label: 'دموع' },
  { key: 'blush', label: 'خجل' },
  { key: 'drool', label: 'نوم/لعاب' },
  { key: 'lids', label: 'نعاس (جفون)' },
];

interface ActorControlsPanelProps {
  shot: ShotConfig;
  selectedActorIdx: number;
  onSelectActorIdx: (idx: number) => void;
  onUpdateShot: (shotId: string, updater: (shot: ShotConfig) => ShotConfig) => void;
}

export const ActorControlsPanel: React.FC<ActorControlsPanelProps> = ({
  shot,
  selectedActorIdx,
  onSelectActorIdx,
  onUpdateShot,
}) => {
  const actors = shot.actors || [];
  const safeActorIdx = Math.min(selectedActorIdx, Math.max(0, actors.length - 1));
  const activeActor = actors[safeActorIdx];

  const updateActor = (actorIdx: number, patch: Partial<CharacterActorConfig>) => {
    onUpdateShot(shot.id, (sh) => ({
      ...sh,
      actors: sh.actors.map((a, idx) => (idx === actorIdx ? { ...a, ...patch } : a)),
    }));
  };

  const updateAcc = (actorIdx: number, patch: Partial<StickAccessories>) => {
    const curr = actors[actorIdx];
    if (!curr) return;
    updateActor(actorIdx, { acc: { ...curr.acc, ...patch } });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {actors.map((act, idx) => (
            <button
              key={act.id}
              type="button"
              onClick={() => onSelectActorIdx(idx)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                idx === safeActorIdx
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-white/10 bg-[#0B0D12] text-slate-300 hover:border-white/25'
              }`}
            >
              {idx + 1}. {act.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const nextIdx = actors.length;
              onUpdateShot(shot.id, (sh) => ({
                ...sh,
                actors: [...sh.actors, createDefaultActor(nextIdx)],
              }));
              onSelectActorIdx(nextIdx);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-amber-500/50 bg-amber-500/5 px-3 py-1.5 text-xs font-bold text-amber-400 hover:bg-amber-500/15 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            إضافة شخصية
          </button>
        </div>

        {activeActor && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const nextIdx = actors.length;
                onUpdateShot(shot.id, (sh) => duplicateActorInShot(sh, safeActorIdx));
                onSelectActorIdx(nextIdx);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#0B0D12] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-amber-500/50 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              تكرار الشخصية
            </button>
            {actors.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  onUpdateShot(shot.id, (sh) => ({
                    ...sh,
                    actors: sh.actors.filter((_, idx) => idx !== safeActorIdx),
                  }));
                  onSelectActorIdx(Math.max(0, safeActorIdx - 1));
                }}
                className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/30 px-2.5 py-1 text-xs text-red-300 hover:bg-red-950/60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                حذف الشخصية
              </button>
            )}
          </div>
        )}
      </div>

      {activeActor && (
        <div className="space-y-4">
          {/* Row 1: Name, Direction, Poses, Eyes, Mouth */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">اسم الشخصية</label>
              <input
                type="text"
                aria-label="اسم الشخصية"
                value={activeActor.name}
                onChange={(e) => updateActor(safeActorIdx, { name: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-xs text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">الاتجاه</label>
              <select
                aria-label="اتجاه الشخصية"
                value={String(activeActor.dir ?? 1)}
                onChange={(e) =>
                  updateActor(safeActorIdx, { dir: Number(e.target.value) as 1 | -1 | 0 })
                }
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-xs text-slate-100"
              >
                <option value="1">يمين (1)</option>
                <option value="-1">شمال (-1)</option>
                <option value="0">أمام (0)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">حركة البداية</label>
              <SearchablePicker
                value={activeActor.pose}
                options={POSE_CATALOG}
                onChange={(val) => updateActor(safeActorIdx, { pose: val as StickPoseName })}
                ariaLabel="حركة البداية"
                title={`مكتبة الحركات والأنيميشن (${POSE_CATALOG.length} حركة مصنفة)`}
                searchPlaceholder="ابحث عن حركة (رقصة، سيلفي، ملاكمة، تسلل...)"
                triggerClassName="bg-[#0B0D12] py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">حركة النهاية</label>
              <SearchablePicker
                value={activeActor.poseEnd || ''}
                options={POSE_END_OPTIONS}
                onChange={(val) =>
                  updateActor(safeActorIdx, {
                    poseEnd: val ? (val as StickPoseName) : undefined,
                  })
                }
                ariaLabel="حركة النهاية"
                title={`حركة النهاية (${POSE_CATALOG.length} حركة مصنفة)`}
                searchPlaceholder="ابحث عن حركة نهاية أو اختر نفس البداية..."
                triggerClassName="bg-[#0B0D12] py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">العيون</label>
              <select
                aria-label="العيون"
                value={activeActor.eyes}
                onChange={(e) =>
                  updateActor(safeActorIdx, { eyes: e.target.value as StickEyeType })
                }
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-xs text-slate-100"
              >
                {EYE_OPTIONS.map((ey) => (
                  <option key={ey} value={ey}>{ey}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">الفم</label>
              <select
                aria-label="الفم"
                value={activeActor.mouth}
                onChange={(e) =>
                  updateActor(safeActorIdx, { mouth: e.target.value as StickMouthType })
                }
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-xs text-slate-100"
              >
                {MOUTH_OPTIONS.map((mo) => (
                  <option key={mo} value={mo}>{mo}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Locomotion X, Y, Scale Start->End */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">مسار X:</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  aria-label="موقع X بالبداية"
                  value={Math.round(activeActor.x)}
                  onChange={(e) => updateActor(safeActorIdx, { x: Number(e.target.value) || 0 })}
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                />
                <span className="text-slate-500">←</span>
                <input
                  type="number"
                  aria-label="موقع X بالنهاية"
                  placeholder="ثابت"
                  value={activeActor.xEnd !== undefined ? Math.round(activeActor.xEnd) : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      xEnd: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">مسار Y:</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  aria-label="موقع Y بالبداية"
                  value={Math.round(activeActor.y)}
                  onChange={(e) => updateActor(safeActorIdx, { y: Number(e.target.value) || 0 })}
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                />
                <span className="text-slate-500">←</span>
                <input
                  type="number"
                  aria-label="موقع Y بالنهاية"
                  placeholder="ثابت"
                  value={activeActor.yEnd !== undefined ? Math.round(activeActor.yEnd) : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      yEnd: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">الحجم:</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step={0.05}
                  min={0.3}
                  max={3}
                  aria-label="حجم الشخصية"
                  value={activeActor.s ?? 1.15}
                  onChange={(e) =>
                    updateActor(safeActorIdx, { s: Number(e.target.value) || 1.15 })
                  }
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
                />
                <span className="text-slate-500">←</span>
                <input
                  type="number"
                  step={0.05}
                  min={0.3}
                  max={3}
                  aria-label="حجم الشخصية بالنهاية"
                  placeholder="ثابت"
                  value={activeActor.sEnd !== undefined ? activeActor.sEnd : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      sEnd: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Pose speed, Lean, Head tilt, Visibility toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">سرعة الحركة:</span>
              <input
                type="number"
                step={0.1}
                min={0.2}
                max={4}
                aria-label="سرعة الحركة"
                value={activeActor.poseSpeed ?? 1}
                onChange={(e) =>
                  updateActor(safeActorIdx, { poseSpeed: Math.max(0.2, Number(e.target.value) || 1) })
                }
                className="w-16 rounded border border-white/10 bg-[#12151E] px-1.5 py-1 text-center font-mono tabular-nums text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">ميل الجسم:</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step={2}
                  min={-45}
                  max={45}
                  aria-label="ميل الجسم بالبداية"
                  placeholder="تلقائي"
                  value={activeActor.lean !== undefined ? activeActor.lean : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      lean: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
                <span className="text-slate-500">←</span>
                <input
                  type="number"
                  step={2}
                  min={-45}
                  max={45}
                  aria-label="ميل الجسم بالنهاية"
                  placeholder="ثابت"
                  value={activeActor.leanEnd !== undefined ? activeActor.leanEnd : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      leanEnd: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <span className="text-slate-400">ميل الرأس:</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step={2}
                  min={-45}
                  max={45}
                  aria-label="ميل الرأس بالبداية"
                  placeholder="0"
                  value={activeActor.head !== undefined ? activeActor.head : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      head: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
                <span className="text-slate-500">←</span>
                <input
                  type="number"
                  step={2}
                  min={-45}
                  max={45}
                  aria-label="ميل الرأس بالنهاية"
                  placeholder="ثابت"
                  value={activeActor.headEnd !== undefined ? activeActor.headEnd : ''}
                  onChange={(e) =>
                    updateActor(safeActorIdx, {
                      headEnd: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-14 rounded border border-white/10 bg-[#12151E] px-1 py-1 text-center font-mono tabular-nums text-slate-100 placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
              <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(activeActor.mouthTalk)}
                  onChange={(e) => updateActor(safeActorIdx, { mouthTalk: e.target.checked })}
                  className="accent-amber-500"
                />
                يتكلم
              </label>
              <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(activeActor.hiddenLegs)}
                  onChange={(e) => updateActor(safeActorIdx, { hiddenLegs: e.target.checked })}
                  className="accent-amber-500"
                />
                إخفاء الأرجل
              </label>
              <label className="inline-flex items-center gap-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(activeActor.hiddenArms)}
                  onChange={(e) => updateActor(safeActorIdx, { hiddenArms: e.target.checked })}
                  className="accent-amber-500"
                />
                إخفاء الأذرع
              </label>
            </div>
          </div>

          {/* Row 4: Prop + Hand + World XY + Text */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">الأداة (Prop)</label>
              <SearchablePicker<PropType>
                ariaLabel="الأداة"
                title="اختيار الأداة (152 أداة مصنفة)"
                value={activeActor.prop || 'none'}
                options={PROP_CATALOG}
                onChange={(val) => updateActor(safeActorIdx, { prop: val })}
                searchPlaceholder="ابحث عن أداة (شاورما، موبايل، مفتاح، دواء...)"
                triggerClassName="bg-[#0B0D12] py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">مكان الأداة</label>
              <select
                aria-label="مكان الأداة"
                value={activeActor.propHand || 'handR'}
                onChange={(e) =>
                  updateActor(safeActorIdx, {
                    propHand: e.target.value as 'handL' | 'handR' | 'world',
                  })
                }
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-xs text-slate-100"
              >
                <option value="handR">اليد اليمنى</option>
                <option value="handL">اليد اليسرى</option>
                <option value="world">ثابتة في المشهد</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">نص على الأداة</label>
              <input
                type="text"
                aria-label="نص على الأداة"
                placeholder="مثلاً: 50 ج"
                value={activeActor.propText || ''}
                onChange={(e) => updateActor(safeActorIdx, { propText: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2.5 py-2 text-xs text-slate-100"
              />
            </div>
            {activeActor.propHand === 'world' && (
              <div className="space-y-1">
                <label className="block text-[11px] text-slate-400">إحداثيات الأداة (X / Y)</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    aria-label="موقع الأداة X"
                    value={Math.round(activeActor.propX ?? activeActor.x + 120)}
                    onChange={(e) => updateActor(safeActorIdx, { propX: Number(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-center font-mono text-xs text-slate-100"
                  />
                  <input
                    type="number"
                    aria-label="موقع الأداة Y"
                    value={Math.round(activeActor.propY ?? activeActor.y - 60)}
                    onChange={(e) => updateActor(safeActorIdx, { propY: Number(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-2 py-2 text-center font-mono text-xs text-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Row 5: Outfit / Clothes + Accessories with custom color pickers */}
          <div className="rounded-lg border border-white/10 bg-[#0B0D12] p-3 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-2.5">
              <div className="text-[11px] font-bold text-slate-300">الملابس والزي (Clothes)</div>
              <div className="flex flex-wrap items-center gap-2 min-w-[230px]">
                <div className="min-w-[210px] flex-1">
                  <SearchablePicker<StickOutfitType>
                    ariaLabel="الملابس والزي"
                    title="اختيار الملابس والزي (41 طقم مصنف)"
                    value={activeActor.acc?.outfit || 'none'}
                    options={OUTFIT_CATALOG.map((o) => ({
                      value: o.value,
                      label: o.label,
                      category: o.category,
                      colorSwatch: o.value === 'none' ? undefined : o.defaultColor,
                    }))}
                    onChange={(nextOutfit) => {
                      if (nextOutfit === 'none') {
                        updateAcc(safeActorIdx, { outfit: undefined, outfitColor: undefined });
                      } else {
                        const def = OUTFIT_CATALOG.find((o) => o.value === nextOutfit);
                        const keepColor =
                          activeActor.acc?.outfit && activeActor.acc?.outfit !== 'none'
                            ? activeActor.acc.outfitColor
                            : undefined;
                        updateAcc(safeActorIdx, {
                          outfit: nextOutfit,
                          outfitColor: keepColor || def?.defaultColor || '#2563eb',
                        });
                      }
                    }}
                    searchPlaceholder="ابحث عن لبس (بدلة، شيف، فضاء، جلباب...)"
                  />
                </div>
                {activeActor.acc?.outfit && activeActor.acc.outfit !== 'none' && (
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300">
                    <span>لون اللبس</span>
                    <input
                      type="color"
                      aria-label="لون الملابس"
                      value={
                        activeActor.acc.outfitColor && activeActor.acc.outfitColor.startsWith('#')
                          ? activeActor.acc.outfitColor
                          : OUTFIT_CATALOG.find((o) => o.value === activeActor.acc?.outfit)?.defaultColor || '#2563eb'
                      }
                      onChange={(e) => updateAcc(safeActorIdx, { outfitColor: e.target.value })}
                      className="h-5 w-6 rounded border border-white/20 bg-transparent cursor-pointer"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-300">الإكسسوارات والمظهر (مع اختيار اللون)</div>
              <div className="flex flex-wrap gap-2">
                {ACCESSORY_DEFS.map((accDef) => {
                  const val = activeActor.acc?.[accDef.key];
                  const enabled = Boolean(val);
                  return (
                    <div
                      key={accDef.key}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 ${
                        enabled
                          ? 'border-amber-500/60 bg-amber-500/10'
                          : 'border-white/10 bg-[#12151E]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={enabled}
                        onClick={() =>
                          updateAcc(safeActorIdx, {
                            [accDef.key]: enabled ? undefined : accDef.defaultColor,
                          })
                        }
                        className={`text-[11px] font-semibold cursor-pointer ${
                          enabled ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {accDef.label}
                      </button>
                      {enabled && (
                        <input
                          type="color"
                          aria-label={`لون ${accDef.label}`}
                          value={val && val.startsWith('#') ? val : accDef.defaultColor}
                          onChange={(e) => updateAcc(safeActorIdx, { [accDef.key]: e.target.value })}
                          className="h-5 w-6 rounded border border-white/20 bg-transparent cursor-pointer"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 6: Quick Character Template + Symptom Presets + Emotion/Symptom Sliders */}
          <div className="rounded-lg border border-white/10 bg-[#0B0D12] p-3 space-y-3 text-xs">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-300">شخصية جاهزة (شكل مختلف بضغطة واحدة)</div>
              <div className="flex flex-wrap gap-1.5">
                {CHARACTER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      updateActor(safeActorIdx, {
                        name: tpl.name,
                        s: tpl.s,
                        acc: {
                          ...tpl.acc,
                          sweat: activeActor.acc?.sweat,
                          tear: activeActor.acc?.tear,
                          blush: activeActor.acc?.blush,
                          drool: activeActor.acc?.drool,
                          lids: activeActor.acc?.lids,
                          dizzy: activeActor.acc?.dizzy,
                          fever: activeActor.acc?.fever,
                        },
                      })
                    }
                    className="rounded-md border border-white/15 bg-[#12151E] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300">الأعراض والحالات الجاهزة</span>
                <button
                  type="button"
                  onClick={() =>
                    updateAcc(safeActorIdx, {
                      sweat: undefined,
                      tear: undefined,
                      blush: undefined,
                      drool: undefined,
                      lids: undefined,
                      dizzy: undefined,
                      fever: undefined,
                    })
                  }
                  className="text-[10px] text-slate-400 hover:text-amber-300 cursor-pointer"
                >
                  مسح الأعراض
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOM_PRESETS.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() =>
                      updateActor(safeActorIdx, {
                        eyes: sp.eyes,
                        mouth: sp.mouth,
                        acc: { ...activeActor.acc, ...sp.accPatch },
                      })
                    }
                    className="rounded-md border border-white/15 bg-[#12151E] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-2.5 space-y-2">
              <div className="text-[11px] font-bold text-slate-300">ضبط الأعراض والتعابير (0 – 1)</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {OVERLAY_DEFS.map((ov) => {
                  const val = activeActor.acc?.[ov.key] ?? 0;
                  return (
                    <label key={ov.key} className="space-y-1 block">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{ov.label}</span>
                        <span className="font-mono text-amber-300">{val.toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        aria-label={ov.label}
                        value={val}
                        onChange={(e) => {
                          const num = Number(e.target.value);
                          updateAcc(safeActorIdx, { [ov.key]: num > 0 ? num : undefined });
                        }}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
