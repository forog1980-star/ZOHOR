import { useState, type FormEvent } from 'react';
import { Check, ExternalLink, Globe, Image as ImageIcon, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import {
  BRAND_ASSET_OPTIONS,
  LANGUAGE_LABELS,
  validateSiteHref,
} from '../sampleSiteSettings';
import type { SiteIdentitySettings, SiteLanguageCode } from '../types';

interface SiteIdentityTabProps {
  identity: SiteIdentitySettings;
  onSave: (next: SiteIdentitySettings) => void;
}

export function SiteIdentityTab({ identity, onSave }: SiteIdentityTabProps) {
  const [draft, setDraft] = useState<SiteIdentitySettings>(identity);
  const [newSocialPlatform, setNewSocialPlatform] = useState('');
  const [newSocialLabel, setNewSocialLabel] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleTogglePlannedLanguage = (code: SiteLanguageCode) => {
    if (code === draft.defaultLanguage) return;
    setDraft((prev) => {
      const exists = prev.plannedLanguages.includes(code);
      return {
        ...prev,
        plannedLanguages: exists
          ? prev.plannedLanguages.filter((c) => c !== code)
          : [...prev.plannedLanguages, code],
      };
    });
  };

  const handleAddSocialLink = () => {
    const platform = newSocialPlatform.trim();
    const label = newSocialLabel.trim();
    const url = newSocialUrl.trim();
    if (!platform || !label) {
      setError('برای افزودن پیوند ارتباطی، نام بستر و عنوان نمایشی الزامی است.');
      return;
    }
    const urlError = validateSiteHref(url, 'external');
    if (urlError) {
      setError(urlError);
      return;
    }
    setError(null);
    setDraft((prev) => ({
      ...prev,
      socialLinks: [
        ...prev.socialLinks,
        {
          id: `soc-${Date.now()}`,
          platform,
          label,
          url,
          enabled: true,
        },
      ],
    }));
    setNewSocialPlatform('');
    setNewSocialLabel('');
    setNewSocialUrl('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.siteName.trim() || !draft.persianTitle.trim()) {
      setError('نام برند (لاتین) و عنوان فارسی سایت الزامی است.');
      return;
    }
    if (!draft.shortDescription.trim()) {
      setError('توضیح کوتاه سایت نباید خالی باشد.');
      return;
    }
    if (draft.quranExternalUrl.trim()) {
      const quranErr = validateSiteHref(draft.quranExternalUrl, 'external');
      if (quranErr) {
        setError(`نشانی خارجی قرآن کریم نامعتبر است: ${quranErr}`);
        return;
      }
    }
    for (const s of draft.socialLinks) {
      const sErr = validateSiteHref(s.url, 'external');
      if (sErr) {
        setError(`نشانی پیوند «${s.label}» نامعتبر است: ${sErr}`);
        return;
      }
    }

    setError(null);
    onSave({
      ...draft,
      siteName: draft.siteName.trim(),
      persianTitle: draft.persianTitle.trim(),
      shortDescription: draft.shortDescription.trim(),
      fullDescription: draft.fullDescription.trim(),
      quranExternalUrl: draft.quranExternalUrl.trim(),
      quranSectionTitle: draft.quranSectionTitle.trim() || 'قرآن کریم',
      contactEmail: draft.contactEmail.trim(),
      contactAddress: draft.contactAddress.trim(),
    });
    setSavedNotice('تنظیمات هویت سایت در حافظه موقت ذخیره شد و در سایت عمومی بازتاب یافت.');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-testid="settings-identity-form"
    >
      {error && (
        <div
          role="alert"
          data-testid="settings-identity-error"
          className="rounded-lg border border-zohor-border bg-zohor-cream px-4 py-3 text-[13px] font-medium text-zohor-text"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          data-testid="settings-identity-saved"
          className="flex items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] text-zohor-text"
        >
          <Check className="h-4 w-4 text-zohor-primary" strokeWidth={2} />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Core identity fields */}
      <div className="zohor-card p-5 space-y-4">
        <h2 className="text-[15px] font-semibold text-zohor-text">
          اطلاعات پایه و معرفی سایت
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="id-site-name"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نام برند (لاتین) *
            </label>
            <input
              id="id-site-name"
              data-testid="settings-input-site-name"
              type="text"
              dir="ltr"
              value={draft.siteName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, siteName: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="id-persian-title"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              عنوان فارسی *
            </label>
            <input
              id="id-persian-title"
              data-testid="settings-input-persian-title"
              type="text"
              value={draft.persianTitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, persianTitle: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="id-short-desc"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            توضیح کوتاه معرفی *
          </label>
          <input
            id="id-short-desc"
            data-testid="settings-input-short-desc"
            type="text"
            value={draft.shortDescription}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, shortDescription: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="id-full-desc"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            توضیح کامل معرفی دانش‌نامه
          </label>
          <textarea
            id="id-full-desc"
            rows={3}
            value={draft.fullDescription}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, fullDescription: e.target.value }))
            }
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-7 text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Brand logos & Welcome Splash (existing assets only) */}
      <div className="zohor-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-zohor-text">
              نشان رسمی برند و تصویر خوشامدگویی (دارایی‌های موجود پروژه)
            </h2>
            <p className="mt-1 text-[12px] text-zohor-secondary">
              هر دو نسخه نشان رسمی ZOHOR در پروژه حفظ شده‌اند و هیچ دارایی برند
              حذف یا با تصویر ساختگی جایگزین نمی‌شود.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BRAND_ASSET_OPTIONS.map((asset) => {
            const isSelected = draft.selectedLogoAsset === asset.path;
            return (
              <div
                key={asset.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-zohor-primary bg-zohor-cream-subtle'
                    : 'border-zohor-border bg-zohor-surface'
                }`}
              >
                <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-zohor-border bg-zohor-surface">
                  <img
                    src={asset.path}
                    alt={asset.label}
                    className="h-full w-full object-contain p-2"
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold text-zohor-text">
                      {asset.label}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-zohor-secondary">
                      {asset.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        selectedLogoAsset: asset.path,
                      }))
                    }
                    data-testid={`settings-select-${asset.id}`}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-zohor-primary text-white'
                        : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
                    }`}
                  >
                    {isSelected ? 'نشان فعال' : 'انتخاب به‌عنوان نشان فعال'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/60 p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <div className="aspect-[16/10] overflow-hidden rounded-lg border border-zohor-border bg-zohor-surface">
                <img
                  src={draft.welcomeSplashAsset}
                  alt="تصویر موقت صفحه خوشامدگویی ZOHOR"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-zohor-text">
                  <ImageIcon className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
                  صفحه خوشامدگویی ورود به سایت عمومی (Welcome Splash)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-zohor-text">
                  <input
                    type="checkbox"
                    checked={draft.welcomeSplashEnabled}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        welcomeSplashEnabled: e.target.checked,
                      }))
                    }
                    data-testid="settings-toggle-splash"
                    className="h-4 w-4 accent-zohor-primary"
                  />
                  <span>فعال در نشست سایت عمومی</span>
                </label>
              </div>
              <p className="text-[12px] leading-6 text-zohor-secondary">
                دارایی فعلی (مسجد مقدس جمکران، فایل{' '}
                <span dir="ltr" className="font-mono text-[11px]">
                  3889_272_1c100f9a.jpg
                </span>{' '}
                با حجم ۸۸ کیلوبایت) به‌صورت دارایی موقت بدون جایگزینی ساختگی حفظ
                شده است. در نسخه تولیدی توصیه می‌شود نسخه باکیفیت‌تر جایگزین شود.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quran external link section */}
      <div className="zohor-card p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
          <div>
            <h2 className="text-[15px] font-semibold text-zohor-text">
              پیکربندی پیوند خارجی بخش قرآن کریم (مرجع معتبر بیرونی)
            </h2>
            <p className="mt-1 text-[12px] leading-6 text-zohor-secondary">
              متن کامل قرآن کریم در این سامانه بازنشر یا ذخیره نمی‌شود. تا زمان
              تنظیم نشانی رسمی و معتبر توسط مدیر سایت، این فیلد خالی می‌ماند و
              در سایت عمومی وضعیت «لینک در انتظار تنظیم» نمایش داده می‌شود.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="id-quran-title"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              عنوان بخش قرآن کریم
            </label>
            <input
              id="id-quran-title"
              type="text"
              value={draft.quranSectionTitle}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  quranSectionTitle: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="id-quran-url"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نشانی خارجی مرجع قرآن کریم (اختیاری — پیش‌فرض خالی)
            </label>
            <input
              id="id-quran-url"
              data-testid="settings-input-quran-url"
              type="text"
              dir="ltr"
              placeholder="https://... (خالی = لینک در انتظار تنظیم)"
              value={draft.quranExternalUrl}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  quranExternalUrl: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Contact, social links, and languages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="zohor-card p-5 space-y-4">
          <h2 className="text-[15px] font-semibold text-zohor-text">
            اطلاعات تماس و پیوندهای ارتباطی (نمایشی)
          </h2>
          <div className="space-y-3">
            <div>
              <label
                htmlFor="id-email"
                className="mb-1 block text-[12px] font-medium text-zohor-text"
              >
                رایانامه ارتباطی نمایشی
              </label>
              <input
                id="id-email"
                type="text"
                dir="ltr"
                value={draft.contactEmail}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                }
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="id-address"
                className="mb-1 block text-[12px] font-medium text-zohor-text"
              >
                نشانی مرکز (نمایشی)
              </label>
              <input
                id="id-address"
                type="text"
                value={draft.contactAddress}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, contactAddress: e.target.value }))
                }
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-zohor-border pt-3">
            <p className="text-[12.5px] font-medium text-zohor-text">
              پیوندهای ارتباطی و شبکه‌های علمی
            </p>
            {draft.socialLinks.map((soc) => (
              <div
                key={soc.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 px-3 py-2 text-[12px]"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-zohor-text">
                    {soc.platform}
                  </span>
                  <span className="mx-1.5 text-zohor-secondary">·</span>
                  <span className="text-zohor-secondary">{soc.label}</span>
                  <div
                    dir="ltr"
                    className="truncate text-[11px] text-zohor-secondary"
                  >
                    {soc.url}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 text-[11.5px]">
                    <input
                      type="checkbox"
                      checked={soc.enabled}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          socialLinks: prev.socialLinks.map((item) =>
                            item.id === soc.id
                              ? { ...item, enabled: e.target.checked }
                              : item,
                          ),
                        }))
                      }
                      className="accent-zohor-primary"
                    />
                    <span>فعال</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        socialLinks: prev.socialLinks.filter(
                          (item) => item.id !== soc.id,
                        ),
                      }))
                    }
                    aria-label={`حذف ${soc.label}`}
                    className="rounded p-1 text-zohor-secondary hover:bg-zohor-surface hover:text-zohor-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}

            <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3">
              <input
                type="text"
                placeholder="بستر (مثلاً درگاه علمی)"
                value={newSocialPlatform}
                onChange={(e) => setNewSocialPlatform(e.target.value)}
                className="h-9 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text"
              />
              <input
                type="text"
                placeholder="عنوان نمایشی"
                value={newSocialLabel}
                onChange={(e) => setNewSocialLabel(e.target.value)}
                className="h-9 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://..."
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-left text-[12px] text-zohor-text"
                />
                <button
                  type="button"
                  onClick={handleAddSocialLink}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Plus className="h-3.5 w-3.5" />
                  افزودن
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="zohor-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h2 className="text-[15px] font-semibold text-zohor-text">
              زبان پیش‌فرض و آمادگی چندزبانگی آینده
            </h2>
          </div>
          <p className="text-[12px] leading-6 text-zohor-secondary">
            زبان اصلی و فعال نسخه فعلی فارسی (RTL) است. زبان‌های عربی، انگلیسی و
            فرانسوی در ساختار آماده شده‌اند و بدون ترجمه ماشینی نمایشی، با برچسب
            صادقانه «به‌زودی» در انتخابگر زبان سایت عمومی دیده می‌شوند.
          </p>

          <div className="space-y-2.5">
            {(['fa', 'ar', 'en', 'fr'] as SiteLanguageCode[]).map((code) => {
              const info = LANGUAGE_LABELS[code];
              const isDefault = draft.defaultLanguage === code;
              const isPlanned = draft.plannedLanguages.includes(code);
              return (
                <div
                  key={code}
                  className="flex items-center justify-between rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2.5 text-[12.5px]"
                >
                  <div>
                    <span className="font-semibold text-zohor-text">
                      {info.name}
                    </span>{' '}
                    <span className="text-zohor-secondary">
                      ({info.native} — {info.dir.toUpperCase()})
                    </span>
                  </div>
                  {isDefault ? (
                    <span className="rounded-md bg-zohor-cream px-2.5 py-0.5 text-[11.5px] font-medium text-zohor-primary">
                      زبان فعال و پیش‌فرض
                    </span>
                  ) : (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-zohor-secondary">
                      <input
                        type="checkbox"
                        checked={isPlanned}
                        onChange={() => handleTogglePlannedLanguage(code)}
                        className="accent-zohor-primary"
                      />
                      <span>نمایش در منوی «به‌زودی»</span>
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3.5 py-2.5 text-[12px] text-zohor-secondary flex items-center gap-2">
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zohor-primary" />
            <span>
              تغییرات این بخش به‌محض ذخیره در هدر، فوتر و صفحه درباره ما در سایت
              عمومی بازتاب پیدا می‌کند.
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          data-testid="settings-identity-save"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-6 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Check className="h-4 w-4" strokeWidth={2} />
          ذخیره تنظیمات هویت سایت
        </button>
      </div>
    </form>
  );
}
