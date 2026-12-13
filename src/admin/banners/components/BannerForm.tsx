import { useMemo, useState } from 'react';
import { ArrowRight, Check, FileEdit, Save } from 'lucide-react';
import {
  BANNER_LINK_TYPES,
  validateBannerTargetUrl,
} from '../metadata';
import type {
  BannerAdminState,
  BannerImageAsset,
  BannerItem,
  BannerLinkType,
} from '../types';
import { BannerConfirmDialog } from './BannerConfirmDialog';
import { BannerImageFields } from './BannerImageFields';
import { BannerPreview } from './BannerPreview';
import { BannerScheduleFields } from './BannerScheduleFields';

export interface BannerFormValues {
  title: string;
  description: string;
  desktopImage: BannerImageAsset | null;
  mobileImage: BannerImageAsset | null;
  ctaText: string;
  linkType: BannerLinkType;
  targetUrl: string;
  displayOrder: string;
  startAt: string;
  endAt: string;
  adminState: BannerAdminState;
}

interface BannerFormProps {
  mode: 'create' | 'edit';
  initialBanner?: BannerItem;
  defaultDisplayOrder: number;
  onSubmit: (values: Omit<BannerItem, 'id' | 'updatedAt' | 'isSampleData'>) => void;
  onCancel: () => void;
}

interface ValidationErrors {
  title?: string;
  desktopImage?: string;
  targetUrl?: string;
  displayOrder?: string;
  schedule?: string;
}

const inputClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

function buildInitialValues(
  initialBanner: BannerItem | undefined,
  defaultDisplayOrder: number,
): BannerFormValues {
  if (initialBanner) {
    return {
      title: initialBanner.title,
      description: initialBanner.description,
      desktopImage: initialBanner.desktopImage,
      mobileImage: initialBanner.mobileImage,
      ctaText: initialBanner.ctaText,
      linkType: initialBanner.linkType,
      targetUrl: initialBanner.targetUrl,
      displayOrder: String(initialBanner.displayOrder),
      startAt: initialBanner.startAt,
      endAt: initialBanner.endAt,
      adminState: initialBanner.adminState,
    };
  }
  return {
    title: '',
    description: '',
    desktopImage: null,
    mobileImage: null,
    ctaText: '',
    linkType: 'internal',
    targetUrl: '',
    displayOrder: String(defaultDisplayOrder),
    startAt: '',
    endAt: '',
    adminState: 'draft',
  };
}

export function BannerForm({
  mode,
  initialBanner,
  defaultDisplayOrder,
  onSubmit,
  onCancel,
}: BannerFormProps) {
  const baseline = useMemo(
    () => buildInitialValues(initialBanner, defaultDisplayOrder),
    [initialBanner, defaultDisplayOrder],
  );

  const [values, setValues] = useState<BannerFormValues>(baseline);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);

  const isDirty = useMemo(() => {
    return (
      values.title !== baseline.title ||
      values.description !== baseline.description ||
      values.desktopImage?.url !== baseline.desktopImage?.url ||
      values.mobileImage?.url !== baseline.mobileImage?.url ||
      values.ctaText !== baseline.ctaText ||
      values.linkType !== baseline.linkType ||
      values.targetUrl !== baseline.targetUrl ||
      values.displayOrder !== baseline.displayOrder ||
      values.startAt !== baseline.startAt ||
      values.endAt !== baseline.endAt ||
      values.adminState !== baseline.adminState
    );
  }, [values, baseline]);

  const validate = (draftValues: BannerFormValues): ValidationErrors => {
    const nextErrors: ValidationErrors = {};

    if (!draftValues.title.trim()) {
      nextErrors.title = 'وارد کردن عنوان بنر الزامی است.';
    }

    if (!draftValues.desktopImage) {
      nextErrors.desktopImage =
        'انتخاب تصویر دسکتاپ برای ثبت بنر آزمایشی الزامی است.';
    }

    const orderNum = Number(draftValues.displayOrder);
    if (
      !draftValues.displayOrder.trim() ||
      !Number.isInteger(orderNum) ||
      orderNum < 1
    ) {
      nextErrors.displayOrder =
        'ترتیب نمایش باید یک عدد صحیح معتبر و بزرگ‌تر یا مساوی ۱ باشد.';
    }

    const trimmedUrl = draftValues.targetUrl.trim();
    if (draftValues.ctaText.trim() && !trimmedUrl) {
      nextErrors.targetUrl =
        'در صورت وارد کردن متن دکمه CTA، ثبت آدرس مقصد الزامی است.';
    } else if (trimmedUrl) {
      const urlError = validateBannerTargetUrl(draftValues.linkType, trimmedUrl);
      if (urlError) {
        nextErrors.targetUrl = urlError;
      }
    }

    if (draftValues.startAt && draftValues.endAt) {
      const startMs = new Date(draftValues.startAt).getTime();
      const endMs = new Date(draftValues.endAt).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs < startMs) {
        nextErrors.schedule =
          'تاریخ و ساعت پایان نمایش نمی‌تواند پیش از تاریخ و ساعت شروع باشد.';
      }
    }

    return nextErrors;
  };

  const commitSave = (overrideAdminState?: BannerAdminState) => {
    const effectiveValues: BannerFormValues = overrideAdminState
      ? { ...values, adminState: overrideAdminState }
      : values;

    const validationErrors = validate(effectiveValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSubmit({
      title: effectiveValues.title.trim(),
      description: effectiveValues.description.trim(),
      desktopImage: effectiveValues.desktopImage,
      mobileImage: effectiveValues.mobileImage,
      ctaText: effectiveValues.ctaText.trim(),
      linkType: effectiveValues.linkType,
      targetUrl: effectiveValues.targetUrl.trim(),
      displayOrder: Number(effectiveValues.displayOrder),
      startAt: effectiveValues.startAt,
      endAt: effectiveValues.endAt,
      adminState: effectiveValues.adminState,
    });
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    commitSave();
  };

  const handleRequestExit = () => {
    if (isDirty) {
      setShowUnsavedDialog(true);
    } else {
      onCancel();
    }
  };

  const updateField = <K extends keyof BannerFormValues>(
    field: K,
    nextValue: BannerFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (field === 'title' && errors.title) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
    if (field === 'desktopImage' && errors.desktopImage) {
      setErrors((prev) => ({ ...prev, desktopImage: undefined }));
    }
    if ((field === 'targetUrl' || field === 'linkType' || field === 'ctaText') && errors.targetUrl) {
      setErrors((prev) => ({ ...prev, targetUrl: undefined }));
    }
    if (field === 'displayOrder' && errors.displayOrder) {
      setErrors((prev) => ({ ...prev, displayOrder: undefined }));
    }
    if ((field === 'startAt' || field === 'endAt') && errors.schedule) {
      setErrors((prev) => ({ ...prev, schedule: undefined }));
    }
  };

  const errorEntries = Object.values(errors).filter(Boolean) as string[];

  return (
    <div className="space-y-5">
      {/* Form Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-right">
          <button
            type="button"
            onClick={handleRequestExit}
            className="mb-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-secondary transition-colors hover:text-zohor-primary"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>بازگشت به فهرست بنرها</span>
          </button>
          <h2 className="text-[19px] font-bold text-zohor-text">
            {mode === 'create' ? 'افزودن بنر جدید صفحه اصلی' : 'ویرایش بنر صفحه اصلی'}
          </h2>
          <p className="mt-0.5 text-[13px] text-zohor-secondary">
            تغییرات به‌صورت آزمایشی در حافظه موقت رابط کاربری ثبت می‌شوند و تا زمان بارگذاری مجدد صفحه در فهرست باقی می‌مانند.
          </p>
        </div>
      </div>

      {errorEntries.length > 0 && (
        <div
          role="alert"
          data-testid="banner-form-error-summary"
          className="rounded-xl border border-[#E8CFC9] bg-[#FAF0ED] px-4 py-3 text-right text-[12.5px] text-[#8C4539]"
        >
          <p className="font-semibold">لطفاً پیش از ذخیره، موارد زیر را اصلاح کنید:</p>
          <ul className="mt-1.5 list-disc space-y-1 pr-5">
            {errorEntries.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
        {/* Form Inputs Column */}
        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="space-y-5 xl:col-span-7"
        >
          {/* Section 1: Basic Info */}
          <section className="zohor-card p-5 space-y-4">
            <h3 className="border-b border-zohor-border pb-2.5 text-[14.5px] font-semibold text-zohor-text">
              اطلاعات پایه بنر
            </h3>

            <div className="text-right">
              <label
                htmlFor="zohor-banner-title"
                className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
              >
                عنوان بنر <span className="text-[#8C4539]">*</span>
              </label>
              <input
                id="zohor-banner-title"
                type="text"
                value={values.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="مثال: ویژه‌نامه مطالعات کتاب‌شناسی مهدویت"
                className={inputClass}
              />
              {errors.title && (
                <p
                  role="alert"
                  data-testid="banner-error-title"
                  className="mt-1 text-[12px] text-[#8C4539]"
                >
                  {errors.title}
                </p>
              )}
            </div>

            <div className="text-right">
              <label
                htmlFor="zohor-banner-description"
                className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
              >
                توضیح کوتاه{' '}
                <span className="text-[11.5px] font-normal text-zohor-secondary">
                  (اختیاری)
                </span>
              </label>
              <textarea
                id="zohor-banner-description"
                rows={3}
                value={values.description}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="چکیده یک تا دو خطی برای معرفی موضوع یا هدف بنر در صفحه اصلی..."
                className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-relaxed text-zohor-text placeholder:text-zohor-secondary/75 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="text-right">
                <label
                  htmlFor="zohor-banner-cta"
                  className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
                >
                  متن دکمه اقدام (CTA){' '}
                  <span className="text-[11.5px] font-normal text-zohor-secondary">
                    (اختیاری)
                  </span>
                </label>
                <input
                  id="zohor-banner-cta"
                  type="text"
                  value={values.ctaText}
                  onChange={(event) => updateField('ctaText', event.target.value)}
                  placeholder="مثال: مطالعه ویژه‌نامه"
                  className={inputClass}
                />
              </div>

              <div className="text-right">
                <label
                  htmlFor="zohor-banner-order"
                  className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
                >
                  ترتیب نمایش <span className="text-[#8C4539]">*</span>
                </label>
                <input
                  id="zohor-banner-order"
                  type="number"
                  min={1}
                  step={1}
                  dir="ltr"
                  value={values.displayOrder}
                  onChange={(event) =>
                    updateField('displayOrder', event.target.value)
                  }
                  className={`${inputClass} zohor-numerals text-left`}
                />
                {errors.displayOrder && (
                  <p
                    role="alert"
                    data-testid="banner-error-order"
                    className="mt-1 text-[12px] text-[#8C4539]"
                  >
                    {errors.displayOrder}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Destination Link */}
          <section className="zohor-card p-5 space-y-4">
            <h3 className="border-b border-zohor-border pb-2.5 text-[14.5px] font-semibold text-zohor-text">
              پیوند و مسیر مقصد
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4 text-right">
                <label
                  htmlFor="zohor-banner-link-type"
                  className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
                >
                  نوع لینک <span className="text-[#8C4539]">*</span>
                </label>
                <select
                  id="zohor-banner-link-type"
                  value={values.linkType}
                  onChange={(event) =>
                    updateField(
                      'linkType',
                      event.target.value as BannerLinkType,
                    )
                  }
                  className={inputClass}
                >
                  {BANNER_LINK_TYPES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-8 text-right">
                <label
                  htmlFor="zohor-banner-target-url"
                  className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
                >
                  آدرس مقصد{' '}
                  {values.ctaText.trim() ? (
                    <span className="text-[#8C4539]">*</span>
                  ) : (
                    <span className="text-[11.5px] font-normal text-zohor-secondary">
                      (اختیاری)
                    </span>
                  )}
                </label>
                <input
                  id="zohor-banner-target-url"
                  type="text"
                  dir="ltr"
                  value={values.targetUrl}
                  onChange={(event) =>
                    updateField('targetUrl', event.target.value)
                  }
                  placeholder={
                    values.linkType === 'external'
                      ? 'https://example.org/research-notice'
                      : '/collections/bibliography'
                  }
                  className={`${inputClass} text-left font-mono text-[12.5px]`}
                />
                <p className="mt-1 text-[11.5px] text-zohor-secondary">
                  {values.linkType === 'external'
                    ? 'آدرس خارجی باید با http:// یا https:// شروع شود.'
                    : 'مسیر داخلی باید با «/» شروع شود و بدون فاصله باشد (مثال: /topics/mahdaviat).'}
                </p>
                {errors.targetUrl && (
                  <p
                    role="alert"
                    data-testid="banner-error-url"
                    className="mt-1 text-[12px] font-medium text-[#8C4539]"
                  >
                    {errors.targetUrl}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Images (Client-Side Only) */}
          <section className="zohor-card p-5 space-y-4">
            <h3 className="border-b border-zohor-border pb-2.5 text-[14.5px] font-semibold text-zohor-text">
              تصاویر بنر (انتخاب محلی در مرورگر)
            </h3>

            <BannerImageFields
              desktopImage={values.desktopImage}
              mobileImage={values.mobileImage}
              desktopError={errors.desktopImage}
              onChangeDesktop={(asset) => updateField('desktopImage', asset)}
              onChangeMobile={(asset) => updateField('mobileImage', asset)}
            />
          </section>

          {/* Section 4: Schedule & Stored Admin State */}
          <section className="zohor-card p-5 space-y-4">
            <h3 className="border-b border-zohor-border pb-2.5 text-[14.5px] font-semibold text-zohor-text">
              زمان‌بندی نمایش و وضعیت مدیریتی
            </h3>

            <BannerScheduleFields
              startAt={values.startAt}
              endAt={values.endAt}
              adminState={values.adminState}
              scheduleError={errors.schedule}
              onChangeStartAt={(val) => updateField('startAt', val)}
              onChangeEndAt={(val) => updateField('endAt', val)}
              onChangeAdminState={(val) => updateField('adminState', val)}
            />
          </section>

          {/* Form Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zohor-border bg-zohor-surface px-5 py-4">
            <button
              type="button"
              onClick={handleRequestExit}
              className="rounded-lg border border-zohor-border bg-zohor-surface px-4 py-2 text-[13px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
            >
              انصراف
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {mode === 'create' && (
                <button
                  type="button"
                  onClick={() => commitSave('draft')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border-strong bg-zohor-cream-subtle px-4 py-2 text-[13px] font-medium text-zohor-primary transition-colors hover:bg-zohor-cream"
                >
                  <FileEdit className="h-4 w-4" strokeWidth={1.75} />
                  <span>ذخیره پیش‌نویس</span>
                </button>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-zohor-primary-hover"
              >
                {mode === 'create' ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.9} />
                    <span>ثبت بنر در فهرست</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" strokeWidth={1.8} />
                    <span>ذخیره تغییرات</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Sticky Live Preview Column */}
        <div className="xl:col-span-5 xl:sticky xl:top-20">
          <BannerPreview
            title={values.title}
            description={values.description}
            desktopImage={values.desktopImage}
            mobileImage={values.mobileImage}
            ctaText={values.ctaText}
            linkType={values.linkType}
            targetUrl={values.targetUrl}
            compactHeader
          />
        </div>
      </div>

      {/* Unsaved Changes Confirmation Modal */}
      <BannerConfirmDialog
        open={showUnsavedDialog}
        title="خروج بدون ذخیره تغییرات؟"
        description="تغییراتی که در فرم بنر وارد کرده‌اید هنوز ذخیره نشده‌اند. در صورت خروج، این تغییرات از بین خواهند رفت."
        confirmLabel="خروج بدون ذخیره"
        cancelLabel="ادامه ویرایش"
        tone="warning"
        onConfirm={() => {
          setShowUnsavedDialog(false);
          onCancel();
        }}
        onCancel={() => setShowUnsavedDialog(false)}
      />
    </div>
  );
}
