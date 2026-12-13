import { ChevronLeft, ChevronRight, Eye, PencilLine, RotateCcw } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { CONTENT_TYPE_MAP } from '../metadata';
import type { ContentItem } from '../types';
import { ContentStatusBadge } from './ContentStatusBadge';

interface ContentListProps {
  items: ContentItem[];
  currentPage: number;
  totalPages: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onView: (item: ContentItem) => void;
  onEdit: (item: ContentItem) => void;
  onResetFilters: () => void;
}

export function ContentList({
  items,
  currentPage,
  totalPages,
  hasActiveFilters,
  onPageChange,
  onView,
  onEdit,
  onResetFilters,
}: ContentListProps) {
  if (items.length === 0) {
    return (
      <section className="zohor-card px-6 py-12 text-center">
        <p className="text-[14.5px] font-medium text-zohor-text">
          محتوایی مطابق با فیلترها یا عبارت جست‌وجوی شما یافت نشد.
        </p>
        <p className="mt-1.5 text-[12.5px] text-zohor-secondary">
          می‌توانید کلیدواژه دیگری جست‌وجو کنید یا فیلترهای فعال را پاک نمایید.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[12.5px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
            <span>پاک‌کردن همه فیلترها</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="فهرست یکپارچه محتوا"
      className="zohor-card overflow-hidden"
    >
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/60 text-[12px] font-medium text-zohor-secondary">
              <th scope="col" className="px-5 py-3.5 font-medium">
                عنوان
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium whitespace-nowrap">
                نوع
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium whitespace-nowrap">
                موضوع
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium whitespace-nowrap">
                وضعیت
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium whitespace-nowrap">
                آخرین ویرایش
              </th>
              <th scope="col" className="px-5 py-3.5 font-medium whitespace-nowrap text-left">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border text-[13px]">
            {items.map((item) => {
              const typeMeta = CONTENT_TYPE_MAP[item.type];
              return (
                <tr
                  key={item.id}
                  className="transition-colors duration-150 hover:bg-zohor-cream-subtle/50"
                >
                  <td className="max-w-[340px] px-5 py-3.5 align-top">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="text-right font-medium text-zohor-text transition-colors duration-150 hover:text-zohor-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
                    >
                      {item.title}
                    </button>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-zohor-secondary">
                      {item.summary}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap text-[12.5px] text-zohor-text/90">
                    {typeMeta.shortLabel}
                  </td>
                  <td className="px-4 py-3.5 align-top text-[12.5px] text-zohor-secondary">
                    {item.topic}
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <ContentStatusBadge status={item.status} />
                  </td>
                  <td className="zohor-numerals px-4 py-3.5 align-top whitespace-nowrap text-[12px] text-zohor-secondary">
                    {item.updatedAtLabel}
                  </td>
                  <td className="px-5 py-3.5 align-top whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
                      >
                        <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.7} />
                        <span>مشاهده</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
                      >
                        <PencilLine className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.7} />
                        <span>ویرایش</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Clean Row List (< lg) */}
      <ul className="divide-y divide-zohor-border lg:hidden">
        {items.map((item) => {
          const typeMeta = CONTENT_TYPE_MAP[item.type];
          return (
            <li key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11.5px] font-medium text-zohor-primary">
                  {typeMeta.label}
                </span>
                <ContentStatusBadge status={item.status} />
              </div>

              <button
                type="button"
                onClick={() => onView(item)}
                className="mt-1.5 block w-full text-right text-[14px] font-medium text-zohor-text hover:text-zohor-primary"
              >
                {item.title}
              </button>

              <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-zohor-secondary">
                {item.summary}
              </p>

              <div className="zohor-numerals mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-zohor-secondary">
                <span>{item.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{item.updatedAtLabel}</span>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-zohor-border/70 pt-3">
                <button
                  type="button"
                  onClick={() => onView(item)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.7} />
                  <span>مشاهده</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <PencilLine className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.7} />
                  <span>ویرایش</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Simple Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zohor-border bg-zohor-cream-subtle/40 px-4 py-3 sm:px-5 text-[12px]">
          <span className="zohor-numerals text-zohor-secondary">
            صفحه{' '}
            <span className="font-medium text-zohor-text">
              {formatPersianNumber(currentPage)}
            </span>{' '}
            از{' '}
            <span className="font-medium text-zohor-text">
              {formatPersianNumber(totalPages)}
            </span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text transition-colors duration-150 hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>قبلی</span>
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text transition-colors duration-150 hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>بعدی</span>
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
