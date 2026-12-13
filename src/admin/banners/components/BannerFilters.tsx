import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { BANNER_DISPLAY_STATUSES, BANNER_SORT_OPTIONS } from '../metadata';
import type {
  BannerDisplayStatus,
  BannerFilterState,
  BannerSortOption,
} from '../types';

interface BannerFiltersProps {
  filters: BannerFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: BannerFilterState) => void;
  onReset: () => void;
}

const selectClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export function BannerFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: BannerFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلترهای فهرست بنرها"
      className="zohor-card p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by banner title */}
        <div className="sm:col-span-2 lg:col-span-6">
          <label htmlFor="zohor-banner-search" className="sr-only">
            جست‌وجو بر اساس عنوان بنر
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <input
              id="zohor-banner-search"
              type="search"
              value={filters.query}
              onChange={(event) =>
                onChange({ ...filters, query: event.target.value })
              }
              placeholder="جست‌وجو در عنوان بنر..."
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Filter by computed display status */}
        <div className="lg:col-span-3">
          <label htmlFor="zohor-banner-filter-status" className="sr-only">
            فیلتر وضعیت نمایش بنر
          </label>
          <select
            id="zohor-banner-filter-status"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target.value as BannerDisplayStatus | 'all',
              })
            }
            className={selectClass}
          >
            <option value="all">همه وضعیت‌های نمایش</option>
            {BANNER_DISPLAY_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="lg:col-span-3">
          <label htmlFor="zohor-banner-sort" className="sr-only">
            مرتب‌سازی بنرها
          </label>
          <select
            id="zohor-banner-sort"
            value={filters.sortBy}
            onChange={(event) =>
              onChange({
                ...filters,
                sortBy: event.target.value as BannerSortOption,
              })
            }
            className={selectClass}
          >
            {BANNER_SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
        <div className="zohor-numerals">
          نمایش{' '}
          <span className="font-medium text-zohor-text">
            {formatPersianNumber(filteredCount)}
          </span>{' '}
          از{' '}
          <span className="font-medium text-zohor-text">
            {formatPersianNumber(totalCount)}
          </span>{' '}
          بنر · حافظه موقت رابط کاربری (داده آزمایشی)
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-zohor-primary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>پاک‌کردن همه فیلترها</span>
          </button>
        )}
      </div>
    </section>
  );
}
