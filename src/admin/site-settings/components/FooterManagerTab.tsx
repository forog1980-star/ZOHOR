import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { validateSiteHref } from '../sampleSiteSettings';
import type { FooterSettings, SiteLinkType } from '../types';

interface FooterManagerTabProps {
  footer: FooterSettings;
  onSave: (next: FooterSettings) => void;
}

export function FooterManagerTab({ footer, onSave }: FooterManagerTabProps) {
  const [draft, setDraft] = useState<FooterSettings>({
    ...footer,
    sections: [...footer.sections].sort((a, b) => a.order - b.order),
  });
  const [activeLinkSecId, setActiveLinkSecId] = useState<string | null>(null);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkHref, setLinkHref] = useState('#site/');
  const [linkType, setLinkType] = useState<SiteLinkType>('internal');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleMoveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.sections.length) return;
    const copy = [...draft.sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setDraft((prev) => ({
      ...prev,
      sections: copy.map((sec, idx) => ({ ...sec, order: idx + 1 })),
    }));
  };

  const handleToggleSection = (secId: string) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === secId ? { ...sec, enabled: !sec.enabled } : sec,
      ),
    }));
  };

  const handleAddLink = (secId: string) => {
    if (!linkLabel.trim()) {
      setError('عنوان پیوند فوتر نباید خالی باشد.');
      return;
    }
    const hrefErr = validateSiteHref(linkHref, linkType);
    if (hrefErr) {
      setError(hrefErr);
      return;
    }
    setError(null);
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              links: [
                ...sec.links,
                {
                  id: `fl-${Date.now()}`,
                  label: linkLabel.trim(),
                  href: linkHref.trim(),
                  linkType,
                  enabled: true,
                },
              ],
            }
          : sec,
      ),
    }));
    setLinkLabel('');
    setLinkHref('#site/');
    setActiveLinkSecId(null);
  };

  const handleRemoveLink = (secId: string, linkId: string) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === secId
          ? { ...sec, links: sec.links.filter((l) => l.id !== linkId) }
          : sec,
      ),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.copyrightNotice.trim()) {
      setError('عنوان فوتر و متن کپی‌رایت الزامی است.');
      return;
    }
    setError(null);
    onSave({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      copyrightNotice: draft.copyrightNotice.trim(),
      legalNotice: draft.legalNotice.trim(),
      contactNote: draft.contactNote.trim(),
    });
    setSavedNotice('تنظیمات فوتر ذخیره شد و در سایت عمومی اعمال گردید.');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-testid="settings-footer-tab"
    >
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
          data-testid="settings-footer-saved"
          className="flex items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 py-2.5 text-[12.5px] text-zohor-text"
        >
          <Check className="h-4 w-4 text-zohor-primary" strokeWidth={2} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="zohor-card p-5 space-y-4">
        <h2 className="text-[15px] font-semibold text-zohor-text">
          متن‌ها، حقوق نشر و معرفی در فوتر سایت
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              عنوان اصلی فوتر *
            </label>
            <input
              type="text"
              data-testid="footer-input-title"
              value={draft.title}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, title: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              یادداشت ارتباطی
            </label>
            <input
              type="text"
              value={draft.contactNote}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, contactNote: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            توضیح کوتاه معرفی در فوتر
          </label>
          <textarea
            rows={2}
            value={draft.description}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, description: e.target.value }))
            }
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              متن کپی‌رایت *
            </label>
            <input
              type="text"
              data-testid="footer-input-copyright"
              value={draft.copyrightNotice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, copyrightNotice: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              تذکر حقوقی / علمی
            </label>
            <input
              type="text"
              value={draft.legalNotice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, legalNotice: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Footer sections ordering & links */}
      <div className="space-y-3">
        <h3 className="text-[14.5px] font-semibold text-zohor-text">
          ستون‌ها و پیوندهای مهم فوتر (قابل جابه‌جایی و فعال/غیرفعال‌سازی)
        </h3>
        {draft.sections.map((sec, idx) => (
          <div
            key={sec.id}
            data-testid={`footer-section-${sec.id}`}
            className={`zohor-card p-4 space-y-3 ${!sec.enabled ? 'opacity-65' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-zohor-border bg-zohor-cream-subtle text-[11.5px] font-semibold zohor-numerals">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      sections: prev.sections.map((item) =>
                        item.id === sec.id
                          ? { ...item, title: e.target.value }
                          : item,
                      ),
                    }))
                  }
                  className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[13px] font-semibold text-zohor-text"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSection(idx, -1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface disabled:opacity-40"
                  aria-label="بالا"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === draft.sections.length - 1}
                  onClick={() => handleMoveSection(idx, 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface disabled:opacity-40"
                  aria-label="پایین"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSection(sec.id)}
                  data-testid={`footer-toggle-${sec.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px]"
                >
                  {sec.enabled ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      مخفی‌سازی
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      نمایش
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveLinkSecId((prev) =>
                      prev === sec.id ? null : sec.id,
                    )
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-2.5 text-[12px] font-medium text-zohor-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  پیوند جدید
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {sec.links.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zohor-border/70 bg-zohor-bg px-3 py-1.5 text-[12px]"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-zohor-text">
                      {link.label}
                    </span>
                    <span
                      dir="ltr"
                      className="mr-2 inline-block text-[11px] text-zohor-secondary"
                    >
                      {link.href}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(sec.id, link.id)}
                    aria-label={`حذف ${link.label}`}
                    className="rounded p-1 text-zohor-secondary hover:bg-zohor-surface hover:text-zohor-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {activeLinkSecId === sec.id && (
              <div className="grid grid-cols-1 gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 p-3 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="عنوان پیوند"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] sm:col-span-4"
                />
                <select
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value as SiteLinkType)}
                  className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2 text-[12px] sm:col-span-3"
                >
                  <option value="internal">داخلی</option>
                  <option value="external">خارجی</option>
                </select>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="#site/..."
                  value={linkHref}
                  onChange={(e) => setLinkHref(e.target.value)}
                  className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-left text-[12px] sm:col-span-3"
                />
                <button
                  type="button"
                  onClick={() => handleAddLink(sec.id)}
                  className="h-8 rounded-md bg-zohor-primary px-3 text-[12px] font-medium text-white sm:col-span-2"
                >
                  افزودن
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          data-testid="settings-footer-save"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-6 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Check className="h-4 w-4" strokeWidth={2} />
          ذخیره تنظیمات فوتر
        </button>
      </div>
    </form>
  );
}
