import { Eye, FilePlus2, Pencil } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { formatFileSizePersian, MEDIA_TYPE_MAP } from '../metadata';
import type { MediaItem } from '../types';
import { MediaPreview } from './MediaPreview';
import {
  MediaHostingBadge,
  MediaPublishStatusBadge,
  MediaRightsStatusBadge,
} from './MediaStatusBadge';

interface MediaListProps {
  items: MediaItem[];
  hasActiveFilters: boolean;
  onView: (item: MediaItem) => void;
  onEdit: (item: MediaItem) => void;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function MediaList({
  items,
  hasActiveFilters,
  onView,
  onEdit,
  onCreateNew,
  onResetFilters,
}: MediaListProps) {
  if (items.length === 0) {
    return (
      <section className="zohor-card p-10 text-center">
        <p className="text-[14.5px] font-semibold text-zohor-text">
          {hasActiveFilters
            ? 'هیچ رسانه‌ای با فیلترهای انتخاب‌شده یافت نشد'
            : 'هنوز رسانه‌ای در کتابخانه ثبت نشده است'}
        </p>
        <p className="mt-1.5 text-[12.5px] text-zohor-secondary">
          {hasActiveFilters
            ? 'برای مشاهده تمام رکوردهای آزمایشی، فیلترهای فعال را بازنشانی کنید.'
            : 'برای افزودن اولین رکورد رسانه آزمایشی، دکمه زیر را انتخاب کنید.'}
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              بازنشانی فیلترها
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} />
              <span>ثبت رسانه جدید</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="فهرست رسانه‌های کتابخانه"
      className="zohor-card overflow-hidden"
    >
      {/* Desktop Table */}
      <div className="hidden xl:block">
        <table className="w-full table-fixed border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/80 text-[12px] font-medium text-zohor-secondary">
              <th className="w-[34%] px-4 py-3 font-medium">عنوان و فایل</th>
              <th className="w-[12%] px-3 py-3 font-medium">نوع و حجم</th>
              <th className="w-[15%] px-3 py-3 font-medium">میزبانی</th>
              <th className="w-[17%] px-3 py-3 font-medium">وضعیت حقوقی</th>
              <th className="w-[12%] px-3 py-3 font-medium">انتشار</th>
              <th className="w-[10%] px-3 py-3 text-center font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border/75">
            {items.map((item) => (
              <tr
                key={item.id}
                data-testid={`media-row-${item.id}`}
                className="transition-colors hover:bg-zohor-cream-subtle/45"
              >
                <td className="px-4 py-3.5 align-top">
                  <div className="flex items-start gap-3">
                    <MediaPreview item={item} compact />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        className="block w-full truncate text-right text-[13px] font-semibold text-zohor-text hover:text-zohor-primary"
                      >
                        {item.title}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-zohor-secondary">
                        <span className="truncate font-mono" dir="ltr">
                          {item.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="zohor-numerals">
                          {formatPersianNumber(item.topicIds.length)} موضوع
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="zohor-numerals">
                          {formatPersianNumber(item.relatedContentIds.length)} محتوا
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="text-[12.5px] font-medium text-zohor-text">
                    {MEDIA_TYPE_MAP[item.mediaType].shortLabel}
                  </div>
                  <div className="zohor-numerals mt-0.5 text-[11.5px] text-zohor-secondary">
                    {formatFileSizePersian(item.fileSizeBytes)}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <MediaHostingBadge mode={item.hostingMode} />
                  <div className="mt-1 truncate text-[11px] text-zohor-secondary">
                    {item.primarySourceLabel || '—'}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <MediaRightsStatusBadge status={item.rights.rightsStatus} compact />
                  <div className="mt-1 truncate text-[11px] text-zohor-secondary">
                    {item.rights.owner || 'مالک نامشخص'}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <MediaPublishStatusBadge status={item.publishStatus} compact />
                  <div className="zohor-numerals mt-1 text-[11px] text-zohor-secondary">
                    {item.updatedAtLabel}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      aria-label={`مشاهده ${item.title}`}
                      title="مشاهده جزئیات"
                      data-testid={`media-view-${item.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      aria-label={`ویرایش ${item.title}`}
                      title="ویرایش"
                      data-testid={`media-edit-${item.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tablet & Mobile Card List */}
      <div className="divide-y divide-zohor-border xl:hidden">
        {items.map((item) => (
          <article
            key={item.id}
            data-testid={`media-card-${item.id}`}
            className="p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              <MediaPreview item={item} compact />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onView(item)}
                  className="block w-full text-right text-[13.5px] font-semibold text-zohor-text hover:text-zohor-primary"
                >
                  {item.title}
                </button>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-zohor-secondary">
                  <span>{MEDIA_TYPE_MAP[item.mediaType].shortLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="zohor-numerals">
                    {formatFileSizePersian(item.fileSizeBytes)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono" dir="ltr">
                    {item.id}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <MediaHostingBadge mode={item.hostingMode} />
              <MediaRightsStatusBadge status={item.rights.rightsStatus} compact />
              <MediaPublishStatusBadge status={item.publishStatus} compact />
            </div>

            <div className="flex items-center justify-between border-t border-zohor-border/70 pt-2.5 text-[11.5px] text-zohor-secondary">
              <span className="zohor-numerals">
                {formatPersianNumber(item.topicIds.length)} موضوع ·{' '}
                {formatPersianNumber(item.relatedContentIds.length)} محتوا
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onView(item)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>جزئیات</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>ویرایش</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
