import { useState } from 'react';
import { Archive, ArrowRight, Check, Edit3, ShieldAlert } from 'lucide-react';
import {
  getSourceDetailGroup,
  PERMISSION_FLAG_LABELS,
  SOURCE_TYPE_MAP,
  SOURCE_VERIFICATION_MAP,
  SOURCE_VERIFICATION_STATUSES,
} from '../metadata';
import type { ScientificSource, SourceVerificationStatus } from '../types';
import { SourceRelations } from './SourceRelations';
import { SourceLicenseBadge, SourceStatusBadge } from './SourceStatusBadge';

interface SourceDetailViewProps {
  source: ScientificSource;
  onBack: () => void;
  onEdit: (source: ScientificSource) => void;
  onUpdateVerification: (
    sourceId: string,
    nextStatus: SourceVerificationStatus,
    nextNote: string,
  ) => void;
  onRequestArchive: (source: ScientificSource) => void;
}

function DetailField({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value?: string;
  ltr?: boolean;
}) {
  return (
    <div>
      <dt className="text-[11.5px] font-medium text-zohor-secondary">{label}</dt>
      <dd
        dir={ltr ? 'ltr' : undefined}
        className={`mt-0.5 text-[13px] text-zohor-text leading-6 break-words ${
          ltr ? 'text-right font-mono text-[12px]' : ''
        }`}
      >
        {value?.trim() || '—'}
      </dd>
    </div>
  );
}

export function SourceDetailView({
  source,
  onBack,
  onEdit,
  onUpdateVerification,
  onRequestArchive,
}: SourceDetailViewProps) {
  const [draftStatus, setDraftStatus] = useState<SourceVerificationStatus>(
    source.verificationStatus,
  );
  const [draftNote, setDraftNote] = useState<string>(source.verificationNote);

  const typeMeta = SOURCE_TYPE_MAP[source.type];
  const detailGroup = getSourceDetailGroup(source.type);
  const verificationMeta = SOURCE_VERIFICATION_MAP[source.verificationStatus];
  const isArchived = source.verificationStatus === 'archived';

  const statusModified =
    draftStatus !== source.verificationStatus ||
    draftNote.trim() !== source.verificationNote.trim();

  const handleApplyVerification = () => {
    onUpdateVerification(source.id, draftStatus, draftNote.trim());
  };

  return (
    <div data-testid="source-detail-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            data-testid="source-detail-back-btn"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-primary hover:underline underline-offset-4"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>بازگشت به فهرست منابع علمی</span>
          </button>

          <h1
            data-testid="source-detail-title"
            className="mt-2 text-[20px] sm:text-[23px] font-semibold text-zohor-text leading-snug"
          >
            {source.persianTitle}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-zohor-secondary">
            <span dir="ltr" data-testid="source-detail-id" className="font-mono">
              {source.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{typeMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>زبان: {source.language}</span>
            <span aria-hidden="true">·</span>
            <span>داده آزمایشی کتابخانه</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(source)}
            data-testid="source-detail-edit-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap transition-colors hover:bg-zohor-primary-hover"
          >
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>ویرایش منبع</span>
          </button>

          {!isArchived && (
            <button
              type="button"
              onClick={() => onRequestArchive(source)}
              data-testid="source-detail-archive-btn"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-secondary whitespace-nowrap transition-colors hover:border-zohor-border-strong hover:bg-zohor-cream-subtle hover:text-zohor-text"
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>آرشیو منبع</span>
            </button>
          )}
        </div>
      </div>

      {/* Two-Column Editorial Layout */}
      <div className="grid grid-cols-1 gap-6 items-start xl:grid-cols-12">
        {/* Main Column: Bibliographic + Rights + Relations */}
        <div className="xl:col-span-8 space-y-6 min-w-0">
          {/* General Info & Bibliographic Card */}
          <section className="zohor-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3.5">
              <h2 className="text-[15px] font-semibold text-zohor-text">
                مشخصات عمومی و شناسنامه کتاب‌شناختی
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <SourceStatusBadge status={source.verificationStatus} />
                <SourceLicenseBadge status={source.rights.usagePermissionStatus} />
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <DetailField label="عنوان فارسی" value={source.persianTitle} />
              <DetailField label="عنوان اصلی منبع" value={source.originalTitle} />
              <DetailField label="عنوان عربی (در صورت وجود)" value={source.arabicTitle} />
              <DetailField
                label="عنوان انگلیسی (در صورت وجود)"
                value={source.englishTitle}
                ltr
              />
              <DetailField label="تاریخ ثبت" value={source.createdAtLabel} />
              <DetailField label="آخرین ویرایش" value={source.updatedAtLabel} />
            </dl>

            <div className="border-t border-zohor-border pt-4">
              <h3 className="text-[12px] font-semibold text-zohor-secondary">
                توضیح و معرفی کوتاه
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-7 text-zohor-text/90">
                {source.shortDescription || 'توضیحی ثبت نشده است.'}
              </p>
            </div>

            {/* Type-Specific Metadata Section */}
            <div className="border-t border-zohor-border pt-4">
              <h3 className="text-[13.5px] font-semibold text-zohor-text">
                اطلاعات اختصاصی ({typeMeta.label})
              </h3>

              {detailGroup === 'book' && source.bookDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="مؤلف یا مؤلفان" value={source.bookDetails.authors} />
                  <DetailField label="مترجم" value={source.bookDetails.translator} />
                  <DetailField label="مصحح یا محقق" value={source.bookDetails.editorOrResearcher} />
                  <DetailField label="ناشر" value={source.bookDetails.publisher} />
                  <DetailField label="محل انتشار" value={source.bookDetails.publishPlace} />
                  <DetailField label="سال انتشار" value={source.bookDetails.publishYear} />
                  <DetailField label="شماره چاپ" value={source.bookDetails.editionNumber} />
                  <DetailField label="تعداد جلد" value={source.bookDetails.volumeCount} />
                  <DetailField label="شابک (ISBN)" value={source.bookDetails.isbn} ltr />
                </dl>
              )}

              {detailGroup === 'article' && source.articleDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="عنوان مقاله" value={source.articleDetails.articleTitle} />
                  <DetailField label="نویسنده یا نویسندگان" value={source.articleDetails.authors} />
                  <DetailField label="نام نشریه" value={source.articleDetails.journalName} />
                  <DetailField label="شماره و دوره" value={source.articleDetails.volumeAndIssue} />
                  <DetailField label="سال انتشار" value={source.articleDetails.publishYear} />
                  <DetailField label="شماره صفحات" value={source.articleDetails.pageNumbers} />
                  <DetailField label="شناسه DOI" value={source.articleDetails.doi} ltr />
                  <DetailField label="نشانی اینترنتی" value={source.articleDetails.url} ltr />
                </dl>
              )}

              {detailGroup === 'web' && source.webDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="عنوان وب‌سایت" value={source.webDetails.websiteTitle} />
                  <DetailField
                    label="نام سازمان یا ناشر"
                    value={source.webDetails.organizationOrPublisher}
                  />
                  <DetailField label="نشانی اینترنتی" value={source.webDetails.url} ltr />
                  <DetailField label="تاریخ انتشار" value={source.webDetails.publishDate} />
                  <DetailField
                    label="تاریخ آخرین دسترسی"
                    value={source.webDetails.lastAccessedDate}
                  />
                  <div className="sm:col-span-2">
                    <DetailField
                      label="توضیح درباره اعتبار و نوع منبع"
                      value={source.webDetails.credibilityAndTypeNote}
                    />
                  </div>
                </dl>
              )}

              {detailGroup === 'audio_video' && source.audioVideoDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="عنوان اثر" value={source.audioVideoDetails.workTitle} />
                  <DetailField
                    label="نام سخنران یا تولیدکننده"
                    value={source.audioVideoDetails.speakerOrProducer}
                  />
                  <DetailField
                    label="تاریخ انتشار یا ضبط"
                    value={source.audioVideoDetails.recordOrPublishDate}
                  />
                  <DetailField label="مدت زمان" value={source.audioVideoDetails.duration} />
                  <DetailField label="منبع اصلی" value={source.audioVideoDetails.primaryOrigin} />
                  <DetailField
                    label="لینک دسترسی"
                    value={source.audioVideoDetails.accessUrl}
                    ltr
                  />
                  <div className="sm:col-span-2">
                    <DetailField
                      label="توضیحات و مجوز استفاده"
                      value={source.audioVideoDetails.licenseAndNotes}
                    />
                  </div>
                </dl>
              )}

              {detailGroup === 'thesis' && source.thesisDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="پدیدآور (دانشجو / پژوهشگر)" value={source.thesisDetails.author} />
                  <DetailField label="استاد راهنما" value={source.thesisDetails.supervisor} />
                  <DetailField label="مقطع تحصیلی / علمی" value={source.thesisDetails.degreeLevel} />
                  <DetailField
                    label="دانشگاه یا مؤسسه علمی"
                    value={source.thesisDetails.universityOrInstitution}
                  />
                  <DetailField label="سال دفاع" value={source.thesisDetails.defenseYear} />
                  <DetailField label="نشانی ارجاع" value={source.thesisDetails.url} ltr />
                </dl>
              )}

              {detailGroup === 'manuscript' && source.manuscriptDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField label="مؤلف" value={source.manuscriptDetails.author} />
                  <DetailField label="کاتب یا مصحح" value={source.manuscriptDetails.scribeOrEditor} />
                  <DetailField
                    label="کتابخانه یا مخزن نگهداری"
                    value={source.manuscriptDetails.repositoryOrLibrary}
                  />
                  <DetailField
                    label="شماره نسخه / فهرست"
                    value={source.manuscriptDetails.catalogNumber}
                    ltr
                  />
                  <DetailField label="دوره یا تاریخ کتابت/چاپ" value={source.manuscriptDetails.eraOrDate} />
                  <div className="sm:col-span-2">
                    <DetailField label="ملاحظات نسخه‌شناسی" value={source.manuscriptDetails.editionNote} />
                  </div>
                </dl>
              )}

              {detailGroup === 'encyclopedia' && source.encyclopediaDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField
                    label="نام دانشنامه یا فرهنگ‌نامه"
                    value={source.encyclopediaDetails.encyclopediaName}
                  />
                  <DetailField
                    label="نویسنده مدخل یا سرویراستار"
                    value={source.encyclopediaDetails.entryAuthorOrEditor}
                  />
                  <DetailField label="شماره جلد" value={source.encyclopediaDetails.volumeNumber} />
                  <DetailField label="ناشر" value={source.encyclopediaDetails.publisher} />
                  <DetailField label="سال انتشار" value={source.encyclopediaDetails.publishYear} />
                  <DetailField label="نشانی اینترنتی" value={source.encyclopediaDetails.url} ltr />
                </dl>
              )}

              {detailGroup === 'historical' && source.historicalDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField
                    label="مبدأ یا صادرکننده سند"
                    value={source.historicalDetails.documentOrigin}
                  />
                  <DetailField
                    label="آرشیو یا مجموعه نگهداری"
                    value={source.historicalDetails.archiveOrCollection}
                  />
                  <DetailField label="تاریخ سند" value={source.historicalDetails.documentDate} />
                  <DetailField label="کد سند" value={source.historicalDetails.documentCode} ltr />
                  <div className="sm:col-span-2">
                    <DetailField
                      label="ملاحظات اصالت و نگهداری"
                      value={source.historicalDetails.preservationNote}
                    />
                  </div>
                </dl>
              )}

              {detailGroup === 'other' && source.otherDetails && (
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <DetailField
                    label="پدیدآور یا مبدأ منبع"
                    value={source.otherDetails.creatorOrOrigin}
                  />
                  <DetailField
                    label="شناسه یا کد ارجاع"
                    value={source.otherDetails.identifierOrReference}
                  />
                  <DetailField
                    label="تاریخ انتشار یا تولید"
                    value={source.otherDetails.publishOrCreationDate}
                  />
                  <DetailField label="نشانی اینترنتی" value={source.otherDetails.url} ltr />
                  <div className="sm:col-span-2">
                    <DetailField label="توضیحات تکمیلی" value={source.otherDetails.additionalNote} />
                  </div>
                </dl>
              )}
            </div>
          </section>

          {/* Rights & Licensing Card */}
          <section
            data-testid="source-detail-rights"
            className="zohor-card p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
              <h2 className="text-[15px] font-semibold text-zohor-text">
                حقوق نشر و مجوز استفاده
              </h2>
              <SourceLicenseBadge status={source.rights.usagePermissionStatus} />
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 px-3.5 py-2.5 text-[12px] leading-6 text-zohor-text/90">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
              <span>
                ثبت منبع در کتابخانه ZOHOR به معنای مجوز بازنشر یا میزبانی فایل نیست؛ اولویت همواره با معرفی و ارجاع به منبع اصلی است.
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
              <DetailField label="مالک حقوق اثر" value={source.rights.rightsHolder} />
              <DetailField label="نوع مجوز" value={source.rights.licenseType} />
              <DetailField
                label="امکان نقل‌قول"
                value={PERMISSION_FLAG_LABELS[source.rights.canQuote]}
              />
              <DetailField
                label="امکان بازنشر"
                value={PERMISSION_FLAG_LABELS[source.rights.canRepublish]}
              />
              <DetailField
                label="امکان ترجمه"
                value={PERMISSION_FLAG_LABELS[source.rights.canTranslate]}
              />
              <DetailField
                label="امکان میزبانی فایل"
                value={PERMISSION_FLAG_LABELS[source.rights.canHostFile]}
              />
              <div className="sm:col-span-2">
                <DetailField
                  label="محدودیت‌های استفاده"
                  value={source.rights.usageRestrictions}
                />
              </div>
              <div className="sm:col-span-2">
                <DetailField label="توضیحات حقوقی" value={source.rights.legalNotes} />
              </div>
            </dl>
          </section>

          {/* Relations Card */}
          <div className="zohor-card p-5 sm:p-6">
            <SourceRelations
              mode="view"
              topicIds={source.topicIds}
              relatedContents={source.relatedContents}
            />
          </div>
        </div>

        {/* Sidebar Column: Independent Scholarly Verification Panel */}
        <aside className="xl:col-span-4 space-y-5 min-w-0 xl:sticky xl:top-20">
          <section
            data-testid="source-verification-panel"
            className="zohor-card p-5 space-y-4"
          >
            <div>
              <h2 className="text-[15px] font-semibold text-zohor-text">
                وضعیت اعتبارسنجی علمی منبع
              </h2>
              <p className="mt-1 text-[12px] leading-6 text-zohor-secondary">
                ثبت منبع در کتابخانه به معنای تأیید علمی آن نیست و این وضعیت به‌صورت کامل از وضعیت انتشار و ارزیابی علمی محتواهای متصل مستقل است.
              </p>
            </div>

            <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/55 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-zohor-secondary">وضعیت فعلی:</span>
                <SourceStatusBadge status={source.verificationStatus} />
              </div>
              <p className="text-[12px] leading-6 text-zohor-text/85">
                {verificationMeta.description}
              </p>
            </div>

            {/* Quick Verification Status & Justification Update */}
            <div className="space-y-3 border-t border-zohor-border pt-4">
              <div>
                <label
                  htmlFor="detail-verification-status"
                  className="block text-[12px] font-medium text-zohor-text"
                >
                  تغییر وضعیت بررسی (آزمایشی)
                </label>
                <select
                  id="detail-verification-status"
                  data-testid="detail-verification-status-select"
                  value={draftStatus}
                  onChange={(e) =>
                    setDraftStatus(e.target.value as SourceVerificationStatus)
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                >
                  {SOURCE_VERIFICATION_STATUSES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-verification-note"
                  className="block text-[12px] font-medium text-zohor-text"
                >
                  توضیح علت تأیید، رد، محدودیت یا بررسی
                </label>
                <textarea
                  id="detail-verification-note"
                  data-testid="detail-verification-note-input"
                  rows={4}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="دلیل علمی، کتاب‌شناختی یا حقوقی تغییر وضعیت را مستند کنید..."
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={!statusModified}
                onClick={handleApplyVerification}
                data-testid="detail-save-verification-btn"
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[12.5px] font-medium text-white whitespace-nowrap transition-colors hover:bg-zohor-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Check className="h-4 w-4" strokeWidth={2} />
                <span>ثبت تغییر وضعیت بررسی</span>
              </button>
            </div>

            <div className="border-t border-zohor-border pt-3 text-[11.5px] text-zohor-secondary flex items-center justify-between gap-2">
              <span>حفظ پایداری ارجاعات</span>
              <span>حذف فیزیکی غیرمجاز</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
