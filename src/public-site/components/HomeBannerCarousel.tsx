import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BannerItem } from '../../admin/banners/types';
import { isBannerPubliclyVisible } from '../../shared/publicVisibility';

interface HomeBannerCarouselProps {
  banners: BannerItem[];
  onNavigateHash: (hash: string) => void;
}

function compareBannersByDisplayOrder(a: BannerItem, b: BannerItem): number {
  if (a.displayOrder !== b.displayOrder) {
    return a.displayOrder - b.displayOrder;
  }
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

export function HomeBannerCarousel({
  banners,
  onNavigateHash,
}: HomeBannerCarouselProps) {
  const activeBanners = useMemo(
    () =>
      banners
        .filter(isBannerPubliclyVisible)
        .sort(compareBannersByDisplayOrder),
    [banners],
  );

  const [activeIndex, setActiveIndex] = useState(0);

  if (activeBanners.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % activeBanners.length;
  const current = activeBanners[safeIndex];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + activeBanners.length) % activeBanners.length,
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const handleCta = () => {
    const raw = current.targetUrl.trim();
    if (!raw) return;
    if (current.linkType === 'internal') {
      if (raw.startsWith('#site')) {
        onNavigateHash(raw);
      } else if (raw.includes('topic')) {
        onNavigateHash('#site/topics');
      } else if (raw.includes('content') || raw.includes('hadith')) {
        onNavigateHash('#site/narrations');
      } else if (raw.includes('learning')) {
        onNavigateHash('#site/learning');
      } else {
        onNavigateHash('#site/articles');
      }
    }
  };

  return (
    <section
      aria-label="بنرهای برگزیده صفحه اصلی"
      data-testid="public-home-carousel"
      className="relative overflow-hidden rounded-2xl border border-zohor-border bg-zohor-surface"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Visual artwork */}
        <div className="relative bg-zohor-cream-subtle lg:col-span-7">
          {current.desktopImage?.url && (
            <img
              src={current.desktopImage.url}
              alt={current.title}
              className="hidden h-[280px] w-full object-cover sm:block lg:h-[340px]"
            />
          )}
          {(current.mobileImage?.url || current.desktopImage?.url) && (
            <img
              src={current.mobileImage?.url ?? current.desktopImage?.url}
              alt={current.title}
              className="block h-[210px] w-full object-cover sm:hidden"
            />
          )}
        </div>

        {/* Editorial copy & CTA */}
        <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5 lg:p-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
              <span>ویژه صفحه اصلی ZOHOR</span>
              <span className="zohor-numerals">
                اسلاید {safeIndex + 1} از {activeBanners.length}
              </span>
            </div>
            <h2
              data-testid="public-carousel-title"
              className="text-[20px] font-semibold leading-snug text-zohor-text sm:text-[22px]"
            >
              {current.title}
            </h2>
            <p className="text-[13.5px] leading-7 text-zohor-secondary">
              {current.description}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border pt-4">
            {current.ctaText && (
              current.linkType === 'external' && current.targetUrl ? (
                <a
                  href={current.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
                >
                  <span>{current.ctaText}</span>
                  <ArrowLeft className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCta}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
                >
                  <span>{current.ctaText}</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )
            )}

            {activeBanners.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  data-testid="public-carousel-prev"
                  aria-label="بنر قبلی"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  data-testid="public-carousel-next"
                  aria-label="بنر بعدی"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Indicators */}
      {activeBanners.length > 1 && (
        <div className="flex items-center justify-center gap-2 border-t border-zohor-border/70 bg-zohor-bg px-4 py-2.5">
          {activeBanners.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`نمایش بنر ${idx + 1}`}
              data-testid={`public-carousel-dot-${idx}`}
              className={`h-2 rounded-full transition-all ${
                idx === safeIndex
                  ? 'w-7 bg-zohor-primary'
                  : 'w-2 bg-zohor-border hover:bg-zohor-secondary/60'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
