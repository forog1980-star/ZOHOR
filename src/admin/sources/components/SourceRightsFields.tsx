import { ShieldAlert } from 'lucide-react';
import { PERMISSION_FLAG_OPTIONS, RIGHTS_LICENSE_STATUSES } from '../metadata';
import type {
  PermissionFlag,
  RightsLicenseStatus,
  SourceRightsInfo,
} from '../types';

interface SourceRightsFieldsProps {
  value: SourceRightsInfo;
  onChange: (next: SourceRightsInfo) => void;
}

export function SourceRightsFields({ value, onChange }: SourceRightsFieldsProps) {
  const update = <K extends keyof SourceRightsInfo>(
    field: K,
    nextVal: SourceRightsInfo[K],
  ) => {
    onChange({ ...value, [field]: nextVal });
  };

  return (
    <section
      aria-label="حقوق نشر و مجوز استفاده منبع"
      className="space-y-4 border-t border-zohor-border pt-5"
    >
      <div>
        <h3 className="text-[14.5px] font-semibold text-zohor-text">
          حقوق نشر، مالکیت معنوی و مجوز استفاده
        </h3>
        <p className="mt-1 text-[12px] text-zohor-secondary">
          هیچ منبعی صرفاً به دلیل ثبت در کتابخانه مجاز به بازنشر یا میزبانی فایل تلقی نمی‌شود؛ اولویت همواره با معرفی و ارجاع به منبع اصلی است.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[#E7D8B8] bg-[#F8F3E8]/70 px-3.5 py-2.5 text-[12px] leading-6 text-[#6D5631]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span>
          در نسخه آزمایشی فعلی هیچ فایلی بارگذاری یا میزبانی نمی‌شود و وضعیت حقوقی ثبت‌شده صرفاً برای مستندسازی سیاست ارجاع است.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="src-rights-holder"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            مالک حقوق اثر
          </label>
          <input
            id="src-rights-holder"
            data-testid="source-input-rights-holder"
            type="text"
            value={value.rightsHolder}
            onChange={(e) => update('rightsHolder', e.target.value)}
            placeholder="نام مؤلف، ناشر، نشریه یا مرکز صاحب اثر"
            className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="src-license-type"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            نوع مجوز
          </label>
          <input
            id="src-license-type"
            data-testid="source-input-license-type"
            type="text"
            value={value.licenseType}
            onChange={(e) => update('licenseType', e.target.value)}
            placeholder="مثلاً: ارجاع استنادی، دسترسی باز، یا تمامی حقوق محفوظ"
            className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="src-usage-permission"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            وضعیت اجازه استفاده
          </label>
          <select
            id="src-usage-permission"
            data-testid="source-select-license-status"
            value={value.usagePermissionStatus}
            onChange={(e) =>
              update(
                'usagePermissionStatus',
                e.target.value as RightsLicenseStatus,
              )
            }
            className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {RIGHTS_LICENSE_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Granular Permission Flags */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="src-can-quote"
            className="block text-[12px] font-medium text-zohor-text"
          >
            امکان نقل‌قول
          </label>
          <select
            id="src-can-quote"
            data-testid="source-select-can-quote"
            value={value.canQuote}
            onChange={(e) => update('canQuote', e.target.value as PermissionFlag)}
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {PERMISSION_FLAG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="src-can-republish"
            className="block text-[12px] font-medium text-zohor-text"
          >
            امکان بازنشر
          </label>
          <select
            id="src-can-republish"
            data-testid="source-select-can-republish"
            value={value.canRepublish}
            onChange={(e) =>
              update('canRepublish', e.target.value as PermissionFlag)
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {PERMISSION_FLAG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="src-can-translate"
            className="block text-[12px] font-medium text-zohor-text"
          >
            امکان ترجمه
          </label>
          <select
            id="src-can-translate"
            data-testid="source-select-can-translate"
            value={value.canTranslate}
            onChange={(e) =>
              update('canTranslate', e.target.value as PermissionFlag)
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {PERMISSION_FLAG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="src-can-host"
            className="block text-[12px] font-medium text-zohor-text"
          >
            امکان میزبانی فایل
          </label>
          <select
            id="src-can-host"
            data-testid="source-select-can-host"
            value={value.canHostFile}
            onChange={(e) =>
              update('canHostFile', e.target.value as PermissionFlag)
            }
            className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {PERMISSION_FLAG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="src-usage-restrictions"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            محدودیت‌های استفاده
          </label>
          <textarea
            id="src-usage-restrictions"
            data-testid="source-input-usage-restrictions"
            rows={2}
            value={value.usageRestrictions}
            onChange={(e) => update('usageRestrictions', e.target.value)}
            placeholder="مثلاً: فقط ذکر ارجاع کتاب‌شناختی و منع بازنشر متن کامل..."
            className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="src-legal-notes"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            توضیحات حقوقی
          </label>
          <textarea
            id="src-legal-notes"
            data-testid="source-input-legal-notes"
            rows={2}
            value={value.legalNotes}
            onChange={(e) => update('legalNotes', e.target.value)}
            placeholder="توضیحات تکمیلی درباره استعلام حقوقی یا ارجاع به منبع اصلی..."
            className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
