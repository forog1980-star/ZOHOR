import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  MEDIA_HOSTING_MODES,
  MEDIA_PUBLISH_STATUSES,
  MEDIA_RIGHTS_STATUSES,
  MEDIA_SORT_OPTIONS,
  MEDIA_TYPES,
} from '../metadata';
import type {
  MediaFilterState,
  MediaHostingMode,
  MediaPublishStatus,
  MediaSortOption,
  MediaType,
} from '../types';
import type { RightsLicenseStatus } from '../../sources/types';

interface MediaFiltersProps {
  filters: MediaFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: MediaFilterState) => void;
  onReset: () => void;
}

export function MediaFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: MediaFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلترهای کتابخانه رسانه"
      className="zohor-card p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="جست‌وجو بر اساس عنوان، نام فایل، شناسه، مالک اثر یا منبع اصلی..."
            aria-label="جست‌وجوی رسانه"
            data-testid="media-search-input"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3.5 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="مرتب‌سازی رسانه‌ها"
            data-testid="media-sort-select"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ ...filters, sortBy: e.target.value as MediaSortOption })
            }
            className="h-10 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {MEDIA_SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                مرتب‌سازی: {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              data-testid="media-filters-reset"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 text-[12.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>بازنشانی فیلترها</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="media-filter-type"
            className="mb-1 block text-[11.5px] font-medium text-zohor-secondary"
          >
            نوع رسانه
          </label>
          <select
            id="media-filter-type"
            data-testid="media-filter-type"
            value={filters.mediaType}
            onChange={(e) =>
              onChange({
                ...filters,
                mediaType: e.target.value as MediaType | 'all',
              })
            }
            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه انواع رسانه</option>
            {MEDIA_TYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="media-filter-hosting"
            className="mb-1 block text-[11.5px] font-medium text-zohor-secondary"
          >
            سیاست میزبانی
          </label>
          <select
            id="media-filter-hosting"
            data-testid="media-filter-hosting"
            value={filters.hostingMode}
            onChange={(e) =>
              onChange({
                ...filters,
                hostingMode: e.target.value as MediaHostingMode | 'all',
              })
            }
            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه حالت‌های میزبانی</option>
            {MEDIA_HOSTING_MODES.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {mode.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="media-filter-rights"
            className="mb-1 block text-[11.5px] font-medium text-zohor-secondary"
          >
            وضعیت حقوقی و مجوز
          </label>
          <select
            id="media-filter-rights"
            data-testid="media-filter-rights"
            value={filters.rightsStatus}
            onChange={(e) =>
              onChange({
                ...filters,
                rightsStatus: e.target.value as RightsLicenseStatus | 'all',
              })
            }
            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌های حقوقی</option>
            {MEDIA_RIGHTS_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="media-filter-publish"
            className="mb-1 block text-[11.5px] font-medium text-zohor-secondary"
          >
            وضعیت انتشار
          </label>
          <select
            id="media-filter-publish"
            data-testid="media-filter-publish"
            value={filters.publishStatus}
            onChange={(e) =>
              onChange({
                ...filters,
                publishStatus: e.target.value as MediaPublishStatus | 'all',
              })
            }
            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌های انتشار</option>
            {MEDIA_PUBLISH_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
        <span className="zohor-numerals" data-testid="media-filtered-summary">
          نمایش {formatPersianNumber(filteredCount)} رسانه از مجموع{' '}
          {formatPersianNumber(totalCount)} رکورد کتابخانه
        </span>
      </div>
    </section>
  );
}
