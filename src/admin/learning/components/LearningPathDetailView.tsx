import {
  Archive,
  ArrowRight,
  BookOpen,
  Clock,
  Edit3,
  FolderTree,
  Layers,
  Power,
} from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { formatPersianNumber } from '../../i18n/fa';
import { formatTopicPath } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { LEARNING_LEVEL_MAP, LEARNING_STATUS_MAP } from '../metadata';
import type { LearningPath } from '../types';

interface LearningPathDetailViewProps {
  path: LearningPath;
  onBack: () => void;
  onEdit: (path: LearningPath) => void;
  onToggleActive: (path: LearningPath) => void;
  onArchive: (path: LearningPath) => void;
}

export function LearningPathDetailView({
  path,
  onBack,
  onEdit,
  onToggleActive,
  onArchive,
}: LearningPathDetailViewProps) {
  const levelMeta = LEARNING_LEVEL_MAP[path.level];
  const statusMeta = LEARNING_STATUS_MAP[path.status];

  return (
    <div
      className="space-y-5"
      data-testid="learning-path-detail"
      data-path-id={path.id}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="learning-detail-back"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>بازگشت به فهرست مسیرها</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(path)}
            data-testid="learning-detail-edit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>ویرایش مسیر</span>
          </button>

          {path.status !== 'archived' && (
            <>
              <button
                type="button"
                onClick={() => onToggleActive(path)}
                data-testid="learning-detail-toggle"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
              >
                <Power className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {path.status === 'published_demo'
                    ? 'غیرفعال‌سازی'
                    : 'فعال‌سازی نمایشی'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onArchive(path)}
                data-testid="learning-detail-archive"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream"
              >
                <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>آرشیو غیرمخرب</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Preview Header Card */}
      <section className="zohor-card overflow-hidden">
        {path.coverAssetPath && (
          <div className="h-44 w-full overflow-hidden border-b border-zohor-border bg-zohor-cream-subtle">
            <img
              src={path.coverAssetPath}
              alt={path.persianTitle}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-zohor-secondary">
            <span className="font-mono" dir="ltr">
              {path.id}
            </span>
            <span aria-hidden="true">·</span>
            <span style={{ color: levelMeta.toneToken }} className="font-medium">
              سطح {levelMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span style={{ color: statusMeta.toneToken }} className="font-medium">
              {statusMeta.label}
            </span>
            {path.estimatedStudyMinutes && (
              <>
                <span aria-hidden="true">·</span>
                <span className="zohor-numerals inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  حدود {formatPersianNumber(path.estimatedStudyMinutes)} دقیقه
                </span>
              </>
            )}
          </div>

          <h2 className="text-[20px] font-semibold text-zohor-text">
            {path.persianTitle}
          </h2>
          {(path.arabicTitle || path.englishTitle) && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-zohor-secondary">
              {path.arabicTitle && <span>{path.arabicTitle}</span>}
              {path.englishTitle && <span dir="ltr">{path.englishTitle}</span>}
            </div>
          )}

          <p className="text-[13.5px] leading-7 text-zohor-text/90">
            {path.shortDescription}
          </p>

          <div className="grid grid-cols-1 gap-3 border-t border-zohor-border pt-3.5 text-[12.5px] sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <FolderTree className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" />
              <div>
                <span className="text-zohor-secondary">موضوعات علمی مرتبط: </span>
                <span className="text-zohor-text">
                  {path.topicIds
                    .map((tid) => formatTopicPath(SAMPLE_SCIENTIFIC_TOPICS, tid) || tid)
                    .join(' · ')}
                </span>
              </div>
            </div>
            <div className="zohor-numerals text-zohor-secondary">
              ایجاد: {path.createdAtLabel} · آخرین ویرایش: {path.updatedAtLabel}
            </div>
          </div>
        </div>
      </section>

      {/* Ordered Steps Preview */}
      <section className="zohor-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-zohor-border pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h3 className="text-[15px] font-semibold text-zohor-text">
              پیش‌نمایش گام‌های مسیر یادگیری
            </h3>
          </div>
          <span className="zohor-numerals text-[12px] text-zohor-secondary">
            {formatPersianNumber(path.steps.length)} مرحله
          </span>
        </div>

        <ol className="space-y-3">
          {path.steps.map((step) => (
            <li
              key={step.id}
              data-testid={`learning-detail-step-${step.order}`}
              className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/40 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[14px] font-semibold text-zohor-text">
                  {formatPersianNumber(step.order)}. {step.title}
                </div>
                {step.estimatedMinutes && (
                  <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
                    {formatPersianNumber(step.estimatedMinutes)} دقیقه
                  </span>
                )}
              </div>
              {step.summary && (
                <p className="text-[12.5px] leading-6 text-zohor-secondary">
                  {step.summary}
                </p>
              )}
              {step.contentIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[12px] text-zohor-text">
                  <BookOpen className="h-3.5 w-3.5 text-zohor-primary" />
                  <span className="text-zohor-secondary">محتواهای متصل:</span>
                  {step.contentIds.map((cid) => {
                    const found = SAMPLE_CONTENT_ITEMS.find((c) => c.id === cid);
                    return (
                      <span
                        key={cid}
                        className="rounded-md border border-zohor-border bg-zohor-surface px-2 py-0.5 text-[11.5px]"
                      >
                        {found ? `${found.title} (${cid})` : cid}
                      </span>
                    );
                  })}
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
