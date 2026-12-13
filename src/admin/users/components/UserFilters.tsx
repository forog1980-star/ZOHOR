import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { ACTIVE_ROLES, USER_STATUSES } from '../metadata';
import type {
  ActiveAdminRoleId,
  UserAccountStatus,
  UserFilterState,
} from '../types';

interface UserFiltersProps {
  filters: UserFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onChange: (next: UserFilterState) => void;
  onReset: () => void;
}

export function UserFilters({
  filters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onChange,
  onReset,
}: UserFiltersProps) {
  return (
    <section
      aria-label="جست‌وجو و فیلتر کاربران"
      className="zohor-card p-4 sm:p-5 space-y-4"
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="جست‌وجو بر اساس نام نمایشی، نام کامل، شناسه یا ایمیل آزمایشی..."
            aria-label="جست‌وجوی کاربر"
            data-testid="user-search-input"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3.5 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="فیلتر بر اساس نقش فعال"
            data-testid="user-filter-role"
            value={filters.role}
            onChange={(e) =>
              onChange({
                ...filters,
                role: e.target.value as ActiveAdminRoleId | 'all',
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه نقش‌های فعال</option>
            {ACTIVE_ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="فیلتر بر اساس وضعیت حساب"
            data-testid="user-filter-status"
            value={filters.status}
            onChange={(e) =>
              onChange({
                ...filters,
                status: e.target.value as UserAccountStatus | 'all',
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌های حساب</option>
            {USER_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
        <span className="zohor-numerals" data-testid="user-filtered-summary">
          نمایش {formatPersianNumber(filteredCount)} کاربر آزمایشی از مجموع{' '}
          {formatPersianNumber(totalCount)} حساب
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            data-testid="user-filters-reset"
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
