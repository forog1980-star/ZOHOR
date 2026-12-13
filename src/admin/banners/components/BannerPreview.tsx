import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  ExternalLink,
  ImageOff,
  Link2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { BANNER_LINK_TYPE_LABELS } from '../metadata';
import type { BannerImageAsset, BannerLinkType } from '../types';

export type BannerPreviewMode = 'desktop' | 'mobile';

interface BannerPreviewProps {
  title: string;
  description: string;
  desktopImage: BannerImageAsset | null;
  mobileImage: BannerImageAsset | null;
  ctaText: string;
  linkType: BannerLinkType;
  targetUrl: string;
  defaultMode?: BannerPreviewMode;
  compactHeader?: boolean;
}

export function BannerPreview({
  title,
  description,
  desktopImage,
  mobileImage,
  ctaText,
  linkType,
  targetUrl,
  defaultMode = 'desktop',
  compactHeader = false,
}: BannerPreviewProps) {
  const [mode, setMode] = useState<BannerPreviewMode>(defaultMode);

  const activeImage =
    mode === 'desktop' ? desktopImage : mobileImage ?? desktopImage;
  const usingDesktopFallbackOnMobile =
    mode === 'mobile' && !mobileImage && Boolean(desktopImage);

  const displayTitle = title.trim() || 'عنوان بنر صفحه اصلی در اینجا نمایش داده می‌شود';
  const displayDescription = description.trim();
  const displayCta = ctaText.trim();
  const displayUrl = targetUrl.trim();

  return (
    <section
      aria-label="پیش‌نمایش زنده بنر"
      className="zohor-card overflow-hidden"
    >
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border bg-zohor-cream-subtle/50 px-4 py-3">
        <div className="text-right">
          <h3
            className={`${
              compactHeader ? 'text-[13.5px]' : 'text-[14.5px]'
            } font-semibold text-zohor-text`}
          >
            پیش‌نمایش زنده بنر
          </h3>
          <p className="text-[11.5px] text-zohor-secondary">
            نمای تقریبی بنر در صفحه اصلی دانش‌نامه
          </p>
        </div>

        <div
          role="tablist"
          aria-label="حالت پیش‌نمایش"
          className="inline-flex items-center rounded-lg border border-zohor-border bg-zohor-surface p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'desktop'}
            onClick={() => setMode('desktop')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
              mode === 'desktop'
                ? 'bg-zohor-cream text-zohor-primary'
                : 'text-zohor-secondary hover:text-zohor-text'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>دسکتاپ</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mobile'}
            onClick={() => setMode('mobile')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
              mode === 'mobile'
                ? 'bg-zohor-cream text-zohor-primary'
                : 'text-zohor-secondary hover:text-zohor-text'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>موبایل</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="bg-[#F2EDE5] p-4 sm:p-5">
        {mode === 'desktop' ? (
          <div
            data-testid="banner-preview-desktop"
            className="relative mx-auto w-full overflow-hidden rounded-xl border border-zohor-border-strong/70 bg-[#2C241E] aspect-[16/7] min-h-[200px] sm:aspect-[16/6]"
          >
            {activeImage ? (
              <img
                src={activeImage.url}
                alt={displayTitle}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#3A312A] text-[#D8CFC5]">
                <ImageOff className="h-7 w-7 opacity-75" strokeWidth={1.5} />
                <span className="text-[12px]">تصویر دسکتاپ انتخاب نشده است</span>
              </div>
            )}

            {/* Measured dark contrast scrim for RTL text legibility */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#1E1814]/88 via-[#1E1814]/58 to-[#1E1814]/20"
              aria-hidden="true"
            />

            <div className="absolute inset-0 flex flex-col justify-center p-5 sm:p-7">
              <div className="max-w-[76%] space-y-2 text-right">
                <h4 className="text-[16px] font-bold leading-snug text-[#FAF8F4] sm:text-[20px]">
                  {displayTitle}
                </h4>
                {displayDescription && (
                  <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[#EBE4DA] sm:text-[13.5px]">
                    {displayDescription}
                  </p>
                )}
                {displayCta && (
                  <div className="pt-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EDE5D9] px-3.5 py-1.5 text-[12px] font-semibold text-[#3C3028] shadow-xs">
                      <span>{displayCta}</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" strokeWidth={1.9} />
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            data-testid="banner-preview-mobile"
            className="mx-auto w-full max-w-[320px] rounded-[22px] border-[3px] border-[#D6CBBF] bg-zohor-surface p-2 shadow-xs"
          >
            <div className="relative w-full overflow-hidden rounded-[15px] bg-[#2C241E] aspect-[4/4.3]">
              {activeImage ? (
                <img
                  src={activeImage.url}
                  alt={displayTitle}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#3A312A] text-[#D8CFC5]">
                  <ImageOff className="h-6 w-6 opacity-75" strokeWidth={1.5} />
                  <span className="text-[11.5px]">تصویر موبایل انتخاب نشده است</span>
                </div>
              )}

              {/* Bottom-up contrast scrim for mobile reading */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1814]/92 via-[#1E1814]/52 to-[#1E1814]/12"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 p-4 text-right">
                <h4 className="text-[15px] font-bold leading-snug text-[#FAF8F4]">
                  {displayTitle}
                </h4>
                {displayDescription && (
                  <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-[#EAE3D8]">
                    {displayDescription}
                  </p>
                )}
                {displayCta && (
                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EDE5D9] px-3 py-1.5 text-[11.5px] font-semibold text-[#3C3028]">
                      <span>{displayCta}</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" strokeWidth={1.9} />
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview Metadata & Image Guidance */}
      <div className="space-y-2 border-t border-zohor-border bg-zohor-surface px-4 py-3 text-[12px]">
        {usingDesktopFallbackOnMobile && (
          <div className="flex items-start gap-2 rounded-lg border border-[#E5D5BF] bg-[#FAF5EC] px-3 py-2 text-[#6B5340]">
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.8}
            />
            <span>
              تصویر اختصاصی موبایل انتخاب نشده است؛ پیش‌نمایش موبایل به‌صورت جایگزین از تصویر دسکتاپ استفاده می‌کند.
            </span>
          </div>
        )}

        {!activeImage && (
          <div className="flex items-start gap-2 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-2 text-[#8C4539]">
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.8}
            />
            <span>
              تصویر مناسبی برای این نما انتخاب نشده است. برای نمایش استاندارد بنر، حداقل تصویر دسکتاپ را انتخاب کنید.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-zohor-secondary">
          <div className="inline-flex items-center gap-1.5">
            {linkType === 'external' ? (
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
            ) : (
              <Link2 className="h-3.5 w-3.5" strokeWidth={1.7} />
            )}
            <span>نوع لینک: {BANNER_LINK_TYPE_LABELS[linkType]}</span>
          </div>

          <div
            dir="ltr"
            className="max-w-full truncate font-mono text-[11.5px] text-zohor-text"
            title={displayUrl || 'بدون آدرس مقصد'}
          >
            {displayUrl || '—'}
          </div>
        </div>
      </div>
    </section>
  );
}
