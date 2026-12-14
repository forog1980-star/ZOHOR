import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { validateSiteHref } from '../sampleSiteSettings';
import type { SiteLinkType, SiteMenuItem, SiteSubMenuItem } from '../types';

interface MenuManagerTabProps {
  menu: SiteMenuItem[];
  onSave: (next: SiteMenuItem[]) => void;
}

export function MenuManagerTab({ menu, onSave }: MenuManagerTabProps) {
  const [items, setItems] = useState<SiteMenuItem[]>(() =>
    [...menu].sort((a, b) => a.order - b.order),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [href, setHref] = useState('#site/');
  const [linkType, setLinkType] = useState<SiteLinkType>('internal');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Submenu inline draft state per parent item id
  const [subParentId, setSubParentId] = useState<string | null>(null);
  const [subTitle, setSubTitle] = useState('');
  const [subHref, setSubHref] = useState('#site/');
  const [subLinkType, setSubLinkType] = useState<SiteLinkType>('internal');

  const commitItems = (next: SiteMenuItem[], notice: string) => {
    const normalized = next.map((item, idx) => ({ ...item, order: idx + 1 }));
    setItems(normalized);
    onSave(normalized);
    setSavedNotice(notice);
    setError(null);
  };

  const handleStartEdit = (item: SiteMenuItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setHref(item.href);
    setLinkType(item.linkType);
    setError(null);
  };

  const handleResetForm = () => {
    setEditingId(null);
    setTitle('');
    setHref('#site/');
    setLinkType('internal');
    setError(null);
  };

  const handleSubmitItem = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedHref = href.trim();
    if (!trimmedTitle) {
      setError('عنوان مورد منو نمی‌تواند خالی باشد.');
      return;
    }
    const hrefErr = validateSiteHref(trimmedHref, linkType);
    if (hrefErr) {
      setError(hrefErr);
      return;
    }

    if (editingId) {
      const next = items.map((item) =>
        item.id === editingId
          ? { ...item, title: trimmedTitle, href: trimmedHref, linkType }
          : item,
      );
      commitItems(next, `مورد منو «${trimmedTitle}» ویرایش و ذخیره شد.`);
    } else {
      const newItem: SiteMenuItem = {
        id: `menu-${Date.now()}`,
        title: trimmedTitle,
        href: trimmedHref,
        linkType,
        order: items.length + 1,
        enabled: true,
        children: [],
      };
      commitItems([...items, newItem], `مورد منو «${trimmedTitle}» افزوده شد.`);
    }
    handleResetForm();
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commitItems(copy, 'ترتیب منوی اصلی سایت به‌روزرسانی شد.');
  };

  const handleToggleEnabled = (id: string) => {
    const next = items.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item,
    );
    commitItems(next, 'وضعیت نمایش مورد منو تغییر یافت.');
  };

  const handleAddSubmenu = (parentId: string) => {
    const trimmedTitle = subTitle.trim();
    const trimmedHref = subHref.trim();
    if (!trimmedTitle) {
      setError('عنوان زیرمنو نمی‌تواند خالی باشد.');
      return;
    }
    const hrefErr = validateSiteHref(trimmedHref, subLinkType);
    if (hrefErr) {
      setError(hrefErr);
      return;
    }
    const newChild: SiteSubMenuItem = {
      id: `sub-${Date.now()}`,
      title: trimmedTitle,
      href: trimmedHref,
      linkType: subLinkType,
      enabled: true,
    };
    const next = items.map((item) =>
      item.id === parentId
        ? { ...item, children: [...item.children, newChild] }
        : item,
    );
    commitItems(next, `زیرمنوی «${trimmedTitle}» اضافه شد.`);
    setSubParentId(null);
    setSubTitle('');
    setSubHref('#site/');
    setSubLinkType('internal');
  };

  const handleRemoveSubmenu = (parentId: string, subId: string) => {
    const next = items.map((item) =>
      item.id === parentId
        ? { ...item, children: item.children.filter((c) => c.id !== subId) }
        : item,
    );
    commitItems(next, 'زیرمنو از فهرست حذف شد.');
  };

  const visibleMenuPreview = items.filter((item) => item.enabled);

  return (
    <div className="space-y-6" data-testid="settings-menu-tab">
      {error && (
        <div
          role="alert"
          data-testid="settings-menu-error"
          className="rounded-lg border border-zohor-border bg-zohor-cream px-4 py-3 text-[13px] font-medium text-zohor-text"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          data-testid="settings-menu-saved"
          className="flex items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 py-2.5 text-[12.5px] text-zohor-text"
        >
          <Check className="h-4 w-4 text-zohor-primary" strokeWidth={2} />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Live Menu Preview */}
      <div className="zohor-card p-5 space-y-3" data-testid="settings-menu-preview">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-semibold text-zohor-text">
            پیش‌نمایش زنده نوار منوی اصلی سایت عمومی
          </h2>
          <span className="text-[11.5px] text-zohor-secondary zohor-numerals">
            {visibleMenuPreview.length} مورد فعال از {items.length}
          </span>
        </div>
        <div className="overflow-x-auto rounded-lg border border-zohor-border bg-zohor-bg px-4 py-3">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px]">
            {visibleMenuPreview.map((item) => {
              const activeChildren = item.children.filter((c) => c.enabled);
              return (
                <li
                  key={item.id}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-zohor-text bg-zohor-surface border border-zohor-border/70"
                >
                  <span className="font-medium">{item.title}</span>
                  {activeChildren.length > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] text-zohor-secondary zohor-numerals">
                      <ChevronDown className="h-3 w-3" />
                      ({activeChildren.length})
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Add / Edit Menu Item Form */}
      <form
        onSubmit={handleSubmitItem}
        className="zohor-card p-5 space-y-4"
        data-testid="settings-menu-form"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            {editingId ? 'ویرایش مورد منو' : 'افزودن مورد جدید به منوی اصلی'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={handleResetForm}
              className="text-[12px] text-zohor-secondary hover:text-zohor-text"
            >
              انصراف از ویرایش
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              عنوان نمایشی *
            </label>
            <input
              type="text"
              data-testid="menu-input-title"
              placeholder="مثال: تازه‌های پژوهش"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              نوع پیوند
            </label>
            <select
              data-testid="menu-input-type"
              value={linkType}
              onChange={(e) => setLinkType(e.target.value as SiteLinkType)}
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="internal">پیوند داخلی (#site/...)</option>
              <option value="external">پیوند خارجی (https://...)</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              نشانی مقصد *
            </label>
            <input
              type="text"
              dir="ltr"
              data-testid="menu-input-href"
              placeholder={linkType === 'internal' ? '#site/topics' : 'https://...'}
              value={href}
              onChange={(e) => setHref(e.target.value)}
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              data-testid="menu-submit-btn"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-zohor-primary px-3 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'ذخیره ویرایش' : 'افزودن'}
            </button>
          </div>
        </div>
      </form>

      {/* Menu Items List */}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            data-testid={`menu-item-row-${item.id}`}
            className={`zohor-card p-4 space-y-3 ${
              !item.enabled ? 'opacity-70' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zohor-border bg-zohor-cream-subtle text-[12px] font-semibold text-zohor-text zohor-numerals">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-semibold text-zohor-text">
                      {item.title}
                    </span>
                    <span className="rounded border border-zohor-border bg-zohor-bg px-2 py-0.5 text-[11px] text-zohor-secondary">
                      {item.linkType === 'internal' ? 'داخلی' : 'خارجی'}
                    </span>
                    {!item.enabled && (
                      <span className="rounded bg-zohor-cream px-2 py-0.5 text-[11px] text-zohor-secondary">
                        غیرفعال
                      </span>
                    )}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-0.5 truncate text-right text-[11.5px] text-zohor-secondary"
                  >
                    {item.href}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  data-testid={`menu-up-${item.id}`}
                  aria-label="انتقال به بالا"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  data-testid={`menu-down-${item.id}`}
                  aria-label="انتقال به پایین"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleEnabled(item.id)}
                  data-testid={`menu-toggle-${item.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  {item.enabled ? (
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
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  data-testid={`menu-edit-${item.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  ویرایش
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSubParentId((prev) => (prev === item.id ? null : item.id))
                  }
                  data-testid={`menu-add-sub-open-${item.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-2.5 text-[12px] font-medium text-zohor-primary hover:bg-zohor-cream"
                >
                  <Plus className="h-3.5 w-3.5" />
                  زیرمنو
                </button>
              </div>
            </div>

            {/* Existing children */}
            {item.children.length > 0 && (
              <div className="mr-8 space-y-1.5 border-r-2 border-zohor-border pr-3">
                {item.children.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zohor-border/70 bg-zohor-bg px-3 py-1.5 text-[12px]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-zohor-text">
                        {sub.title}
                      </span>
                      <span dir="ltr" className="text-[11px] text-zohor-secondary">
                        {sub.href}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubmenu(item.id, sub.id)}
                      aria-label={`حذف زیرمنو ${sub.title}`}
                      className="rounded p-1 text-zohor-secondary hover:bg-zohor-surface hover:text-zohor-text"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Inline submenu form */}
            {subParentId === item.id && (
              <div className="mr-8 rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    data-testid="submenu-input-title"
                    placeholder="عنوان زیرمنو"
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] sm:col-span-4"
                  />
                  <select
                    value={subLinkType}
                    onChange={(e) =>
                      setSubLinkType(e.target.value as SiteLinkType)
                    }
                    className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2 text-[12px] sm:col-span-3"
                  >
                    <option value="internal">داخلی</option>
                    <option value="external">خارجی</option>
                  </select>
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="submenu-input-href"
                    placeholder="#site/topics/..."
                    value={subHref}
                    onChange={(e) => setSubHref(e.target.value)}
                    className="h-8 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-left text-[12px] sm:col-span-3"
                  />
                  <button
                    type="button"
                    data-testid="submenu-submit-btn"
                    onClick={() => handleAddSubmenu(item.id)}
                    className="h-8 rounded-md bg-zohor-primary px-3 text-[12px] font-medium text-white hover:bg-zohor-primary-hover sm:col-span-2"
                  >
                    ثبت زیرمنو
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
