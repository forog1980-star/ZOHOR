import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  CONTENT_STATUSES,
  CONTENT_TYPES,
  SCIENTIFIC_TOPICS,
  SORT_OPTIONS,
} from '../metadata';
import type {
  ContentFilterState,
  ContentSortOption,
  ContentStatus,
  ContentType,
} from '../types';

interface ContentFiltersProps {
  filters: ContentFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: ContentFilterState) => void;
  onReset: () => void;
}

const selectClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export function ContentFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: ContentFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلترهای فهرست محتوا"
      className="zohor-card p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="zohor-content-search" className="sr-only">
            جست‌وجو در عنوان و توضیح کوتاه
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <input
              id="zohor-content-search"
              type="search"
              value={filters.query}
              onChange={(event) =>
                onChange({ ...filters, query: event.target.value })
              }
              placeholder="جست‌وجو در عنوان یا توضیح کوتاه..."
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Content Type Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="zohor-filter-type" className="sr-only">
            فیلتر نوع محتوا
          </label>
          <select
            id="zohor-filter-type"
            value={filters.type}
            onChange={(event) =>
              onChange({
                ...filters,
                type: event.target.value as ContentType | 'all',
              })
            }
            className={selectClass}
          >
            <option value="all">همه انواع محتوا</option>
            {CONTENT_TYPES.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="zohor-filter-status" className="sr-only">
            فیلتر وضعیت محتوا
          </label>
          <select
            id="zohor-filter-status"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target.value as ContentStatus | 'all',
              })
            }
            className={selectClass}
          >
            <option value="all">همه وضعیت‌ها</option>
            {CONTENT_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Scientific Topic Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="zohor-filter-topic" className="sr-only">
            فیلتر موضوع علمی
          </label>
          <select
            id="zohor-filter-topic"
            value={filters.topic}
            onChange={(event) =>
              onChange({
                ...filters,
                topic: event.target.value,
              })
            }
            className={selectClass}
          >
            <option value="all">همه موضوعات</option>
            {SCIENTIFIC_TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Select */}
        <div className="lg:col-span-2">
          <label htmlFor="zohor-sort-by" className="sr-only">
            مرتب‌سازی
          </label>
          <select
            id="zohor-sort-by"
            value={filters.sortBy}
            onChange={(event) =>
              onChange({
                ...filters,
                sortBy: event.target.value as ContentSortOption,
              })
            }
            className={selectClass}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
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
          مورد · داده آزمایشی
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
