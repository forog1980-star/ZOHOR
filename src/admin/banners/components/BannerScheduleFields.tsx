import { CalendarClock, Info } from 'lucide-react';
import {
  BANNER_ADMIN_STATES,
  computeBannerDisplayStatus,
} from '../metadata';
import type { BannerAdminState } from '../types';
import { BannerStatusBadge } from './BannerStatusBadge';

interface BannerScheduleFieldsProps {
  startAt: string;
  endAt: string;
  adminState: BannerAdminState;
  scheduleError?: string;
  onChangeStartAt: (value: string) => void;
  onChangeEndAt: (value: string) => void;
  onChangeAdminState: (value: BannerAdminState) => void;
}

const inputClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export function BannerScheduleFields({
  startAt,
  endAt,
  adminState,
  scheduleError,
  onChangeStartAt,
  onChangeEndAt,
  onChangeAdminState,
}: BannerScheduleFieldsProps) {
  const computedStatus = computeBannerDisplayStatus({
    adminState,
    startAt,
    endAt,
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="text-right">
          <label
            htmlFor="zohor-banner-start-at"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            تاریخ و ساعت شروع نمایش
          </label>
          <input
            id="zohor-banner-start-at"
            type="datetime-local"
            dir="ltr"
            value={startAt}
            onChange={(event) => onChangeStartAt(event.target.value)}
            className={`${inputClass} text-left`}
          />
          <p className="mt-1 text-[11.5px] text-zohor-secondary">
            در صورت تعیین زمان در آینده، وضعیت نمایش به‌صورت خودکار «زمان‌بندی‌شده» محاسبه می‌شود.
          </p>
        </div>

        <div className="text-right">
          <label
            htmlFor="zohor-banner-end-at"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            تاریخ و ساعت پایان نمایش
          </label>
          <input
            id="zohor-banner-end-at"
            type="datetime-local"
            dir="ltr"
            value={endAt}
            onChange={(event) => onChangeEndAt(event.target.value)}
            className={`${inputClass} text-left`}
          />
          <p className="mt-1 text-[11.5px] text-zohor-secondary">
            نباید پیش از تاریخ شروع باشد. پس از گذشت این زمان، وضعیت نمایش «پایان‌یافته» می‌شود.
          </p>
        </div>
      </div>

      {scheduleError && (
        <p
          role="alert"
          data-testid="banner-schedule-error"
          className="rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-2 text-[12px] font-medium text-[#8C4539]"
        >
          {scheduleError}
        </p>
      )}

      {/* Stored Admin State vs Computed Display Status */}
      <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/40 p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
          <div className="md:col-span-7 text-right">
            <label
              htmlFor="zohor-banner-admin-state"
              className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-text"
            >
              <CalendarClock className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
              <span>وضعیت مدیریتی ذخیره‌شده</span>
            </label>
            <select
              id="zohor-banner-admin-state"
              value={adminState}
              onChange={(event) =>
                onChangeAdminState(event.target.value as BannerAdminState)
              }
              className={inputClass}
            >
              {BANNER_ADMIN_STATES.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-zohor-secondary">
              {BANNER_ADMIN_STATES.find((item) => item.id === adminState)?.hint}
            </p>
          </div>

          <div className="md:col-span-5 rounded-lg border border-zohor-border bg-zohor-surface p-3 text-right">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-zohor-secondary">
              <Info className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
              <span>وضعیت نمایش محاسبه‌شده فعلی</span>
            </div>
            <div className="mt-2" data-testid="banner-computed-status-preview">
              <BannerStatusBadge status={computedStatus} />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zohor-secondary">
              این وضعیت براساس «وضعیت مدیریتی» و «بازه زمانی» به‌طور خودکار تعیین می‌شود.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
