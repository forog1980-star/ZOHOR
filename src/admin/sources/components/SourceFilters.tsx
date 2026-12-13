import { RotateCcw, Search, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  RIGHTS_LICENSE_STATUSES,
  SOURCE_LANGUAGES,
  SOURCE_SORT_OPTIONS,
  SOURCE_TYPES,
  SOURCE_VERIFICATION_STATUSES,
} from '../metadata';
import type {
  RightsLicenseStatus,
  SourceFilterState,
  SourceLanguage,
  SourceSortOption,
  SourceType,
  SourceVerificationStatus,
} from '../types';

interface SourceFiltersProps {
  filters: SourceFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: SourceFilterState) => void;
  onReset: () => void;
}

export function SourceFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: SourceFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلتر منابع علمی"
      className="zohor-card p-4 sm:p-5 space-y-4"
    >
      {/* Search & Sort Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
            placeholder="جست‌وجو بر اساس عنوان فارسی/اصلی، نویسنده، ناشر، سخنران یا شناسه منبع..."
            aria-label="جست‌وجوی منابع علمی"
            data-testid="source-search-input"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-9 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 focus:border-zohor-primary focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, query: '' })}
              aria-label="پاک‌کردن جست‌وجو"
              className="absolute left-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>

        <div className="w-full lg:w-[220px] shrink-0">
          <select
            aria-label="مرتب‌سازی منابع"
            data-testid="source-sort-select"
            value={filters.sortBy}
            onChange={(event) =>
              onChange({
                ...filters,
                sortBy: event.target.value as SourceSortOption,
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {SOURCE_SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                مرتب‌سازی: {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Structured Filters Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="source-filter-type"
            className="block text-[11.5px] font-medium text-zohor-secondary"
          >
            نوع منبع
          </label>
          <select
            id="source-filter-type"
            data-testid="source-filter-type"
            value={filters.type}
            onChange={(event) =>
              onChange({
                ...filters,
                type: event.target.value as SourceType | 'all',
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه انواع منابع</option>
            {SOURCE_TYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="source-filter-language"
            className="block text-[11.5px] font-medium text-zohor-secondary"
          >
            زبان منبع
          </label>
          <select
            id="source-filter-language"
            data-testid="source-filter-language"
            value={filters.language}
            onChange={(event) =>
              onChange({
                ...filters,
                language: event.target.value as SourceLanguage | 'all',
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه زبان‌ها</option>
            {SOURCE_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="source-filter-verification"
            className="block text-[11.5px] font-medium text-zohor-secondary"
          >
            وضعیت اعتبارسنجی علمی
          </label>
          <select
            id="source-filter-verification"
            data-testid="source-filter-verification"
            value={filters.verificationStatus}
            onChange={(event) =>
              onChange({
                ...filters,
                verificationStatus: event.target.value as
                  | SourceVerificationStatus
                  | 'all',
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌های بررسی</option>
            {SOURCE_VERIFICATION_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="source-filter-license"
            className="block text-[11.5px] font-medium text-zohor-secondary"
          >
            وضعیت حقوق نشر و مجوز
          </label>
          <select
            id="source-filter-license"
            data-testid="source-filter-license"
            value={filters.licenseStatus}
            onChange={(event) =>
              onChange({
                ...filters,
                licenseStatus: event.target.value as RightsLicenseStatus | 'all',
              })
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌های مجوز</option>
            {RIGHTS_LICENSE_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Result Count & Reset Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border pt-3">
        <p
          data-testid="source-filter-count"
          className="zohor-numerals text-[12px] text-zohor-secondary"
        >
          نمایش {formatPersianNumber(filteredCount)} منبع از مجموع{' '}
          {formatPersianNumber(totalCount)} رکورد کتابخانه
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            data-testid="source-reset-filters"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zohor-border px-3 text-[12px] font-medium text-zohor-primary whitespace-nowrap shrink-0 hover:bg-zohor-cream-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>پاک‌کردن همه فیلترها</span>
          </button>
        )}
      </div>
    </section>
  );
}
