import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Info } from 'lucide-react';
import type { HomeSectionConfig } from '../types';

interface HomeSectionsTabProps {
  sections: HomeSectionConfig[];
  onSave: (next: HomeSectionConfig[]) => void;
}

export function HomeSectionsTab({ sections, onSave }: HomeSectionsTabProps) {
  const [items, setItems] = useState<HomeSectionConfig[]>(() =>
    [...sections].sort((a, b) => a.order - b.order),
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const commit = (next: HomeSectionConfig[], msg: string) => {
    const normalized = next.map((item, idx) => ({ ...item, order: idx + 1 }));
    setItems(normalized);
    onSave(normalized);
    setSavedNotice(msg);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commit(copy, 'ترتیب بخش‌های صفحه اصلی ذخیره شد.');
  };

  const handleToggle = (id: string) => {
    const next = items.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s,
    );
    commit(next, 'وضعیت نمایش بخش صفحه اصلی به‌روزرسانی شد.');
  };

  const handleTitleChange = (id: string, title: string) => {
    setItems((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title } : s)),
    );
  };

  const handleCountChange = (id: string, value: string) => {
    const num = Math.max(1, Math.min(12, Number(value) || 1));
    setItems((prev) =>
      prev.map((s) => (s.id === id ? { ...s, itemCount: num } : s)),
    );
  };

  return (
    <div className="space-y-5" data-testid="settings-home-sections-tab">
      <div className="flex items-start gap-2.5 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] leading-6 text-zohor-text">
        <Info className="mt-1 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
        <span>
          مدیریت اسلایدر و بنرهای مرکزی صفحه اصلی همچنان در ماژول مستقل{' '}
          <strong className="font-semibold">«مدیریت بنرها»</strong> (مرحله ۳)
          انجام می‌شود و در این بخش بدون بازنویسی آن، ترتیب، عنوان، تعداد نمایش و
          فعال/غیرفعال بودن سایر بخش‌های محتوایی صفحه اصلی کنترل می‌گردد.
        </span>
      </div>

      {savedNotice && (
        <div
          role="status"
          data-testid="settings-home-saved"
          className="flex items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 py-2.5 text-[12.5px] text-zohor-text"
        >
          <Check className="h-4 w-4 text-zohor-primary" strokeWidth={2} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {items.map((sec, idx) => (
          <div
            key={sec.id}
            data-testid={`home-section-row-${sec.id}`}
            className={`zohor-card p-4 ${!sec.enabled ? 'opacity-65' : ''}`}
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
              <div className="flex items-center gap-2.5 lg:col-span-4">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zohor-border bg-zohor-cream-subtle text-[12px] font-semibold zohor-numerals">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  data-testid={`home-section-title-${sec.id}`}
                  value={sec.title}
                  onChange={(e) => handleTitleChange(sec.id, e.target.value)}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] font-medium text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>

              <div className="text-[12px] text-zohor-secondary lg:col-span-3">
                {sec.subtitle}
              </div>

              <div className="flex items-center gap-2 lg:col-span-2">
                <label className="text-[12px] text-zohor-secondary whitespace-nowrap">
                  تعداد نمایش:
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  data-testid={`home-section-count-${sec.id}`}
                  value={sec.itemCount}
                  onChange={(e) => handleCountChange(sec.id, e.target.value)}
                  className="h-9 w-16 rounded-lg border border-zohor-border bg-zohor-surface px-2 text-center text-[12.5px] text-zohor-text zohor-numerals"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 lg:col-span-3">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  data-testid={`home-section-up-${sec.id}`}
                  aria-label="بالا"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  data-testid={`home-section-down-${sec.id}`}
                  aria-label="پایین"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(sec.id)}
                  data-testid={`home-section-toggle-${sec.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  {sec.enabled ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      غیرفعال
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      فعال‌سازی
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            commit(
              items.map((s) => ({ ...s, title: s.title.trim() || s.title })),
              'تغییرات عناوین و تعداد نمایش بخش‌های صفحه اصلی ذخیره شد.',
            )
          }
          data-testid="settings-home-save"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-6 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Check className="h-4 w-4" strokeWidth={2} />
          ذخیره چیدمان صفحه اصلی
        </button>
      </div>
    </div>
  );
}
