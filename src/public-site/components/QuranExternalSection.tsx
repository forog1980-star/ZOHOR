import { BookOpen, ExternalLink, Info } from 'lucide-react';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface QuranExternalSectionProps {
  compact?: boolean;
}

export function QuranExternalSection({
  compact = false,
}: QuranExternalSectionProps) {
  const { siteSettings } = useZohorDemoStore();
  const quranUrl = siteSettings.identity.quranExternalUrl.trim();
  const isConfigured = quranUrl.length > 0;

  return (
    <section
      data-testid="public-quran-section"
      className={`rounded-2xl border border-zohor-border bg-zohor-surface ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
            <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            <span>بخش مستقل قرآن کریم (ارجاع به مرجع معتبر بیرونی)</span>
          </div>
          <h2 className="text-[19px] font-semibold text-zohor-text">
            {siteSettings.identity.quranSectionTitle}
          </h2>
          <p className="text-[13.5px] leading-7 text-zohor-secondary">
            بر اساس اصول امانت‌داری علمی ZOHOR، متن کامل قرآن کریم در این سامانه
            ذخیره یا بازنشر نمی‌شود و تنها ارجاعات موضوعی آیات همراه با پیوند به
            مرجع رسمی و معتبر بیرونی ارائه می‌گردد.
          </p>
        </div>

        <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
          {isConfigured ? (
            <a
              href={quranUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="public-quran-external-link"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <span>مطالعه در مرجع معتبر بیرونی</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <div
              data-testid="public-quran-pending-state"
              className="inline-flex flex-col items-start md:items-end gap-1.5"
            >
              <span className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 text-[13px] font-medium text-zohor-secondary">
                <Info className="h-4 w-4 text-zohor-primary" />
                <span>لینک در انتظار تنظیم</span>
              </span>
              <span className="text-[11.5px] text-zohor-secondary">
                نشانی رسمی مرجع قرآن کریم هنوز در تنظیمات سایت ثبت نشده است.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
