import { ArrowRight, BookOpen, PencilLine } from 'lucide-react';
import {
  CONTENT_DEPTH_MAP,
  CONTENT_STATUSES,
  CONTENT_TYPE_MAP,
} from '../metadata';
import type { ContentItem, ContentStatus } from '../types';
import { ContentStatusBadge } from './ContentStatusBadge';

interface ContentDetailViewProps {
  item: ContentItem;
  onBack: () => void;
  onEdit: (item: ContentItem) => void;
  onExperimentalStatusChange: (itemId: string, status: ContentStatus) => void;
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:gap-4">
      <dt className="text-[12.5px] font-medium text-zohor-secondary sm:col-span-3">
        {label}
      </dt>
      <dd className="text-[13.5px] leading-7 text-zohor-text sm:col-span-9 whitespace-pre-line">
        {value && value.trim().length > 0 ? (
          value
        ) : (
          <span className="text-zohor-secondary/70">ثبت نشده</span>
        )}
      </dd>
    </div>
  );
}

export function ContentDetailView({
  item,
  onBack,
  onEdit,
  onExperimentalStatusChange,
}: ContentDetailViewProps) {
  const typeMeta = CONTENT_TYPE_MAP[item.type];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
            <span className="font-medium text-zohor-primary">{typeMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>{item.topic}</span>
            <span aria-hidden="true">·</span>
            <span>سطح {CONTENT_DEPTH_MAP[item.depthLevel]}</span>
            {item.isSampleData && (
              <>
                <span aria-hidden="true">·</span>
                <span>داده آزمایشی</span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 text-[20px] sm:text-[22px] font-semibold tracking-tight text-zohor-text">
            {item.title}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-zohor-secondary">
            <ContentStatusBadge status={item.status} />
            <span className="zohor-numerals">ثبت: {item.createdAtLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="zohor-numerals">آخرین ویرایش: {item.updatedAtLabel}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <PencilLine className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>ویرایش</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <ArrowRight className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <span>بازگشت به فهرست</span>
          </button>
        </div>
      </div>

      {/* Experimental Status Selector (non-binding UI evaluation only) */}
      <section className="zohor-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-zohor-text">
            تغییر آزمایشی وضعیت در رابط کاربری
          </div>
          <p className="mt-0.5 text-[12px] text-zohor-secondary">
            تغییر وضعیت در این مرحله صرفاً آزمایشی و درون حافظه موقت است و به معنای تأیید علمی یا انتشار واقعی نیست.
          </p>
        </div>
        <div className="w-full sm:w-56 shrink-0">
          <label htmlFor="zohor-detail-status-select" className="sr-only">
            انتخاب وضعیت آزمایشی
          </label>
          <select
            id="zohor-detail-status-select"
            value={item.status}
            onChange={(event) =>
              onExperimentalStatusChange(item.id, event.target.value as ContentStatus)
            }
            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          >
            {CONTENT_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Content Specific Details */}
      <section className="zohor-card px-5 py-2 sm:px-6">
        <dl className="divide-y divide-zohor-border">
          <DetailRow label="توضیح کوتاه / خلاصه" value={item.summary} />

          {item.type === 'quran_ref' && (
            <>
              <DetailRow label="نام سوره" value={item.payload.surahName} />
              <DetailRow label="شماره آیه یا بازه آیات" value={item.payload.ayahRange} />
              <DetailRow label="موضوع مرتبط" value={item.topic} />
              <DetailRow label="لینک منبع بیرونی" value={item.payload.externalSourceUrl} />
              <DetailRow label="یادداشت داخلی" value={item.payload.internalNote} />
              <div className="py-3 text-[12px] text-zohor-secondary">
                محدودیت نسخه اولیه ZOHOR: متن کامل آیه قرآنی در سامانه ذخیره یا بازنشر نمی‌شود.
              </div>
            </>
          )}

          {item.type === 'hadith' && (
            <>
              <DetailRow label="متن عربی" value={item.payload.arabicText} />
              <DetailRow label="ترجمه فارسی" value={item.payload.persianTranslation} />
              <DetailRow label="منبع اصلی" value={item.payload.primarySource} />
              <DetailRow label="نام کتاب" value={item.payload.bookName} />
              <DetailRow label="نام مؤلف" value={item.payload.authorName} />
              <DetailRow label="جلد" value={item.payload.volume} />
              <DetailRow label="صفحه" value={item.payload.page} />
              <DetailRow label="باب یا شماره حدیث" value={item.payload.chapterOrHadithNumber} />
              <DetailRow label="روش شماره‌گذاری" value={item.payload.numberingMethod} />
              <DetailRow label="راوی یا راویان" value={item.payload.narrators} />
              <DetailRow label="اطلاعات سند" value={item.payload.chainInfo} />
              <DetailRow label="ارزیابی علمی (آزمایشی)" value={item.payload.scholarlyEvaluation} />
              <DetailRow label="مبنای ارزیابی (آزمایشی)" value={item.payload.evaluationBasis} />
              <DetailRow label="موضوعات مرتبط" value={item.payload.relatedTopics} />
              <DetailRow label="توضیحات تکمیلی" value={item.payload.additionalNotes} />
            </>
          )}

          {item.type === 'article' && (
            <>
              <DetailRow label="نویسنده" value={item.payload.author} />
              <DetailRow label="سطح محتوا" value={CONTENT_DEPTH_MAP[item.depthLevel]} />
              <DetailRow label="زبان" value={item.payload.language} />
              <DetailRow label="تاریخ نگارش" value={item.payload.writtenDate} />
              <DetailRow label="موضوعات مرتبط" value={item.payload.relatedTopics} />
              <DetailRow label="متن یا محتوای مقاله" value={item.payload.body} />
              <DetailRow label="منابع و ارجاعات" value={item.payload.references} />
              <DetailRow label="یادداشت داخلی" value={item.payload.internalNote} />
            </>
          )}

          {item.type === 'book' && (
            <>
              <DetailRow label="نویسنده" value={item.payload.author} />
              <DetailRow label="مترجم" value={item.payload.translator} />
              <DetailRow label="ناشر" value={item.payload.publisher} />
              <DetailRow label="سال انتشار" value={item.payload.publishYear} />
              <DetailRow label="زبان" value={item.payload.language} />
              <DetailRow label="شابک" value={item.payload.isbn} />
              <DetailRow label="موضوعات مرتبط" value={item.payload.relatedTopics} />
              <DetailRow label="لینک معرفی یا خرید" value={item.payload.externalLink} />
              <DetailRow label="وضعیت حقوق استفاده" value={item.payload.rightsStatus} />
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12 sm:gap-4">
                <dt className="text-[12.5px] font-medium text-zohor-secondary sm:col-span-3">
                  تصویر جلد (نمایشی)
                </dt>
                <dd className="sm:col-span-9">
                  <div className="flex max-w-sm items-center gap-3 rounded-lg border border-dashed border-zohor-border-strong bg-zohor-cream-subtle/60 p-3.5 text-[12px] text-zohor-secondary">
                    <BookOpen className="h-5 w-5 shrink-0 text-zohor-primary" strokeWidth={1.6} />
                    <span>
                      {item.payload.coverPreviewLabel || 'جایگاه نمایشی جلد کتاب (بدون بارگذاری فایل)'}
                    </span>
                  </div>
                </dd>
              </div>
            </>
          )}

          {item.type === 'lecture' && (
            <>
              <DetailRow label="نام سخنران" value={item.payload.speakerName} />
              <DetailRow label="تاریخ برگزاری یا انتشار" value={item.payload.eventOrPublishDate} />
              <DetailRow label="نوع رسانه" value={item.payload.mediaType} />
              <DetailRow label="مدت زمان" value={item.payload.duration} />
              <DetailRow label="زبان" value={item.payload.language} />
              <DetailRow label="لینک منبع اصلی" value={item.payload.primarySourceUrl} />
              <DetailRow label="وضعیت مجوز استفاده" value={item.payload.licenseStatus} />
              <DetailRow label="توضیحات تکمیلی" value={item.payload.additionalNotes} />
            </>
          )}
        </dl>
      </section>
    </div>
  );
}
