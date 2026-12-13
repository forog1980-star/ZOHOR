import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { WORKFLOW_RECORD_TYPES, WORKFLOW_STAGES } from '../metadata';
import type {
  WorkflowFilterState,
  WorkflowRecordType,
  WorkflowStage,
} from '../types';

interface WorkflowFiltersProps {
  filters: WorkflowFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: WorkflowFilterState) => void;
  onReset: () => void;
}

export function WorkflowFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: WorkflowFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلترهای گردش کار پژوهش"
      className="zohor-card p-4 sm:p-5 space-y-4"
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="جست‌وجو بر اساس عنوان، شناسه گردش کار یا خلاصه..."
            aria-label="جست‌وجو در گردش کار پژوهش"
            data-testid="workflow-search-input"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3.5 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="فیلتر نوع رکورد"
            data-testid="workflow-filter-type"
            value={filters.recordType}
            onChange={(e) =>
              onChange({
                ...filters,
                recordType: e.target.value as WorkflowRecordType | 'all',
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه انواع رکورد علمی</option>
            {WORKFLOW_RECORD_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4">
          <select
            aria-label="فیلتر مرحله گردش کار"
            data-testid="workflow-filter-stage"
            value={filters.stage}
            onChange={(e) =>
              onChange({
                ...filters,
                stage: e.target.value as WorkflowStage | 'all',
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه مراحل گردش کار</option>
            {WORKFLOW_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
        <div className="flex flex-wrap items-center gap-4">
          <span className="zohor-numerals" data-testid="workflow-filtered-summary">
            نمایش {formatPersianNumber(filteredCount)} پرونده از مجموع{' '}
            {formatPersianNumber(totalCount)} رکورد گردش کار
          </span>

          <label className="inline-flex cursor-pointer items-center gap-2 text-zohor-text">
            <input
              type="checkbox"
              checked={filters.onlyActionNeeded}
              onChange={(e) =>
                onChange({ ...filters, onlyActionNeeded: e.target.checked })
              }
              className="h-4 w-4 accent-[#80664F]"
            />
            <span>فقط پرونده‌های نیازمند اقدام</span>
          </label>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            data-testid="workflow-filters-reset"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-2.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>بازنشانی فیلترها</span>
          </button>
        )}
      </div>
    </section>
  );
}
