import { Scale } from 'lucide-react';
import type { RightsLicenseStatus } from '../../sources/types';
import { MEDIA_RIGHTS_STATUSES } from '../metadata';
import type { MediaHostingMode, MediaRightsInfo } from '../types';

interface MediaRightsFieldsProps {
  rights: MediaRightsInfo;
  hostingMode: MediaHostingMode;
  onChange: (next: MediaRightsInfo) => void;
}

export function MediaRightsFields({
  rights,
  hostingMode,
  onChange,
}: MediaRightsFieldsProps) {
  return (
    <section className="zohor-card p-5 space-y-4">
      <div className="flex items-start gap-2.5 border-b border-zohor-border pb-3.5">
        <Scale
          className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div>
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            اطلاعات حقوقی، مالکیت اثر و مجوز استفاده
          </h3>
          <p className="mt-0.5 text-[12px] text-zohor-secondary">
            ثبت فایل یا پیوند در کتابخانه رسانه به معنای مجوز بازنشر یا میزبانی
            نیست. اولویت ZOHOR همواره ارجاع به منبع اصلی است.
          </p>
        </div>
      </div>

      {hostingMode === 'hosted' &&
        rights.rightsStatus !== 'licensed_for_publication' &&
        rights.rightsStatus !== 'attribution_allowed' && (
          <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3.5 py-2.5 text-[12px] leading-6 text-zohor-text">
            <strong className="font-semibold">یادآوری حقوقی میزبانی:</strong> برای
            حالت «میزبانی‌شده در ZOHOR»، لازم است مجوز معتبر انتشار یا استفاده
            به‌صورت شفاف مستند شود؛ در غیر این صورت حالت «رسانه ارجاعی» انتخاب گردد.
          </div>
        )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="media-rights-owner"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            مالک اثر / صاحب امتیاز
          </label>
          <input
            id="media-rights-owner"
            data-testid="media-rights-owner"
            type="text"
            value={rights.owner}
            onChange={(e) => onChange({ ...rights, owner: e.target.value })}
            placeholder="نام پدیدآورنده، مؤسسه یا ناشر صاحب حقوق"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="media-rights-license-type"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            نوع مجوز
          </label>
          <input
            id="media-rights-license-type"
            data-testid="media-rights-license-type"
            type="text"
            value={rights.licenseType}
            onChange={(e) => onChange({ ...rights, licenseType: e.target.value })}
            placeholder="مثلاً CC BY-NC 4.0، ارجاع پژوهشی یا مجوز کتبی"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="media-rights-status"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            وضعیت حقوقی استفاده
          </label>
          <select
            id="media-rights-status"
            data-testid="media-rights-status"
            value={rights.rightsStatus}
            onChange={(e) =>
              onChange({
                ...rights,
                rightsStatus: e.target.value as RightsLicenseStatus,
              })
            }
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {MEDIA_RIGHTS_STATUSES.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="media-rights-note"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            یادداشت حقوقی و محدودیت‌ها
          </label>
          <input
            id="media-rights-note"
            data-testid="media-rights-note"
            type="text"
            value={rights.legalNote}
            onChange={(e) => onChange({ ...rights, legalNote: e.target.value })}
            placeholder="توضیح شرایط ارجاع، محدودیت میزبانی یا نیاز به استعلام"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
