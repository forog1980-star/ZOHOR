import { useState } from 'react';
import { ArrowRight, ExternalLink, Library, Mic } from 'lucide-react';
import {
  RIGHTS_LICENSE_MAP,
  SOURCE_TYPE_MAP,
  SOURCE_TYPES,
  SOURCE_VERIFICATION_MAP,
} from '../../admin/sources/metadata';
import {
  isContentPubliclyVisible,
  isSourcePubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface PageNavProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicLecturesPage({ onNavigateHash }: PageNavProps) {
  const { contents } = useZohorDemoStore();
  const lectures = contents.filter(
    (c) => isContentPubliclyVisible(c) && c.type === 'lecture',
  );

  return (
    <div className="space-y-7" data-testid="public-lectures-page">
      <header className="space-y-2 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Mic className="h-4 w-4" />
          <span>سخنرانی‌ها، نشست‌ها و درس‌گفتارها</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          سخنرانی‌ها و آثار صوتی و تصویری
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          اولویت در ZOHOR ارجاع مستقیم به منبع اصلی انتشار آثار صوتی و تصویری
          است و میزبانی فایل تنها در صورت وجود مجوز روشن و مستند انجام می‌شود.
        </p>
      </header>

      {lectures.length === 0 ? (
        <div
          data-testid="public-lectures-empty"
          className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-2"
        >
          <p className="text-[14px] font-medium text-zohor-text">
            در حال حاضر سخنرانی یا اثر صوتی و تصویری منتشرشده‌ای وجود ندارد.
          </p>
          <p className="text-[12.5px] text-zohor-secondary">
            تنها آثاری با وضعیت «منتشرشده» پس از تأیید تحریریه در این بخش نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {lectures.map((lec) => (
            <article
              key={lec.id}
              onClick={() => onNavigateHash(`#site/lectures/${lec.id}`)}
              className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 space-y-3"
            >
              <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
                <span className="font-medium text-zohor-primary">
                  {lec.type === 'lecture' ? lec.payload.mediaType : 'سخنرانی'}
                </span>
                <span>{lec.topic}</span>
              </div>
              <h2 className="text-[16.5px] font-semibold text-zohor-text">
                {lec.title}
              </h2>
              <p className="text-[13px] leading-7 text-zohor-secondary">
                {lec.summary}
              </p>
              {lec.type === 'lecture' && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
                  <span>سخنران: {lec.payload.speakerName}</span>
                  <span className="zohor-numerals">مدت: {lec.payload.duration}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function PublicLectureDetailPage({
  lectureId,
  onNavigateHash,
}: PageNavProps & { lectureId: string }) {
  const { contents } = useZohorDemoStore();
  const lecture = contents.find(
    (c) =>
      c.id === lectureId &&
      isContentPubliclyVisible(c) &&
      c.type === 'lecture',
  );

  if (!lecture || lecture.type !== 'lecture') {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          سخنرانی موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/lectures')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به سخنرانی‌ها
        </button>
      </div>
    );
  }

  return (
    <article
      className="mx-auto max-w-3xl space-y-6"
      data-testid="public-lecture-detail-page"
    >
      <button
        type="button"
        onClick={() => onNavigateHash('#site/lectures')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به سخنرانی‌ها و آثار
      </button>

      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
          <span className="font-semibold text-zohor-primary">
            {lecture.payload.mediaType}
          </span>
          <span>·</span>
          <span>موضوع: {lecture.topic}</span>
          <span>·</span>
          <span>زبان: {lecture.payload.language}</span>
        </div>

        <h1 className="text-[23px] font-semibold text-zohor-text">
          {lecture.title}
        </h1>
        <p className="text-[14px] leading-8 text-zohor-secondary">
          {lecture.summary}
        </p>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-zohor-border bg-zohor-bg p-4 text-[13px] sm:grid-cols-2">
          <div>سخنران / ارائه‌دهنده: {lecture.payload.speakerName}</div>
          <div className="zohor-numerals">
            تاریخ رویداد یا انتشار: {lecture.payload.eventOrPublishDate}
          </div>
          <div className="zohor-numerals">مدت‌زمان: {lecture.payload.duration}</div>
          <div>وضعیت مجوز: {lecture.payload.licenseStatus}</div>
        </div>

        <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/60 p-4 space-y-2.5">
          <div className="text-[13px] font-semibold text-zohor-text">
            ارجاع به منبع اصلی انتشار (اولویت اول)
          </div>
          <p className="text-[12.5px] leading-6 text-zohor-secondary">
            این اثر بدون بازنشر غیرمجاز و صرفاً با معرفی شناسنامه و ارجاع به
            منبع اصلی نمایش داده شده است.
          </p>
          {lecture.payload.primarySourceUrl ? (
            <a
              href={lecture.payload.primarySourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <span>مشاهده در منبع اصلی</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-[12px] text-zohor-secondary">
              نشانی منبع اصلی در انتظار تکمیل است.
            </span>
          )}
        </div>

        {lecture.payload.additionalNotes && (
          <p className="text-[13px] leading-7 text-zohor-secondary">
            یادداشت: {lecture.payload.additionalNotes}
          </p>
        )}
      </div>
    </article>
  );
}

export function PublicLibraryPage({ onNavigateHash }: PageNavProps) {
  const { sources } = useZohorDemoStore();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const visibleSources = sources.filter((s) => {
    if (!isSourcePubliclyVisible(s)) return false;
    if (typeFilter !== 'all' && s.type !== typeFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.persianTitle.toLowerCase().includes(q) ||
      s.originalTitle.toLowerCase().includes(q) ||
      s.shortDescription.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-7" data-testid="public-library-page">
      <header className="space-y-3 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Library className="h-4 w-4" />
          <span>کتابخانه کتاب‌شناختی و منابع علمی</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          کتابخانه منابع علمی ZOHOR
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          فهرست منابع مکتوب، مقالات پژوهشی، پایان‌نامه‌ها، نسخه‌ها و پایگاه‌های
          علمی با شفافیت کامل درباره وضعیت بررسی و حقوق نشر.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در عنوان یا توضیح منبع..."
            className="h-10 w-full max-w-sm rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px]"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px]"
          >
            <option value="all">همه انواع منابع</option>
            {SOURCE_TYPES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {visibleSources.length === 0 ? (
        <div
          data-testid="public-library-empty"
          className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-2"
        >
          <p className="text-[14px] font-medium text-zohor-text">
            منبع علمی تأییدشده‌ای مطابق جست‌وجوی فعلی یافت نشد.
          </p>
          <p className="text-[12.5px] text-zohor-secondary">
            تنها منابع دارای وضعیت «تأییدشده برای استفاده» در کتابخانه عمومی نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleSources.map((src) => (
            <article
              key={src.id}
              onClick={() => onNavigateHash(`#site/library/${src.id}`)}
              className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
                  <span className="font-medium text-zohor-primary">
                    {SOURCE_TYPE_MAP[src.type].label}
                  </span>
                  <span>{src.language}</span>
                </div>
                <h2 className="text-[15.5px] font-semibold leading-snug text-zohor-text">
                  {src.persianTitle}
                </h2>
                <p className="text-[12.5px] leading-6 text-zohor-secondary line-clamp-3">
                  {src.shortDescription}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[11.5px] text-zohor-secondary">
                <span>{RIGHTS_LICENSE_MAP[src.rights.usagePermissionStatus].label}</span>
                <span className="font-medium text-zohor-primary">
                  مشخصات کامل ←
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function PublicSourceDetailPage({
  sourceId,
  onNavigateHash,
}: PageNavProps & { sourceId: string }) {
  const { sources, topics } = useZohorDemoStore();
  const source = sources.find(
    (s) => s.id === sourceId && isSourcePubliclyVisible(s),
  );

  if (!source) {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          منبع علمی موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/library')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به کتابخانه منابع
        </button>
      </div>
    );
  }

  const linkedTopics = topics.filter(
    (t) => isTopicPubliclyVisible(t) && source.topicIds.includes(t.id),
  );
  const externalUrl =
    source.articleDetails?.url ||
    source.webDetails?.url ||
    source.audioVideoDetails?.accessUrl ||
    source.thesisDetails?.url ||
    source.encyclopediaDetails?.url ||
    source.otherDetails?.url ||
    '';

  return (
    <article
      className="mx-auto max-w-4xl space-y-6"
      data-testid="public-source-detail-page"
    >
      <button
        type="button"
        onClick={() => onNavigateHash('#site/library')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به کتابخانه منابع
      </button>

      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
            <span className="font-semibold text-zohor-primary">
              {SOURCE_TYPE_MAP[source.type].label}
            </span>
            <span>·</span>
            <span>زبان: {source.language}</span>
            <span>·</span>
            <span>
              وضعیت بررسی:{' '}
              {SOURCE_VERIFICATION_MAP[source.verificationStatus].label}
            </span>
          </div>
          <h1 className="text-[23px] font-semibold text-zohor-text">
            {source.persianTitle}
          </h1>
          {source.originalTitle && source.originalTitle !== source.persianTitle && (
            <p className="text-[13px] text-zohor-secondary">
              عنوان اصلی: {source.originalTitle}
            </p>
          )}
          <p className="text-[14px] leading-8 text-zohor-text/90">
            {source.shortDescription}
          </p>
        </div>

        {/* Bibliographic details */}
        {source.bookDetails && (
          <div className="rounded-xl border border-zohor-border bg-zohor-bg p-4 space-y-1.5 text-[13px]">
            <h2 className="font-semibold text-zohor-text">اطلاعات کتاب‌شناختی</h2>
            <div>پدیدآورندگان: {source.bookDetails.authors}</div>
            {source.bookDetails.translator && (
              <div>مترجم: {source.bookDetails.translator}</div>
            )}
            <div>ناشر: {source.bookDetails.publisher}</div>
            <div className="zohor-numerals">
              سال و نوبت چاپ: {source.bookDetails.publishYear} — نوبت{' '}
              {source.bookDetails.editionNumber || '—'}
            </div>
            {source.bookDetails.isbn && (
              <div className="zohor-numerals">شابک: {source.bookDetails.isbn}</div>
            )}
          </div>
        )}

        {/* Rights & license transparency */}
        <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/60 p-4 space-y-2 text-[13px]">
          <h2 className="font-semibold text-zohor-text">
            حقوق نشر، مالکیت و محدودیت‌های استفاده
          </h2>
          <div>صاحب امتیاز / ناشر حقوقی: {source.rights.rightsHolder}</div>
          <div>
            وضعیت مجوز:{' '}
            {RIGHTS_LICENSE_MAP[source.rights.usagePermissionStatus].label} (
            {source.rights.licenseType})
          </div>
          {source.rights.usageRestrictions && (
            <div className="text-zohor-secondary">
              محدودیت‌ها: {source.rights.usageRestrictions}
            </div>
          )}
        </div>

        {externalUrl && (
          <div>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <span>مشاهده پیوند مرجع اصلی</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}

        {linkedTopics.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h2 className="mb-2 text-[13px] font-semibold text-zohor-text">
              موضوعات علمی مرتبط
            </h2>
            <div className="flex flex-wrap gap-2">
              {linkedTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onNavigateHash(`#site/topics/${t.id}`)}
                  className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  {t.persianTitle}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
