import {
  Archive,
  ArrowRight,
  ExternalLink,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { CONTENT_TYPE_MAP } from '../../content/metadata';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { formatTopicPath } from '../../topics/metadata';
import {
  formatFileSizePersian,
  MEDIA_HOSTING_MAP,
  MEDIA_TYPE_MAP,
} from '../metadata';
import type { MediaItem } from '../types';
import { MediaPreview } from './MediaPreview';
import {
  MediaHostingBadge,
  MediaPublishStatusBadge,
  MediaRightsStatusBadge,
} from './MediaStatusBadge';

interface MediaDetailViewProps {
  item: MediaItem;
  onBack: () => void;
  onEdit: () => void;
  onRequestArchive: () => void;
  onRestoreFromArchive: () => void;
}

export function MediaDetailView({
  item,
  onBack,
  onEdit,
  onRequestArchive,
  onRestoreFromArchive,
}: MediaDetailViewProps) {
  const linkedSource = item.primarySourceId
    ? SAMPLE_SCIENTIFIC_SOURCES.find((s) => s.id === item.primarySourceId) ?? null
    : null;

  const linkedTopics = item.topicIds.map((topicId) => ({
    id: topicId,
    label: formatTopicPath(SAMPLE_SCIENTIFIC_TOPICS, topicId) || topicId,
  }));

  const linkedContents = item.relatedContentIds.map((cid) => {
    const found = SAMPLE_CONTENT_ITEMS.find((c) => c.id === cid);
    return found
      ? {
          id: found.id,
          title: found.title,
          typeLabel: CONTENT_TYPE_MAP[found.type].label,
        }
      : { id: cid, title: cid, typeLabel: 'محتوای آزمایشی' };
  });

  return (
    <div className="space-y-5" data-testid="media-detail-view">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="media-detail-back"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          <span>بازگشت به فهرست رسانه‌ها</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            data-testid="media-detail-edit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white transition-colors hover:bg-zohor-primary-hover"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>ویرایش اطلاعات رسانه</span>
          </button>

          {item.publishStatus === 'archived' ? (
            <button
              type="button"
              onClick={onRestoreFromArchive}
              data-testid="media-detail-restore"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>بازگردانی از آرشیو به پیش‌نویس</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestArchive}
              data-testid="media-detail-archive"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>انتقال به آرشیو</span>
            </button>
          )}
        </div>
      </div>

      {/* Overview & Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="zohor-card p-5 sm:p-6 space-y-4 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <MediaHostingBadge mode={item.hostingMode} />
              <MediaRightsStatusBadge status={item.rights.rightsStatus} />
              <MediaPublishStatusBadge status={item.publishStatus} />
            </div>
            <h2 className="text-[18px] font-semibold leading-snug text-zohor-text">
              {item.title}
            </h2>
            <p className="text-[13px] leading-7 text-zohor-text/85">
              {item.description || 'توضیحی برای این رسانه ثبت نشده است.'}
            </p>
          </div>

          <MediaPreview item={item} />

          <dl className="grid grid-cols-1 gap-3 border-t border-zohor-border pt-4 text-[12.5px] sm:grid-cols-2">
            <div>
              <dt className="text-zohor-secondary">شناسه پایدار</dt>
              <dd className="mt-0.5 font-mono text-zohor-text" dir="ltr">
                {item.id}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">نام فایل و پسوند</dt>
              <dd className="mt-0.5 truncate font-mono text-zohor-text" dir="ltr">
                {item.fileName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">نوع رسانه و حجم</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {MEDIA_TYPE_MAP[item.mediaType].label} ·{' '}
                {formatFileSizePersian(item.fileSizeBytes)}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">ابعاد / مدت زمان</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {item.dimensions
                  ? `${item.dimensions.width} × ${item.dimensions.height} پیکسل`
                  : ''}
                {item.dimensions && item.duration ? ' · ' : ''}
                {item.duration ? `مدت: ${item.duration}` : ''}
                {!item.dimensions && !item.duration ? '—' : ''}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">تاریخ ثبت</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {item.createdAtLabel}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">آخرین ویرایش</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {item.updatedAtLabel}
              </dd>
            </div>
          </dl>
        </section>

        {/* Hosting Policy, Rights & Relations */}
        <div className="space-y-5 lg:col-span-5">
          <section className="zohor-card p-5 space-y-3">
            <h3 className="text-[14.5px] font-semibold text-zohor-text">
              سیاست میزبانی و منبع اصلی
            </h3>
            <p className="text-[12.5px] leading-6 text-zohor-secondary">
              {MEDIA_HOSTING_MAP[item.hostingMode].description}
            </p>
            <dl className="space-y-2.5 border-t border-zohor-border pt-3 text-[12.5px]">
              <div>
                <dt className="text-zohor-secondary">منبع اصلی</dt>
                <dd className="mt-0.5 font-medium text-zohor-text">
                  {linkedSource
                    ? `${linkedSource.persianTitle} (${linkedSource.id})`
                    : item.primarySourceLabel || '—'}
                </dd>
              </div>
              {item.referenceUrl && (
                <div>
                  <dt className="text-zohor-secondary">نشانی ارجاعی منبع</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 break-all font-mono text-[11.5px] text-zohor-primary" dir="ltr">
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span>{item.referenceUrl}</span>
                  </dd>
                </div>
              )}
              {item.hostingMode === 'hosted' && item.hostingJustification && (
                <div>
                  <dt className="text-zohor-secondary">توجیه فنی و حقوقی میزبانی</dt>
                  <dd className="mt-0.5 text-zohor-text leading-6">
                    {item.hostingJustification}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="zohor-card p-5 space-y-3">
            <h3 className="text-[14.5px] font-semibold text-zohor-text">
              حقوق نشر و مالکیت اثر
            </h3>
            <dl className="space-y-2.5 text-[12.5px]">
              <div>
                <dt className="text-zohor-secondary">مالک اثر</dt>
                <dd className="mt-0.5 font-medium text-zohor-text">
                  {item.rights.owner || 'نامشخص'}
                </dd>
              </div>
              <div>
                <dt className="text-zohor-secondary">نوع مجوز</dt>
                <dd className="mt-0.5 text-zohor-text">
                  {item.rights.licenseType || 'نامشخص'}
                </dd>
              </div>
              <div>
                <dt className="text-zohor-secondary">یادداشت حقوقی</dt>
                <dd className="mt-0.5 leading-6 text-zohor-text/90">
                  {item.rights.legalNote || 'یادداشتی ثبت نشده است.'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="zohor-card p-5 space-y-3.5">
            <h3 className="text-[14.5px] font-semibold text-zohor-text">
              ارتباط با موضوعات و محتواهای دانش‌نامه
            </h3>

            <div>
              <div className="text-[12px] font-medium text-zohor-secondary">
                موضوعات علمی مرتبط (مرحله ۵)
              </div>
              {linkedTopics.length === 0 ? (
                <p className="mt-1 text-[12px] text-zohor-secondary">
                  موضوعی متصل نشده است.
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1 text-[12.5px] text-zohor-text">
                  {linkedTopics.map((topic) => (
                    <li
                      key={topic.id}
                      className="rounded-md border border-zohor-border bg-zohor-cream-subtle/60 px-2.5 py-1.5"
                    >
                      {topic.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-zohor-border pt-3">
              <div className="text-[12px] font-medium text-zohor-secondary">
                محتواهای مرتبط (مرحله ۲ · آزمایشی)
              </div>
              {linkedContents.length === 0 ? (
                <p className="mt-1 text-[12px] text-zohor-secondary">
                  محتوایی متصل نشده است.
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1.5 text-[12.5px] text-zohor-text">
                  {linkedContents.map((content) => (
                    <li
                      key={content.id}
                      className="rounded-md border border-zohor-border bg-zohor-cream-subtle/60 px-2.5 py-1.5"
                    >
                      <div className="font-medium">{content.title}</div>
                      <div className="text-[11px] text-zohor-secondary">
                        {content.typeLabel} · <span className="font-mono">{content.id}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
