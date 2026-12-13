import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { getSourcePrimaryCreator, SOURCE_TYPE_MAP } from '../metadata';
import type { ScientificSource } from '../types';
import { SourceLicenseBadge, SourceStatusBadge } from './SourceStatusBadge';

interface SourceListProps {
  items: ScientificSource[];
  currentPage: number;
  totalPages: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onView: (source: ScientificSource) => void;
  onEdit: (source: ScientificSource) => void;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function SourceList({
  items,
  currentPage,
  totalPages,
  hasActiveFilters,
  onPageChange,
  onView,
  onEdit,
  onCreateNew,
  onResetFilters,
}: SourceListProps) {
  if (items.length === 0) {
    return (
      <section className="zohor-card p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
          <BookOpen className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <h2 className="mt-4 text-[15px] font-semibold text-zohor-text">
          {hasActiveFilters
            ? 'هیچ منبعی مطابق فیلترها یا عبارت جست‌وجو یافت نشد'
            : 'هنوز منبعی در کتابخانه ثبت نشده است'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-6 text-zohor-secondary">
          {hasActiveFilters
            ? 'معیارهای فیلتر را تغییر دهید یا همه فیلترها را پاک کنید تا کل فهرست منابع کتابخانه نمایش داده شود.'
            : 'برای شروع ساماندهی کتابخانه علمی ZOHOR، نخستین منبع را ثبت کنید.'}
        </p>
        <div className="mt-5 flex justify-center">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              <RotateCcw className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
              <span>پاک‌کردن همه فیلترها</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              <span>افزودن منبع جدید</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="فهرست منابع علمی کتابخانه ZOHOR"
      className="zohor-card overflow-hidden"
    >
      {/* Desktop Table (xl+, table-fixed for guaranteed 0px internal overflow) */}
      <div className="hidden xl:block">
        <table className="w-full table-fixed border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/50 text-[12px] font-semibold text-zohor-secondary">
              <th className="w-[30%] px-4 py-3">عنوان منبع و شناسه</th>
              <th className="w-[14%] px-3 py-3">نوع و زبان</th>
              <th className="w-[15%] px-3 py-3">پدیدآور / مبدأ</th>
              <th className="w-[15%] px-3 py-3">اعتبارسنجی علمی</th>
              <th className="w-[15%] px-3 py-3">مجوز و حقوق نشر</th>
              <th className="w-[11%] px-3 py-3 text-left">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border/70 text-[13px]">
            {items.map((source) => {
              const typeMeta = SOURCE_TYPE_MAP[source.type];
              const creator = getSourcePrimaryCreator(source);
              return (
                <tr
                  key={source.id}
                  data-testid={`source-row-${source.id}`}
                  className="transition-colors duration-150 hover:bg-zohor-cream-subtle/45"
                >
                  <td className="px-4 py-3.5 align-top">
                    <button
                      type="button"
                      onClick={() => onView(source)}
                      data-testid={`source-open-detail-${source.id}`}
                      className="block w-full text-right font-medium text-zohor-text leading-snug hover:text-zohor-primary"
                    >
                      <span className="line-clamp-2">{source.persianTitle}</span>
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zohor-secondary">
                      <span dir="ltr" className="font-mono">
                        {source.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="zohor-numerals">
                        {formatPersianNumber(source.topicIds.length)} موضوع
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="zohor-numerals">
                        {formatPersianNumber(source.relatedContents.length)} محتوا
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <div className="text-[12.5px] font-medium text-zohor-text truncate">
                      {typeMeta.shortLabel}
                    </div>
                    <div className="mt-1 text-[11.5px] text-zohor-secondary">
                      {source.language}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <div className="line-clamp-2 text-[12.5px] text-zohor-text/90">
                      {creator}
                    </div>
                    <div className="mt-1 zohor-numerals text-[11px] text-zohor-secondary">
                      {source.updatedAtLabel}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <SourceStatusBadge status={source.verificationStatus} compact />
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <SourceLicenseBadge
                      status={source.rights.usagePermissionStatus}
                      compact
                    />
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(source)}
                        title={`مشاهده جزئیات «${source.persianTitle}»`}
                        aria-label={`مشاهده جزئیات ${source.persianTitle}`}
                        data-testid={`source-view-btn-${source.id}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:border-zohor-border-strong hover:bg-zohor-cream-subtle hover:text-zohor-text"
                      >
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(source)}
                        title={`ویرایش «${source.persianTitle}»`}
                        aria-label={`ویرایش ${source.persianTitle}`}
                        data-testid={`source-edit-btn-${source.id}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors hover:border-zohor-border-strong hover:bg-zohor-cream-subtle hover:text-zohor-primary"
                      >
                        <Edit3 className="h-3.5 w-3.5" strokeWidth={1.8} />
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
        {items.map((source) => {
          const typeMeta = SOURCE_TYPE_MAP[source.type];
          const creator = getSourcePrimaryCreator(source);
          return (
            <article
              key={source.id}
              data-testid={`source-card-${source.id}`}
              className="p-4 space-y-3"
            >
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onView(source)}
                  className="text-right text-[14px] font-semibold text-zohor-text leading-snug hover:text-zohor-primary"
                >
                  {source.persianTitle}
                </button>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
                  <span dir="ltr" className="font-mono">
                    {source.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{typeMeta.shortLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{source.language}</span>
                </div>
              </div>

              <div className="text-[12.5px] text-zohor-text/85">
                <span className="text-zohor-secondary">پدیدآور / مبدأ: </span>
                <span>{creator}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SourceStatusBadge status={source.verificationStatus} compact />
                <SourceLicenseBadge
                  status={source.rights.usagePermissionStatus}
                  compact
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-2.5 text-[11.5px] text-zohor-secondary">
                <span className="zohor-numerals">
                  {formatPersianNumber(source.topicIds.length)} موضوع ·{' '}
                  {formatPersianNumber(source.relatedContents.length)} محتوا
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onView(source)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.8} />
                    <span>جزئیات</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(source)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.8} />
                    <span>ویرایش</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div
          data-testid="source-pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border bg-zohor-cream-subtle/35 px-4 py-3"
        >
          <p className="zohor-numerals text-[12px] text-zohor-secondary">
            صفحه {formatPersianNumber(currentPage)} از{' '}
            {formatPersianNumber(totalPages)}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              data-testid="source-page-prev"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text whitespace-nowrap transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>قبلی</span>
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              data-testid="source-page-next"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text whitespace-nowrap transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>بعدی</span>
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
