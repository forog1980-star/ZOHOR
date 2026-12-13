import { Archive, Edit3, FolderPlus, Layers, Power } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  getTopicBreadcrumbPath,
  getTopicDependencies,
  TOPIC_CONTENT_TYPE_LABELS,
  TOPIC_REVIEW_STATUS_LABELS,
  TOPIC_STATUS_MAP,
} from '../metadata';
import type { ScientificTopic, TopicRelatedSampleContent } from '../types';
import { TopicStatusBadge } from './TopicStatusBadge';

interface TopicDetailViewProps {
  topic: ScientificTopic;
  allTopics: ScientificTopic[];
  relatedContent: TopicRelatedSampleContent[];
  onSelectTopic: (topicId: string) => void;
  onEdit: (topic: ScientificTopic) => void;
  onAddSubtopic: (parentId: string) => void;
  onRequestToggleStatus: (topic: ScientificTopic) => void;
  onRequestArchive: (topic: ScientificTopic) => void;
}

export function TopicDetailView({
  topic,
  allTopics,
  relatedContent,
  onSelectTopic,
  onEdit,
  onAddSubtopic,
  onRequestToggleStatus,
  onRequestArchive,
}: TopicDetailViewProps) {
  const breadcrumbPath = getTopicBreadcrumbPath(allTopics, topic.id);
  const dependencies = getTopicDependencies(allTopics, relatedContent, topic.id);
  const depthLevel = breadcrumbPath.length;
  const statusMeta = TOPIC_STATUS_MAP[topic.status];
  const isActive = topic.status === 'active';
  const isArchived = topic.status === 'archived';

  return (
    <section
      aria-label="جزئیات موضوع علمی انتخاب‌شده"
      data-testid="topic-detail-panel"
      className="zohor-card overflow-hidden"
    >
      {/* Breadcrumb & Header */}
      <div className="border-b border-zohor-border bg-zohor-cream-subtle/50 px-5 py-4">
        <nav
          aria-label="مسیر سلسله‌مراتبی موضوع"
          data-testid="topic-breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-zohor-secondary"
        >
          {breadcrumbPath.map((node, index) => {
            const isLast = index === breadcrumbPath.length - 1;
            return (
              <span key={node.id} className="inline-flex items-center gap-1.5">
                {index > 0 && <span aria-hidden="true">/</span>}
                {isLast ? (
                  <span className="font-medium text-zohor-primary">
                    {node.persianTitle}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(node.id)}
                    className="hover:text-zohor-text hover:underline underline-offset-4"
                  >
                    {node.persianTitle}
                  </button>
                )}
              </span>
            );
          })}
        </nav>

        <div className="mt-2.5 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2
              data-testid="topic-detail-title"
              className="text-[17px] font-semibold text-zohor-text leading-snug"
            >
              {topic.persianTitle}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-zohor-secondary">
              <span dir="ltr" data-testid="topic-detail-id" className="font-mono text-[11.5px]">
                {topic.id}
              </span>
              {topic.slug && (
                <>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr" className="font-mono text-[11.5px]">
                    /{topic.slug}
                  </span>
                </>
              )}
            </div>
          </div>
          <TopicStatusBadge status={topic.status} />
        </div>

        {/* Action Toolbar (No Physical Delete) */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(topic)}
            data-testid="topic-detail-edit-btn"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zohor-primary px-3 text-[12px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-primary-hover"
          >
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>ویرایش موضوع</span>
          </button>

          <button
            type="button"
            onClick={() => onAddSubtopic(topic.id)}
            data-testid="topic-detail-add-child-btn"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-text whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-cream-subtle"
          >
            <FolderPlus className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.85} />
            <span>افزودن زیرموضوع</span>
          </button>

          <button
            type="button"
            onClick={() => onRequestToggleStatus(topic)}
            data-testid="topic-detail-toggle-status-btn"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-text whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-cream-subtle"
          >
            <Power className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.85} />
            <span>{isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی مجدد'}</span>
          </button>

          {!isArchived && (
            <button
              type="button"
              onClick={() => onRequestArchive(topic)}
              data-testid="topic-detail-archive-btn"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-secondary whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle hover:text-zohor-text"
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>آرشیو</span>
            </button>
          )}
        </div>
      </div>

      {/* Body Metadata */}
      <div className="p-5 space-y-5">
        {/* Description */}
        <div>
          <h3 className="text-[12px] font-semibold text-zohor-secondary">
            توضیح کوتاه موضوع
          </h3>
          <p className="mt-1.5 text-[13px] leading-7 text-zohor-text/90">
            {topic.description || 'توضیحی برای این موضوع ثبت نشده است.'}
          </p>
        </div>

        {/* New Content Picker Eligibility Rule */}
        <div
          data-testid="topic-eligibility-note"
          className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 px-3.5 py-2.5 text-[12px] leading-6 text-zohor-text/90"
        >
          <span className="font-semibold text-zohor-text">وضعیت انتخاب برای محتوای جدید: </span>
          <span>{statusMeta.description}</span>
        </div>

        {/* Structured Metrics Grid */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-zohor-border pt-4 text-[12.5px]">
          <div>
            <dt className="text-zohor-secondary">عمق در سلسله‌مراتب</dt>
            <dd className="zohor-numerals mt-0.5 font-medium text-zohor-text">
              سطح {formatPersianNumber(depthLevel)}
            </dd>
          </div>
          <div>
            <dt className="text-zohor-secondary">ترتیب نمایش در شاخه</dt>
            <dd className="zohor-numerals mt-0.5 font-medium text-zohor-text">
              {formatPersianNumber(topic.displayOrder)}
            </dd>
          </div>
          <div>
            <dt className="text-zohor-secondary">تعداد زیرموضوعات</dt>
            <dd className="zohor-numerals mt-0.5 font-medium text-zohor-text">
              {formatPersianNumber(dependencies.directChildren.length)} مستقیم
              {dependencies.totalDescendantsCount > dependencies.directChildren.length && (
                <span className="text-zohor-secondary font-normal">
                  {' '}
                  (کل زیرشاخه: {formatPersianNumber(dependencies.totalDescendantsCount)})
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-zohor-secondary">محتوای نمونه مرتبط</dt>
            <dd className="zohor-numerals mt-0.5 font-medium text-zohor-text">
              {formatPersianNumber(dependencies.directContent.length)} مستقیم
              {dependencies.totalContentCount > dependencies.directContent.length && (
                <span className="text-zohor-secondary font-normal">
                  {' '}
                  (با زیرشاخه‌ها: {formatPersianNumber(dependencies.totalContentCount)})
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-zohor-secondary">عنوان انگلیسی (آماده چندزبانه)</dt>
            <dd dir="ltr" className="mt-0.5 text-right font-normal text-zohor-text">
              {topic.englishTitle || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-zohor-secondary">عنوان عربی (آماده چندزبانه)</dt>
            <dd className="mt-0.5 font-normal text-zohor-text">
              {topic.arabicTitle || '—'}
            </dd>
          </div>
        </dl>

        {/* Direct Children Quick Links */}
        {dependencies.directChildren.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h3 className="text-[12.5px] font-semibold text-zohor-text">
              زیرموضوعات مستقیم ({formatPersianNumber(dependencies.directChildren.length)})
            </h3>
            <ul className="mt-2.5 divide-y divide-zohor-border/70 border-t border-zohor-border/70">
              {dependencies.directChildren.map((child) => (
                <li key={child.id} className="flex items-center justify-between gap-2 py-2">
                  <button
                    type="button"
                    onClick={() => onSelectTopic(child.id)}
                    className="truncate text-right text-[12.5px] font-medium text-zohor-text hover:text-zohor-primary"
                  >
                    {child.persianTitle}
                  </button>
                  <TopicStatusBadge status={child.status} compact />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Linked Sample Content List (Demonstrating Conceptual Separation) */}
        <div className="border-t border-zohor-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[12.5px] font-semibold text-zohor-text">
              محتواهای نمونه مرتبط با این موضوع ({formatPersianNumber(dependencies.directContent.length)})
            </h3>
            <span className="text-[11px] text-zohor-secondary">داده آزمایشی</span>
          </div>
          <p className="mt-1 text-[11.5px] leading-5 text-zohor-secondary">
            نوع محتوا و وضعیت ارزیابی علمی هر رکورد به‌طور کامل از ساختار موضوع علمی مستقل است.
          </p>

          {dependencies.directContent.length === 0 ? (
            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-zohor-border/80 bg-zohor-cream-subtle/40 px-3.5 py-3 text-[12px] text-zohor-secondary">
              <Layers className="h-4 w-4 shrink-0 text-zohor-primary/70" strokeWidth={1.7} />
              <span>
                در داده‌های آزمایشی فعلی، محتوای مستقیمی به این موضوع متصل نشده است.
              </span>
            </div>
          ) : (
            <ul
              data-testid="topic-related-content-list"
              className="mt-3 divide-y divide-zohor-border/70 border-t border-zohor-border/70"
            >
              {dependencies.directContent.map((item) => {
                const reviewMeta = TOPIC_REVIEW_STATUS_LABELS[item.reviewStatus];
                return (
                  <li key={item.id} className="py-2.5 space-y-1">
                    <div className="text-[12.5px] font-medium text-zohor-text leading-6">
                      {item.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
                      <span>نوع محتوا: {TOPIC_CONTENT_TYPE_LABELS[item.contentType]}</span>
                      <span aria-hidden="true">·</span>
                      <span style={{ color: reviewMeta.colorVar }}>
                        وضعیت ارزیابی: {reviewMeta.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-zohor-border pt-3 text-[11.5px] text-zohor-secondary flex items-center justify-between gap-2">
          <span>آخرین بروزرسانی موقت: {topic.updatedAtLabel}</span>
          <span>حذف فیزیکی غیرمجاز</span>
        </div>
      </div>
    </section>
  );
}
