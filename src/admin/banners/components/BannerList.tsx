import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  ImageOff,
  Link2,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  BANNER_ADMIN_STATE_LABELS,
  BANNER_LINK_TYPE_LABELS,
  computeBannerDisplayStatus,
  formatBannerDateTime,
} from '../metadata';
import type { BannerItem } from '../types';
import { BannerStatusBadge } from './BannerStatusBadge';

interface BannerListProps {
  items: BannerItem[];
  page: number;
  totalPages: number;
  totalFilteredCount: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onView: (banner: BannerItem) => void;
  onEdit: (banner: BannerItem) => void;
  onRequestToggleActive: (banner: BannerItem) => void;
  onRequestDelete: (banner: BannerItem) => void;
  onMoveOrder: (bannerId: string, direction: 'up' | 'down') => void;
  canMoveUp: (bannerId: string) => boolean;
  canMoveDown: (bannerId: string) => boolean;
  onResetFilters: () => void;
  onCreateNew: () => void;
}

export function BannerList({
  items,
  page,
  totalPages,
  totalFilteredCount,
  hasActiveFilters,
  onPageChange,
  onView,
  onEdit,
  onRequestToggleActive,
  onRequestDelete,
  onMoveOrder,
  canMoveUp,
  canMoveDown,
  onResetFilters,
  onCreateNew,
}: BannerListProps) {
  if (items.length === 0) {
    return (
      <section
        aria-label="فهرست بنرها خالی است"
        className="zohor-card flex flex-col items-center justify-center px-6 py-12 text-center"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zohor-cream-subtle text-zohor-primary">
          <ImageOff className="h-5 w-5" strokeWidth={1.65} />
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-zohor-text">
          {hasActiveFilters
            ? 'هیچ بنری با فیلترهای انتخاب‌شده یافت نشد'
            : 'هنوز بنری در فهرست ثبت نشده است'}
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-zohor-secondary">
          {hasActiveFilters
            ? 'برای مشاهده همه بنرهای آزمایشی، عبارت جست‌وجو یا فیلتر وضعیت نمایش را پاک کنید.'
            : 'می‌توانید نخستین بنر آزمایشی صفحه اصلی را همراه با پیش‌نمایش دسکتاپ و موبایل ایجاد کنید.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12.5px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>پاک‌کردن همه فیلترها</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-4 py-2 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-zohor-primary-hover"
            >
              <Plus className="h-4 w-4" strokeWidth={1.8} />
              <span>افزودن بنر جدید</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="فهرست بنرهای صفحه اصلی" className="zohor-card overflow-hidden">
      {/* Desktop Table (xl and above to guarantee zero clipping on 768px and 1024px) */}
      <div className="hidden xl:block overflow-x-auto" data-testid="banner-desktop-table-wrap">
        <table className="w-full table-fixed border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/60 text-[12px] font-medium text-zohor-secondary">
              <th scope="col" className="w-[82px] py-3 pr-3.5 pl-2 font-medium">
                ترتیب
              </th>
              <th scope="col" className="py-3 px-2.5 font-medium">
                بنر و توضیح کوتاه
              </th>
              <th scope="col" className="w-[136px] py-3 px-2.5 font-medium">
                وضعیت نمایش
              </th>
              <th scope="col" className="w-[172px] py-3 px-2.5 font-medium">
                بازه زمان‌بندی
              </th>
              <th scope="col" className="w-[136px] py-3 px-2.5 font-medium">
                نوع و مسیر لینک
              </th>
              <th scope="col" className="w-[144px] py-3 pr-2 pl-3.5 text-left font-medium">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border/75 text-[13px]">
            {items.map((banner) => {
              const displayStatus = computeBannerDisplayStatus(banner);
              const isEnabled = banner.adminState === 'enabled';
              const moveUpAllowed = canMoveUp(banner.id);
              const moveDownAllowed = canMoveDown(banner.id);

              return (
                <tr
                  key={banner.id}
                  data-banner-id={banner.id}
                  className="transition-colors duration-150 hover:bg-zohor-cream-subtle/35"
                >
                  {/* Order + Up/Down Reorder Controls */}
                  <td className="py-3.5 pr-3.5 pl-2 align-middle">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        data-testid={`banner-order-${banner.id}`}
                        className="zohor-numerals inline-flex h-7 min-w-[26px] items-center justify-center rounded-md border border-zohor-border bg-zohor-cream-subtle/60 px-1.5 text-[12.5px] font-semibold text-zohor-text"
                      >
                        {formatPersianNumber(banner.displayOrder)}
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => onMoveOrder(banner.id, 'up')}
                          disabled={!moveUpAllowed}
                          aria-label={`انتقال به ترتیب بالاتر: ${banner.title}`}
                          title="انتقال به ترتیب بالاتر"
                          className="flex h-5 w-5 items-center justify-center rounded border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:border-zohor-border-strong hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowUp className="h-3 w-3" strokeWidth={1.9} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveOrder(banner.id, 'down')}
                          disabled={!moveDownAllowed}
                          aria-label={`انتقال به ترتیب پایین‌تر: ${banner.title}`}
                          title="انتقال به ترتیب پایین‌تر"
                          className="flex h-5 w-5 items-center justify-center rounded border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:border-zohor-border-strong hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowDown className="h-3 w-3" strokeWidth={1.9} />
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Thumbnail + Title + Short Description */}
                  <td className="py-3.5 px-2.5 align-middle">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onView(banner)}
                        className="relative h-11 w-[72px] shrink-0 overflow-hidden rounded-lg border border-zohor-border bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
                        aria-label={`پیش‌نمایش تصویر بنر ${banner.title}`}
                      >
                        {banner.desktopImage ? (
                          <img
                            src={banner.desktopImage.url}
                            alt={banner.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-zohor-secondary">
                            <ImageOff className="h-4 w-4" strokeWidth={1.6} />
                          </div>
                        )}
                      </button>

                      <div className="min-w-0 flex-1 text-right">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => onView(banner)}
                            className="truncate text-right text-[13px] font-semibold text-zohor-text transition-colors hover:text-zohor-primary"
                          >
                            {banner.title}
                          </button>
                          {banner.isSampleData && (
                            <span className="shrink-0 rounded bg-zohor-cream-subtle px-1.5 py-0.5 text-[10px] text-zohor-secondary">
                              آزمایشی
                            </span>
                          )}
                        </div>
                        {banner.description ? (
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-zohor-secondary">
                            {banner.description}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-[11.5px] text-zohor-secondary/75">
                            بدون توضیح کوتاه
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Computed Display Status + Stored Admin State */}
                  <td className="py-3.5 px-2.5 align-middle">
                    <div className="flex flex-col items-start gap-1">
                      <BannerStatusBadge status={displayStatus} />
                      <span className="text-[10.5px] leading-snug text-zohor-secondary">
                        تنظیم مدیر: {BANNER_ADMIN_STATE_LABELS[banner.adminState]}
                      </span>
                    </div>
                  </td>

                  {/* Start & End Dates */}
                  <td className="py-3.5 px-2.5 align-middle">
                    <div className="zohor-numerals space-y-1 text-[11px] text-zohor-secondary whitespace-nowrap">
                      <div>
                        <span className="text-zohor-secondary/80">شروع: </span>
                        <span className="text-zohor-text">
                          {formatBannerDateTime(banner.startAt)}
                        </span>
                      </div>
                      <div>
                        <span className="text-zohor-secondary/80">پایان: </span>
                        <span className="text-zohor-text">
                          {formatBannerDateTime(banner.endAt)}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Link Type + Destination */}
                  <td className="py-3.5 px-2.5 align-middle">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1 text-[11.5px] font-medium text-zohor-text">
                        {banner.linkType === 'external' ? (
                          <ExternalLink className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.7} />
                        ) : (
                          <Link2 className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.7} />
                        )}
                        <span>{BANNER_LINK_TYPE_LABELS[banner.linkType]}</span>
                      </div>
                      <div
                        dir="ltr"
                        className="w-full truncate text-left font-mono text-[10.5px] text-zohor-secondary"
                        title={banner.targetUrl || 'بدون آدرس مقصد'}
                      >
                        {banner.targetUrl || '—'}
                      </div>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 pr-2 pl-3.5 align-middle">
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={() => onView(banner)}
                        aria-label={`مشاهده و پیش‌نمایش ${banner.title}`}
                        title="مشاهده و پیش‌نمایش"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zohor-secondary transition-colors hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-text"
                      >
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(banner)}
                        aria-label={`ویرایش ${banner.title}`}
                        title="ویرایش"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zohor-secondary transition-colors hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-primary"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestToggleActive(banner)}
                        aria-label={
                          isEnabled
                            ? `غیرفعال‌سازی ${banner.title}`
                            : `فعال‌سازی ${banner.title}`
                        }
                        title={isEnabled ? 'غیرفعال‌سازی بنر' : 'فعال‌سازی بنر'}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-zohor-border hover:bg-zohor-surface ${
                          isEnabled
                            ? 'text-[#3F6B52] hover:text-[#8C4539]'
                            : 'text-zohor-secondary hover:text-[#3F6B52]'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(banner)}
                        aria-label={`حذف ${banner.title}`}
                        title="حذف بنر"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zohor-secondary transition-colors hover:border-[#E8CFC9] hover:bg-[#FAF0ED] hover:text-[#8C4539]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tablet & Mobile Stacked List (< xl) */}
      <div className="divide-y divide-zohor-border/80 xl:hidden">
        {items.map((banner) => {
          const displayStatus = computeBannerDisplayStatus(banner);
          const isEnabled = banner.adminState === 'enabled';
          const moveUpAllowed = canMoveUp(banner.id);
          const moveDownAllowed = canMoveDown(banner.id);

          return (
            <article
              key={banner.id}
              data-banner-card-id={banner.id}
              className="p-4 text-right"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onView(banner)}
                  className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-zohor-border bg-zohor-cream-subtle"
                  aria-label={`پیش‌نمایش ${banner.title}`}
                >
                  {banner.desktopImage ? (
                    <img
                      src={banner.desktopImage.url}
                      alt={banner.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zohor-secondary">
                      <ImageOff className="h-4 w-4" strokeWidth={1.6} />
                    </div>
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <BannerStatusBadge status={displayStatus} />
                    <div className="inline-flex items-center gap-1">
                      <span className="zohor-numerals rounded border border-zohor-border bg-zohor-cream-subtle px-2 py-0.5 text-[11.5px] font-semibold text-zohor-text">
                        ترتیب {formatPersianNumber(banner.displayOrder)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onMoveOrder(banner.id, 'up')}
                        disabled={!moveUpAllowed}
                        aria-label={`بالا بردن ترتیب ${banner.title}`}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zohor-border bg-zohor-surface text-zohor-secondary disabled:opacity-35"
                      >
                        <ArrowUp className="h-3 w-3" strokeWidth={1.9} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveOrder(banner.id, 'down')}
                        disabled={!moveDownAllowed}
                        aria-label={`پایین آوردن ترتیب ${banner.title}`}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zohor-border bg-zohor-surface text-zohor-secondary disabled:opacity-35"
                      >
                        <ArrowDown className="h-3 w-3" strokeWidth={1.9} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onView(banner)}
                    className="mt-1.5 block w-full text-right text-[14px] font-semibold leading-snug text-zohor-text hover:text-zohor-primary"
                  >
                    {banner.title}
                  </button>

                  {banner.description && (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-zohor-secondary">
                      {banner.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-lg bg-zohor-cream-subtle/50 px-3 py-2 text-[11.5px] text-zohor-secondary sm:grid-cols-2">
                <div className="zohor-numerals">
                  شروع: <span className="text-zohor-text">{formatBannerDateTime(banner.startAt)}</span>
                </div>
                <div className="zohor-numerals">
                  پایان: <span className="text-zohor-text">{formatBannerDateTime(banner.endAt)}</span>
                </div>
                <div>
                  تنظیم مدیر:{' '}
                  <span className="text-zohor-text">
                    {BANNER_ADMIN_STATE_LABELS[banner.adminState]}
                  </span>
                </div>
                <div className="flex items-center gap-1 truncate">
                  <span>لینک {BANNER_LINK_TYPE_LABELS[banner.linkType]}:</span>
                  <span dir="ltr" className="truncate font-mono text-zohor-text">
                    {banner.targetUrl || '—'}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onView(banner)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>پیش‌نمایش</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(banner)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-primary hover:bg-zohor-cream-subtle"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>ویرایش</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestToggleActive(banner)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Power className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{isEnabled ? 'غیرفعال‌سازی' : 'فعال‌سازی'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDelete(banner)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-2.5 py-1.5 text-[12px] font-medium text-[#8C4539] hover:bg-[#F5E4DF]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>حذف</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border bg-zohor-cream-subtle/40 px-4 py-3 text-[12px] text-zohor-secondary">
        <div className="zohor-numerals">
          صفحه{' '}
          <span className="font-semibold text-zohor-text">
            {formatPersianNumber(page)}
          </span>{' '}
          از{' '}
          <span className="font-semibold text-zohor-text">
            {formatPersianNumber(totalPages)}
          </span>{' '}
          (مجموع {formatPersianNumber(totalFilteredCount)} بنر)
        </div>

        <nav aria-label="صفحه‌بندی فهرست بنرها" className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>قبلی</span>
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>بعدی</span>
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </nav>
      </div>
    </section>
  );
}
