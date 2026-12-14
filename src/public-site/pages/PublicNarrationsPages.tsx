import { useState } from 'react';
import { ArrowRight, BookMarked, ExternalLink } from 'lucide-react';
import { isContentPubliclyVisible } from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';
import { QuranExternalSection } from '../components/QuranExternalSection';

interface NarrationsPagesProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicNarrationsPage({ onNavigateHash }: NarrationsPagesProps) {
  const { contents } = useZohorDemoStore();
  const [filter, setFilter] = useState<'all' | 'quran_ref' | 'hadith'>('all');

  const items = contents.filter(
    (c) =>
      isContentPubliclyVisible(c) &&
      (c.type === 'quran_ref' || c.type === 'hadith') &&
      (filter === 'all' || c.type === filter),
  );

  return (
    <div className="space-y-7" data-testid="public-narrations-page">
      <header className="space-y-2 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <BookMarked className="h-4 w-4" />
          <span>مستندسازی آیات و روایات</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          آیات و روایات مهدویت
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          ارجاعات قرآنی و متون روایی با ذکر دقیق منبع اصلی، کتاب‌شناسی، راویان،
          سند و دیدگاه‌های ارزیابی علمی.
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          {[
            { id: 'all', label: 'همه موارد' },
            { id: 'quran_ref', label: 'ارجاعات قرآنی' },
            { id: 'hadith', label: 'روایات و احادیث' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setFilter(tab.id as 'all' | 'quran_ref' | 'hadith')
              }
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-zohor-primary text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <QuranExternalSection compact />

      {items.length === 0 ? (
        <div
          data-testid="public-narrations-empty"
          className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-2"
        >
          <p className="text-[14px] font-medium text-zohor-text">
            در حال حاضر آیه یا روایت منتشرشده‌ای در این دسته وجود ندارد.
          </p>
          <p className="text-[12.5px] text-zohor-secondary">
            تنها رکوردهایی با وضعیت «منتشرشده» پس از تأیید تحریریه در نمای عمومی نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              onClick={() => onNavigateHash(`#site/narrations/${item.id}`)}
              className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 space-y-3"
            >
              <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
                <span className="font-medium text-zohor-primary">
                  {item.type === 'quran_ref' ? 'ارجاع قرآنی' : 'روایت مستند'}
                </span>
                <span>{item.topic}</span>
              </div>
              <h2 className="text-[16px] font-semibold leading-snug text-zohor-text">
                {item.title}
              </h2>
              <p className="text-[13px] leading-7 text-zohor-secondary">
                {item.summary}
              </p>
              <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
                <span>
                  {item.type === 'hadith'
                    ? `${item.payload.bookName} — ${item.payload.authorName}`
                    : item.type === 'quran_ref'
                      ? `سوره ${item.payload.surahName} (${item.payload.ayahRange})`
                      : ''}
                </span>
                <span className="font-medium text-zohor-primary">
                  جزئیات سند و منبع ←
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function PublicNarrationDetailPage({
  itemId,
  onNavigateHash,
}: NarrationsPagesProps & { itemId: string }) {
  const { contents } = useZohorDemoStore();
  const item = contents.find(
    (c) =>
      c.id === itemId &&
      isContentPubliclyVisible(c) &&
      (c.type === 'quran_ref' || c.type === 'hadith'),
  );

  if (!item) {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          مدخل قرآنی یا روایی موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/narrations')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به آیات و روایات
        </button>
      </div>
    );
  }

  const related = contents.filter(
    (c) =>
      c.id !== item.id &&
      isContentPubliclyVisible(c) &&
      (c.type === 'quran_ref' || c.type === 'hadith') &&
      c.topic === item.topic,
  );

  return (
    <article
      className="space-y-7"
      data-testid="public-narration-detail-page"
    >
      <button
        type="button"
        onClick={() => onNavigateHash('#site/narrations')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به فهرست آیات و روایات
      </button>

      <header className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
          <span className="font-semibold text-zohor-primary">
            {item.type === 'quran_ref' ? 'ارجاع قرآنی' : 'روایت و حدیث مستند'}
          </span>
          <span>·</span>
          <span>موضوع: {item.topic}</span>
          <span>·</span>
          <span className="zohor-numerals">
            آخرین بازبینی: {item.updatedAtLabel}
          </span>
        </div>

        <h1 className="text-[23px] font-semibold leading-snug text-zohor-text">
          {item.title}
        </h1>
        <p className="text-[14px] leading-8 text-zohor-secondary">
          {item.summary}
        </p>

        {item.type === 'hadith' && (
          <div className="space-y-5 pt-2">
            <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/60 p-5 space-y-3">
              <div className="text-[11.5px] font-medium text-zohor-primary">
                متن عربی روایت (نمونه نمایشی)
              </div>
              <p
                lang="ar"
                className="text-[16px] leading-9 font-medium text-zohor-text"
              >
                {item.payload.arabicText}
              </p>
            </div>

            <div className="rounded-xl border border-zohor-border bg-zohor-bg p-5 space-y-2">
              <div className="text-[11.5px] font-medium text-zohor-primary">
                ترجمه فارسی
              </div>
              <p className="text-[14px] leading-8 text-zohor-text">
                {item.payload.persianTranslation}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-zohor-border bg-zohor-surface p-4 space-y-2 text-[13px]">
                <h2 className="font-semibold text-zohor-text">
                  شناسنامه منبع و کتاب‌شناسی
                </h2>
                <div>منبع اصلی: {item.payload.primarySource}</div>
                <div>کتاب: {item.payload.bookName}</div>
                <div>مؤلف: {item.payload.authorName}</div>
                <div className="zohor-numerals">
                  جلد: {item.payload.volume || '—'} · صفحه:{' '}
                  {item.payload.page || '—'}
                </div>
                <div>باب / شماره حدیث: {item.payload.chapterOrHadithNumber}</div>
                <div>شیوه شماره‌گذاری: {item.payload.numberingMethod}</div>
              </div>

              <div className="rounded-xl border border-zohor-border bg-zohor-surface p-4 space-y-2 text-[13px]">
                <h2 className="font-semibold text-zohor-text">
                  سند، راویان و ارزیابی علمی
                </h2>
                <div>راویان: {item.payload.narrators}</div>
                <div>اطلاعات سند: {item.payload.chainInfo}</div>
                <div>ارزیابی علمی: {item.payload.scholarlyEvaluation}</div>
                <div>مبنا و اختلاف دیدگاه‌ها: {item.payload.evaluationBasis}</div>
                {item.payload.additionalNotes && (
                  <div className="text-zohor-secondary">
                    یادداشت تکمیلی: {item.payload.additionalNotes}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {item.type === 'quran_ref' && (
          <div className="space-y-4 pt-2">
            <div className="rounded-xl border border-zohor-border bg-zohor-bg p-5 space-y-2 text-[13.5px]">
              <div>
                <strong className="font-semibold">سوره:</strong>{' '}
                {item.payload.surahName}
              </div>
              <div className="zohor-numerals">
                <strong className="font-semibold">بازه آیات:</strong>{' '}
                {item.payload.ayahRange}
              </div>
              {item.payload.internalNote && (
                <p className="text-zohor-secondary leading-7">
                  {item.payload.internalNote}
                </p>
              )}
              {item.payload.externalSourceUrl ? (
                <a
                  href={item.payload.externalSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-primary hover:underline"
                >
                  <span>مشاهده در مرجع بیرونی</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="text-[12px] text-zohor-secondary">
                  لینک مرجع بیرونی در انتظار تنظیم است.
                </p>
              )}
            </div>
            <QuranExternalSection compact />
          </div>
        )}
      </header>

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[16px] font-semibold text-zohor-text">
            موارد مرتبط در همین موضوع
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigateHash(`#site/narrations/${r.id}`)}
                className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-right hover:border-zohor-primary/50"
              >
                <div className="text-[14.5px] font-semibold text-zohor-text">
                  {r.title}
                </div>
                <p className="mt-1 text-[12.5px] text-zohor-secondary line-clamp-2">
                  {r.summary}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
