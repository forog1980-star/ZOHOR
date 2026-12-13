import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ImagePlus,
  Monitor,
  RefreshCw,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  formatFileSizeFa,
  validateBannerImageFile,
} from '../metadata';
import type { BannerImageAsset } from '../types';

interface BannerImageFieldsProps {
  desktopImage: BannerImageAsset | null;
  mobileImage: BannerImageAsset | null;
  desktopError?: string;
  onChangeDesktop: (asset: BannerImageAsset | null) => void;
  onChangeMobile: (asset: BannerImageAsset | null) => void;
}

interface ImageSlotProps {
  slotId: 'desktop' | 'mobile';
  label: string;
  required?: boolean;
  hint: string;
  aspectClass: string;
  asset: BannerImageAsset | null;
  externalError?: string;
  onSelect: (asset: BannerImageAsset) => void;
  onRemove: () => void;
}

function ImageUploadSlot({
  slotId,
  label,
  required = false,
  hint,
  aspectClass,
  asset,
  externalError,
  onSelect,
  onRemove,
}: ImageSlotProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const errorMessage = localError ?? externalError ?? null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input value so re-selecting the same file after removal still triggers onChange
    event.target.value = '';
    if (!file) return;

    const validationError = validateBannerImageFile(file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLocalError(null);
        onSelect({
          url: reader.result,
          fileName: file.name,
          fileSizeBytes: file.size,
          mimeType: file.type,
          isSample: false,
          isObjectUrl: false,
        });
      }
    };
    reader.onerror = () => {
      setLocalError('خواندن فایل تصویر در مرورگر با خطا مواجه شد.');
    };
    reader.readAsDataURL(file);
  };

  const triggerPicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/35 p-3.5 text-right">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`zohor-banner-image-${slotId}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zohor-text"
        >
          {slotId === 'desktop' ? (
            <Monitor className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          ) : (
            <Smartphone className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          )}
          <span>{label}</span>
          {required ? (
            <span className="text-[#8C4539]" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="text-[11.5px] font-normal text-zohor-secondary">
              (اختیاری)
            </span>
          )}
        </label>

        <span className="text-[11px] text-zohor-secondary">
          JPG / PNG / WebP · حداکثر ۲ مگابایت
        </span>
      </div>

      <p className="mt-1 text-[11.5px] text-zohor-secondary">{hint}</p>

      <input
        ref={inputRef}
        id={`zohor-banner-image-${slotId}`}
        data-testid={`banner-file-input-${slotId}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
      />

      {asset ? (
        <div className="mt-3 space-y-2.5">
          <div
            className={`relative overflow-hidden rounded-lg border border-zohor-border bg-[#2C241E] ${aspectClass}`}
          >
            <img
              src={asset.url}
              alt={label}
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zohor-border/80 bg-zohor-surface px-3 py-2">
            <div className="min-w-0 flex-1 text-right">
              <div
                dir="ltr"
                className="truncate text-right font-mono text-[11.5px] text-zohor-text"
                title={asset.fileName}
              >
                {asset.fileName}
              </div>
              <div className="zohor-numerals text-[11px] text-zohor-secondary">
                {asset.isSample
                  ? 'تصویر نمونه آزمایشی (بارگذاری درون‌مرورگری)'
                  : `فایل محلی مرورگر${
                      asset.fileSizeBytes
                        ? ` · ${formatFileSizeFa(asset.fileSizeBytes)}`
                        : ''
                    }`}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerPicker}
                className="inline-flex items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[11.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>جایگزینی</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  onRemove();
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[#E8CFC9] bg-[#FAF0ED] px-2.5 py-1.5 text-[11.5px] font-medium text-[#8C4539] transition-colors hover:bg-[#F4E1DC]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>حذف</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-zohor-border-strong bg-zohor-surface px-4 py-6 text-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zohor-cream-subtle text-zohor-primary">
            <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-[12.5px] font-medium text-zohor-text">
            انتخاب فایل تصویر از دستگاه شما
          </p>
          <p className="mt-0.5 text-[11.5px] text-zohor-secondary">
            تصویر صرفاً در حافظه موقت مرورگر نمایش داده می‌شود و به سرور ارسال نمی‌گردد.
          </p>
          <button
            type="button"
            onClick={triggerPicker}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-zohor-border-strong bg-zohor-cream-subtle px-3.5 py-1.5 text-[12px] font-medium text-zohor-primary transition-colors hover:bg-zohor-cream"
          >
            <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>انتخاب تصویر</span>
          </button>
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          data-testid={`banner-image-error-${slotId}`}
          className="mt-2 text-[12px] font-medium text-[#8C4539]"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export function BannerImageFields({
  desktopImage,
  mobileImage,
  desktopError,
  onChangeDesktop,
  onChangeMobile,
}: BannerImageFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ImageUploadSlot
          slotId="desktop"
          label="تصویر دسکتاپ"
          required
          hint="نسبت پیشنهادی عریض (مانند ۱۶ به ۶) برای نمایش بدون کشیدگی در صفحه اصلی دسکتاپ."
          aspectClass="aspect-[16/7]"
          asset={desktopImage}
          externalError={desktopError}
          onSelect={onChangeDesktop}
          onRemove={() => onChangeDesktop(null)}
        />

        <ImageUploadSlot
          slotId="mobile"
          label="تصویر موبایل"
          hint="نسبت پیشنهادی مربعی یا عمودی ملایم. در صورت خالی بودن، تصویر دسکتاپ جایگزین می‌شود."
          aspectClass="aspect-[16/7]"
          asset={mobileImage}
          onSelect={onChangeMobile}
          onRemove={() => onChangeMobile(null)}
        />
      </div>

      {!mobileImage && desktopImage && (
        <div className="flex items-start gap-2 rounded-lg border border-[#E5D5BF] bg-[#FAF5EC] px-3 py-2.5 text-[12px] text-[#6B5340]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>
            تصویر اختصاصی موبایل انتخاب نشده است. برای خوانایی بهتر در نمایشگرهای کوچک می‌توانید تصویر مجزای موبایل بارگذاری کنید؛ در غیر این صورت از تصویر دسکتاپ در پیش‌نمایش موبایل استفاده می‌شود.
          </span>
        </div>
      )}
    </div>
  );
}
