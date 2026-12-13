import { ChevronsDownUp, ChevronsUpDown, RotateCcw, Search, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { TOPIC_STATUSES } from '../metadata';
import type { TopicFilterState, TopicStatus } from '../types';

interface TopicFiltersProps {
  filters: TopicFilterState;
  totalCount: number;
  matchedCount: number;
  hasActiveFilters: boolean;
  onChange: (next: TopicFilterState) => void;
  onReset: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function TopicFilters({
  filters,
  totalCount,
  matchedCount,
  hasActiveFilters,
  onChange,
  onReset,
  onExpandAll,
  onCollapseAll,
}: TopicFiltersProps) {
  const statusOptions: Array<{ id: TopicStatus | 'all'; label: string }> = [
    { id: 'all', label: 'همه وضعیت‌ها' },
    ...TOPIC_STATUSES.map((item) => ({ id: item.id, label: item.label })),
  ];

  return (
    <section
      aria-label="جست‌وجو و فیلتر موضوعات علمی"
      className="zohor-card p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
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
            placeholder="جست‌وجو بر اساس عنوان فارسی، انگلیسی، عربی، نامک یا شناسه یکتا..."
            aria-label="جست‌وجوی موضوعات علمی"
            data-testid="topic-search-input"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-9 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 focus:border-zohor-primary focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, query: '' })}
              aria-label="پاک‌کردن عبارت جست‌وجو"
              className="absolute left-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>

        {/* Tree Expand/Collapse Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExpandAll}
            data-testid="topic-expand-all"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] font-medium text-zohor-text whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <ChevronsUpDown className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
            <span>بازکردن همه</span>
          </button>

          <button
            type="button"
            onClick={onCollapseAll}
            data-testid="topic-collapse-all"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] font-medium text-zohor-text whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <ChevronsDownUp className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
            <span>جمع‌کردن همه</span>
          </button>
        </div>
      </div>

      {/* Status Segmented Filter & Count Bar */}
      <div className="flex flex-col gap-3 border-t border-zohor-border pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="فیلتر وضعیت موضوع"
          className="flex flex-wrap items-center gap-1.5"
        >
          {statusOptions.map((option) => {
            const isSelected = filters.status === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ ...filters, status: option.id })}
                aria-pressed={isSelected}
                data-testid={`topic-filter-status-${option.id}`}
                className={`inline-flex h-8 items-center rounded-md px-3 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary ${
                  isSelected
                    ? 'bg-zohor-primary text-white'
                    : 'bg-zohor-cream-subtle text-zohor-secondary hover:bg-zohor-cream hover:text-zohor-text'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="zohor-numerals text-[12px] text-zohor-secondary whitespace-nowrap">
            {hasActiveFilters
              ? `${formatPersianNumber(matchedCount)} موضوع مطابق از مجموع ${formatPersianNumber(totalCount)}`
              : `مجموع ${formatPersianNumber(totalCount)} موضوع علمی در درخت`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              data-testid="topic-reset-filters"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zohor-border px-2.5 text-[12px] font-medium text-zohor-primary whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-cream-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>پاک‌کردن فیلترها</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
