import { useMemo, useState } from 'react';
import { BookMarked, Layers, Plus, Trash2 } from 'lucide-react';
import { CONTENT_STATUS_MAP, CONTENT_TYPE_MAP } from '../../content/metadata';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { formatPersianNumber } from '../../i18n/fa';
import {
  buildTopicTree,
  flattenTopicTree,
  formatTopicPath,
} from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import type { SourceContentLink } from '../types';

interface SourceRelationsReadOnlyProps {
  mode: 'view';
  topicIds: string[];
  relatedContents: SourceContentLink[];
}

interface SourceRelationsEditProps {
  mode: 'edit';
  topicIds: string[];
  relatedContents: SourceContentLink[];
  onChangeTopicIds: (next: string[]) => void;
  onChangeRelatedContents: (next: SourceContentLink[]) => void;
}

type SourceRelationsProps =
  | SourceRelationsReadOnlyProps
  | SourceRelationsEditProps;

export function SourceRelations(props: SourceRelationsProps) {
  const [selectedContentToAdd, setSelectedContentToAdd] = useState<string>('');
  const [relationNoteDraft, setRelationNoteDraft] = useState<string>('');

  const availableTopics = useMemo(() => {
    const tree = buildTopicTree(SAMPLE_SCIENTIFIC_TOPICS, []);
    return flattenTopicTree(tree, SAMPLE_SCIENTIFIC_TOPICS);
  }, []);

  const topicLookup = useMemo(
    () => new Map(SAMPLE_SCIENTIFIC_TOPICS.map((item) => [item.id, item])),
    [],
  );

  const linkableContents = useMemo(() => {
    const existingIds = new Set(props.relatedContents.map((item) => item.contentId));
    return SAMPLE_CONTENT_ITEMS.filter((item) => !existingIds.has(item.id));
  }, [props.relatedContents]);

  if (props.mode === 'view') {
    return (
      <section
        aria-label="ارتباط منبع با موضوعات علمی و محتواها"
        data-testid="source-detail-relations"
        className="space-y-5"
      >
        {/* Linked Scientific Topics (Phase 5 Stable IDs) */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold text-zohor-text">
              موضوعات علمی مرتبط ({formatPersianNumber(props.topicIds.length)})
            </h3>
            <span className="text-[11px] text-zohor-secondary">
              متصل با شناسه پایدار مرحله پنجم
            </span>
          </div>

          {props.topicIds.length === 0 ? (
            <p className="mt-2 text-[12.5px] text-zohor-secondary">
              هنوز هیچ موضوع علمی به این منبع متصل نشده است.
            </p>
          ) : (
            <ul
              data-testid="source-detail-topic-list"
              className="mt-2.5 divide-y divide-zohor-border/70 border-t border-zohor-border/70"
            >
              {props.topicIds.map((topicId) => {
                const topic = topicLookup.get(topicId);
                const fullPath = topic
                  ? formatTopicPath(SAMPLE_SCIENTIFIC_TOPICS, topicId)
                  : topicId;
                return (
                  <li
                    key={topicId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]"
                  >
                    <span className="font-medium text-zohor-text">{fullPath}</span>
                    <span
                      dir="ltr"
                      className="font-mono text-[11px] text-zohor-secondary"
                    >
                      {topicId}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Linked Sample Contents (Independent Type & Evaluation Status) */}
        <div className="border-t border-zohor-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold text-zohor-text">
              محتواهای آزمایشی مرتبط ({formatPersianNumber(props.relatedContents.length)})
            </h3>
            <span className="text-[11px] text-zohor-secondary">ارتباط نمونه‌ای</span>
          </div>
          <p className="mt-1 text-[11.5px] leading-5 text-zohor-secondary">
            وضعیت اعتبارسنجی منبع جایگزین ارزیابی علمی محتواهای متصل به آن نیست و نوع محتوا از موضوع علمی مستقل است.
          </p>

          {props.relatedContents.length === 0 ? (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-zohor-border/80 bg-zohor-cream-subtle/40 px-3.5 py-3 text-[12px] text-zohor-secondary">
              <Layers className="h-4 w-4 shrink-0 text-zohor-primary/70" strokeWidth={1.7} />
              <span>در داده‌های آزمایشی فعلی، محتوایی به این منبع متصل نشده است.</span>
            </div>
          ) : (
            <ul
              data-testid="source-detail-content-list"
              className="mt-3 divide-y divide-zohor-border/70 border-t border-zohor-border/70"
            >
              {props.relatedContents.map((entry) => {
                const typeLabel =
                  entry.contentType === 'question'
                    ? 'پرسش کاربر'
                    : CONTENT_TYPE_MAP[entry.contentType]?.shortLabel ??
                      entry.contentType;
                return (
                  <li key={entry.contentId} className="py-2.5 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-zohor-text">
                        {entry.title}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] text-zohor-secondary"
                      >
                        {entry.contentId}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
                      <span>نوع محتوا: {typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>وضعیت محتوا: {entry.contentReviewStatusLabel}</span>
                    </div>
                    {entry.relationNote && (
                      <p className="text-[11.5px] text-zohor-secondary/90">
                        توضیح ارتباط: {entry.relationNote}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    );
  }

  const handleToggleTopic = (topicId: string) => {
    if (props.topicIds.includes(topicId)) {
      props.onChangeTopicIds(props.topicIds.filter((id) => id !== topicId));
    } else {
      props.onChangeTopicIds([...props.topicIds, topicId]);
    }
  };

  const handleAddContentLink = () => {
    if (!selectedContentToAdd) return;
    const target = SAMPLE_CONTENT_ITEMS.find(
      (item) => item.id === selectedContentToAdd,
    );
    if (!target) return;

    const newLink: SourceContentLink = {
      contentId: target.id,
      title: target.title,
      contentType: target.type,
      contentReviewStatusLabel: CONTENT_STATUS_MAP[target.status].label,
      relationNote:
        relationNoteDraft.trim() ||
        'اتصال آزمایشی ثبت‌شده در کتابخانه منابع مرحله ششم',
    };
    props.onChangeRelatedContents([...props.relatedContents, newLink]);
    setSelectedContentToAdd('');
    setRelationNoteDraft('');
  };

  const handleRemoveContentLink = (contentId: string) => {
    props.onChangeRelatedContents(
      props.relatedContents.filter((item) => item.contentId !== contentId),
    );
  };

  return (
    <section
      aria-label="اتصال منبع به موضوعات علمی و محتواهای نمونه"
      className="space-y-5 border-t border-zohor-border pt-5"
    >
      <div>
        <h3 className="text-[14.5px] font-semibold text-zohor-text">
          ارتباط با موضوعات علمی و محتواهای آزمایشی
        </h3>
        <p className="mt-1 text-[12px] text-zohor-secondary">
          هر منبع می‌تواند به چند موضوع علمی (از طریق شناسه پایدار مرحله پنجم) و چند رکورد محتوایی متصل شود؛ این ارتباط‌ها صرفاً آزمایشی هستند و تغییری در داده‌های مراحل قبلی ایجاد نمی‌کنند.
        </p>
      </div>

      {/* Multi-select Topics by Phase 5 Stable ID */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="text-[12.5px] font-medium text-zohor-text">
            موضوعات علمی مرتبط ({formatPersianNumber(props.topicIds.length)} انتخاب‌شده)
          </label>
          <span className="text-[11px] text-zohor-secondary">
            فهرست شناسه‌های پایدار مرحله پنجم
          </span>
        </div>

        <div
          data-testid="source-topics-checklist"
          className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface divide-y divide-zohor-border/60"
        >
          {availableTopics.map((topicOption) => {
            const checked = props.topicIds.includes(topicOption.id);
            return (
              <label
                key={topicOption.id}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-[12.5px] transition-colors ${
                  checked ? 'bg-zohor-cream-subtle/90' : 'hover:bg-zohor-cream-subtle/40'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleTopic(topicOption.id)}
                    data-testid={`source-topic-checkbox-${topicOption.id}`}
                    className="h-4 w-4 rounded border-zohor-border accent-zohor-primary"
                  />
                  <span className="truncate text-zohor-text">
                    {topicOption.pathLabel}
                  </span>
                </span>
                <span
                  dir="ltr"
                  className="shrink-0 font-mono text-[11px] text-zohor-secondary"
                >
                  {topicOption.id}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Link Sample Content Records */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-zohor-text">
          <BookMarked className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <span>اتصال آزمایشی به محتواهای نمونه مرحله دوم</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <select
              aria-label="انتخاب محتوای نمونه برای اتصال"
              data-testid="source-select-related-content"
              value={selectedContentToAdd}
              onChange={(e) => setSelectedContentToAdd(e.target.value)}
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="">انتخاب یک رکورد محتوای نمونه...</option>
              {linkableContents.map((item) => (
                <option key={item.id} value={item.id}>
                  [{CONTENT_TYPE_MAP[item.type].shortLabel}] {item.title}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <input
              type="text"
              value={relationNoteDraft}
              onChange={(e) => setRelationNoteDraft(e.target.value)}
              placeholder="توضیح کوتاه ارتباط (اختیاری)"
              data-testid="source-input-relation-note"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleAddContentLink}
              disabled={!selectedContentToAdd}
              data-testid="source-add-related-content-btn"
              className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-primary whitespace-nowrap transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              <span>اتصال</span>
            </button>
          </div>
        </div>

        {props.relatedContents.length > 0 && (
          <ul
            data-testid="source-form-related-content-list"
            className="divide-y divide-zohor-border/70 rounded-lg border border-zohor-border bg-zohor-cream-subtle/35"
          >
            {props.relatedContents.map((entry) => {
              const typeLabel =
                entry.contentType === 'question'
                  ? 'پرسش کاربر'
                  : CONTENT_TYPE_MAP[entry.contentType]?.shortLabel ??
                    entry.contentType;
              return (
                <li
                  key={entry.contentId}
                  className="flex items-start justify-between gap-3 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-zohor-text">
                      {entry.title}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-zohor-secondary">
                      {typeLabel} · وضعیت محتوا: {entry.contentReviewStatusLabel}
                      {entry.relationNote ? ` · ${entry.relationNote}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveContentLink(entry.contentId)}
                    aria-label={`جداکردن ارتباط ${entry.title}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream hover:text-[#A15A4B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
