import { useState, type FormEvent } from 'react';
import { Check, Info, Search } from 'lucide-react';
import { SHARE_IMAGE_ASSET_OPTIONS } from '../sampleSiteSettings';
import type { SeoDemoSettings } from '../types';

interface SeoDemoTabProps {
  seo: SeoDemoSettings;
  onSave: (next: SeoDemoSettings) => void;
}

export function SeoDemoTab({ seo, onSave }: SeoDemoTabProps) {
  const [draft, setDraft] = useState<SeoDemoSettings>(seo);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.defaultTitleTemplate.trim() || !draft.defaultMetaDescription.trim()) {
      setError('الگوی عنوان پیش‌فرض و توضیحات متا نباید خالی باشد.');
      return;
    }
    setError(null);
    onSave({
      ...draft,
      defaultTitleTemplate: draft.defaultTitleTemplate.trim(),
      defaultMetaDescription: draft.defaultMetaDescription.trim(),
    });
    setSavedNotice('تنظیمات سئوی نمایشی در حافظه موقت ذخیره شد.');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-testid="settings-seo-tab"
    >
      <div className="flex items-start gap-2.5 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] leading-6 text-zohor-text">
        <Info className="mt-1 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
        <span>
          تنظیمات این بخش صرفاً <strong className="font-semibold">پیش‌نمایش رابط کاربری (SEO Demo)</strong>{' '}
          است؛ تولید واقعی متاتگ‌های سمت سرور (SSR / Sitemap / OpenGraph) در فاز
          توسعه Backend انجام خواهد شد.
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-zohor-border bg-zohor-cream px-4 py-3 text-[13px] font-medium text-zohor-text"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          data-testid="settings-seo-saved"
          className="flex items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 py-2.5 text-[12.5px] text-zohor-text"
        >
          <Check className="h-4 w-4 text-zohor-primary" strokeWidth={2} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="zohor-card p-5 space-y-4 lg:col-span-7">
          <h2 className="text-[15px] font-semibold text-zohor-text">
            الگوی متادیتای پیش‌فرض
          </h2>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              الگوی عنوان صفحات (از %s برای نام صفحه استفاده کنید) *
            </label>
            <input
              type="text"
              data-testid="seo-input-title-template"
              value={draft.defaultTitleTemplate}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  defaultTitleTemplate: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              توضیحات متای پیش‌فرض (Meta Description) *
            </label>
            <textarea
              rows={3}
              data-testid="seo-input-meta-desc"
              value={draft.defaultMetaDescription}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  defaultMetaDescription: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              تصویر پیش‌فرض اشتراک‌گذاری (دارایی‌های محلی)
            </label>
            <select
              value={draft.defaultShareImage}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  defaultShareImage: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            >
              {SHARE_IMAGE_ASSET_OPTIONS.map((opt) => (
                <option key={opt.path} value={opt.path}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Search Snippet & Share Card Preview */}
        <div className="zohor-card p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-zohor-text">
            <Search className="h-4 w-4 text-zohor-primary" />
            <span>پیش‌نمایش نمایشی نتیجه جست‌وجو و اشتراک</span>
          </div>

          <div className="rounded-xl border border-zohor-border bg-zohor-bg p-4 space-y-1.5">
            <div dir="ltr" className="text-right text-[11.5px] text-zohor-secondary">
              zohor.example › #site
            </div>
            <div className="text-[14.5px] font-semibold text-zohor-primary">
              {draft.defaultTitleTemplate.replace('%s', 'صفحه اصلی')}
            </div>
            <p className="text-[12px] leading-6 text-zohor-secondary">
              {draft.defaultMetaDescription}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-zohor-border bg-zohor-surface">
            <div className="aspect-[16/9] w-full bg-zohor-cream-subtle overflow-hidden">
              <img
                src={draft.defaultShareImage}
                alt="پیش‌نمایش تصویر اشتراک‌گذاری"
                className="h-full w-full object-contain p-2"
              />
            </div>
            <div className="border-t border-zohor-border p-3 space-y-1">
              <div className="text-[12.5px] font-semibold text-zohor-text">
                {draft.defaultTitleTemplate.replace('%s', 'دانش‌نامه مهدویت')}
              </div>
              <div className="text-[11px] text-zohor-secondary">
                زبان: {draft.languageCode.toUpperCase()} · جهت:{' '}
                {draft.textDirection.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Per-page overrides */}
      <div className="zohor-card p-5 space-y-4">
        <h3 className="text-[14.5px] font-semibold text-zohor-text">
          متادیتای اختصاصی صفحات کلیدی (نمایشی)
        </h3>
        <div className="space-y-3">
          {draft.pageOverrides.map((ov) => (
            <div
              key={ov.id}
              className="rounded-xl border border-zohor-border bg-zohor-bg p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <span className="font-semibold text-zohor-text">
                  {ov.pageLabel}
                </span>
                <span dir="ltr" className="text-[11.5px] text-zohor-secondary">
                  {ov.routePath}
                </span>
              </div>
              <input
                type="text"
                value={ov.metaTitle}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    pageOverrides: prev.pageOverrides.map((p) =>
                      p.id === ov.id ? { ...p, metaTitle: e.target.value } : p,
                    ),
                  }))
                }
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
              />
              <textarea
                rows={2}
                value={ov.metaDescription}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    pageOverrides: prev.pageOverrides.map((p) =>
                      p.id === ov.id
                        ? { ...p, metaDescription: e.target.value }
                        : p,
                    ),
                  }))
                }
                className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px] leading-6 text-zohor-text"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          data-testid="settings-seo-save"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-6 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Check className="h-4 w-4" strokeWidth={2} />
          ذخیره تنظیمات سئوی نمایشی
        </button>
      </div>
    </form>
  );
}
