import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface PickerOption<T extends string = string> {
  value: T;
  label: string;
  category?: string;
  colorSwatch?: string;
}

interface SearchablePickerProps<T extends string = string> {
  value: T | '';
  options: Array<PickerOption<T>>;
  onChange: (val: T) => void;
  ariaLabel: string;
  title?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  triggerClassName?: string;
  actionButtonLabel?: string;
  onPreviewOption?: (val: T) => void;
  previewButtonTitle?: string;
}

export function SearchablePicker<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  title,
  placeholder = 'اختر...',
  searchPlaceholder = 'ابحث بالاسم أو التصنيف أو الكود...',
  triggerClassName = '',
  actionButtonLabel,
  onPreviewOption,
  previewButtonTitle = 'معاينة',
}: SearchablePickerProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('الكل');
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedItem = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const opt of options) {
      if (opt.category) seen.add(opt.category);
    }
    return seen.size > 0 ? ['الكل', ...Array.from(seen)] : [];
  }, [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((opt) => {
      if (activeCategory !== 'الكل' && opt.category !== activeCategory) return false;
      if (!q) return true;
      return (
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.category ? opt.category.toLowerCase().includes(q) : false)
      );
    });
  }, [options, activeCategory, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveCategory('الكل');
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setOpen(true)}
        className={`w-full rounded-lg border border-white/10 bg-[#12151E] px-2.5 py-1.5 text-right text-slate-200 hover:border-amber-400/50 transition flex items-center justify-between gap-2 cursor-pointer ${triggerClassName}`}
      >
        <span className="flex items-center gap-1.5 min-w-0 truncate">
          {selectedItem?.colorSwatch && (
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
              style={{ backgroundColor: selectedItem.colorSwatch }}
            />
          )}
          <span className="truncate text-[11px] font-medium">
            {actionButtonLabel ?? selectedItem?.label ?? placeholder}
          </span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0 text-[10px] text-slate-400 tabular-nums">
          <span>({options.length})</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label={title || ariaLabel}
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0F1219] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 bg-[#141824]">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-sm font-bold text-white truncate">{title || ariaLabel}</h3>
                <span className="text-[11px] text-amber-300 font-mono tabular-nums shrink-0">
                  {filtered.length} / {options.length}
                </span>
              </div>
              <button
                type="button"
                aria-label="إغلاق القائمة"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-white/10 space-y-2.5 bg-[#0B0D12]">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  aria-label={`بحث في ${title || ariaLabel}`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#12151E] pr-9 pl-9 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="مسح البحث"
                    onClick={() => setQuery('')}
                    className="absolute left-2.5 p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Tabs */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {categories.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-black'
                            : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Options Grid */}
            <div className="p-3 overflow-y-auto flex-1">
              {filtered.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-slate-400">لا توجد نتائج مطابقة لـ "{query}"</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCategory('الكل');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-amber-300 cursor-pointer"
                  >
                    عرض الكل
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filtered.map((opt) => {
                    const isSelected = value === opt.value;
                    return (
                      <div
                        key={opt.value}
                        className={`rounded-xl border transition flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-[#12151E] hover:border-white/25 hover:bg-white/5'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onChange(opt.value);
                            setOpen(false);
                          }}
                          className="flex-1 px-3 py-2 text-right flex items-center justify-between gap-2 min-w-0 cursor-pointer"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            {opt.colorSwatch && (
                              <span
                                className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                                style={{ backgroundColor: opt.colorSwatch }}
                              />
                            )}
                            <div className="min-w-0">
                              <div className={`text-xs font-bold truncate ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                                {opt.label}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate flex items-center gap-1.5">
                                {opt.category && <span>{opt.category}</span>}
                                <span className="font-mono">{opt.value}</span>
                              </div>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                        </button>
                        {onPreviewOption && (
                          <button
                            type="button"
                            onClick={() => onPreviewOption(opt.value)}
                            className="ml-2 px-2 py-1 rounded-lg bg-white/10 hover:bg-amber-500/20 text-[10px] font-bold text-slate-200 hover:text-amber-300 shrink-0 cursor-pointer"
                          >
                            {previewButtonTitle}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
