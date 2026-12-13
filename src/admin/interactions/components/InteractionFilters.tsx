import { RotateCcw, Search } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  INTERACTION_TOPICS,
  MODERATION_STATUSES,
  PUBLISH_STATUSES,
  QUESTION_ANSWER_STATUSES,
} from '../metadata';
import type {
  CommentFilterState,
  InteractionSortOption,
  ModerationStatus,
  PublishStatus,
  QuestionAnswerStatus,
  QuestionFilterState,
  SubmitterType,
} from '../types';

const selectClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

interface CommentFiltersProps {
  mode: 'comments';
  filters: CommentFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  availableTopics: string[];
  onChange: (next: CommentFilterState) => void;
  onReset: () => void;
}

interface QuestionFiltersProps {
  mode: 'questions';
  filters: QuestionFilterState;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  availableTopics: string[];
  onChange: (next: QuestionFilterState) => void;
  onReset: () => void;
}

type InteractionFiltersProps = CommentFiltersProps | QuestionFiltersProps;

export function InteractionFilters(props: InteractionFiltersProps) {
  const topics =
    props.availableTopics.length > 0
      ? props.availableTopics
      : INTERACTION_TOPICS;

  return (
    <section
      aria-label={
        props.mode === 'comments'
          ? 'جست‌وجو و فیلترهای فهرست نظرات'
          : 'جست‌وجو و فیلترهای فهرست پرسش‌ها'
      }
      className="zohor-card p-4 sm:p-5"
    >
      {props.mode === 'comments' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search comment text & display name */}
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="zohor-comments-search" className="sr-only">
              جست‌وجو در متن نظر و نام نمایشی
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <input
                id="zohor-comments-search"
                type="search"
                value={props.filters.query}
                onChange={(e) =>
                  props.onChange({ ...props.filters, query: e.target.value })
                }
                placeholder="جست‌وجو در متن نظر، پاسخ یا نام نمایشی..."
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Review status */}
          <div className="lg:col-span-2">
            <label htmlFor="zohor-comments-filter-moderation" className="sr-only">
              فیلتر وضعیت بررسی
            </label>
            <select
              id="zohor-comments-filter-moderation"
              value={props.filters.moderationStatus}
              onChange={(e) =>
                props.onChange({
                  ...props.filters,
                  moderationStatus: e.target.value as ModerationStatus | 'all',
                })
              }
              className={selectClass}
            >
              <option value="all">همه وضعیت‌های بررسی</option>
              {MODERATION_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.meta.label}
                </option>
              ))}
            </select>
          </div>

          {/* Publish status */}
          <div className="lg:col-span-2">
            <label htmlFor="zohor-comments-filter-publish" className="sr-only">
              فیلتر وضعیت انتشار
            </label>
            <select
              id="zohor-comments-filter-publish"
              value={props.filters.publishStatus}
              onChange={(e) =>
                props.onChange({
                  ...props.filters,
                  publishStatus: e.target.value as PublishStatus | 'all',
                })
              }
              className={selectClass}
            >
              <option value="all">همه وضعیت‌های انتشار</option>
              {PUBLISH_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.meta.label}
                </option>
              ))}
            </select>
          </div>

          {/* Submitter type */}
          <div className="lg:col-span-2">
            <label htmlFor="zohor-comments-filter-submitter" className="sr-only">
              فیلتر نوع ثبت‌کننده
            </label>
            <select
              id="zohor-comments-filter-submitter"
              value={props.filters.submitterType}
              onChange={(e) =>
                props.onChange({
                  ...props.filters,
                  submitterType: e.target.value as SubmitterType | 'all',
                })
              }
              className={selectClass}
            >
              <option value="all">همه ثبت‌کنندگان</option>
              <option value="registered">کاربر دارای حساب</option>
              <option value="guest">مهمان</option>
            </select>
          </div>

          {/* Topic / related subject */}
          <div className="lg:col-span-2">
            <label htmlFor="zohor-comments-filter-topic" className="sr-only">
              فیلتر موضوع مرتبط
            </label>
            <select
              id="zohor-comments-filter-topic"
              value={props.filters.topic}
              onChange={(e) =>
                props.onChange({ ...props.filters, topic: e.target.value })
              }
              className={selectClass}
            >
              <option value="all">همه موضوعات</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search question title, body, submitter */}
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="zohor-questions-search" className="sr-only">
              جست‌وجو در عنوان، متن پرسش و نام نمایشی
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <input
                id="zohor-questions-search"
                type="search"
                value={props.filters.query}
                onChange={(e) =>
                  props.onChange({ ...props.filters, query: e.target.value })
                }
                placeholder="جست‌وجو در عنوان، متن پرسش یا نام ثبت‌کننده..."
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Review status */}
          <div className="lg:col-span-2">
            <label htmlFor="zohor-questions-filter-moderation" className="sr-only">
              فیلتر وضعیت بررسی پرسش
            </label>
            <select
              id="zohor-questions-filter-moderation"
              value={props.filters.moderationStatus}
              onChange={(e) =>
                props.onChange({
                  ...props.filters,
                  moderationStatus: e.target.value as ModerationStatus | 'all',
                })
              }
              className={selectClass}
            >
              <option value="all">همه وضعیت‌های بررسی</option>
              {MODERATION_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.meta.label}
                </option>
              ))}
            </select>
          </div>

          {/* Answer status */}
          <div className="lg:col-span-3">
            <label htmlFor="zohor-questions-filter-answer" className="sr-only">
              فیلتر وضعیت پاسخ پرسش
            </label>
            <select
              id="zohor-questions-filter-answer"
              value={props.filters.answerStatus}
              onChange={(e) =>
                props.onChange({
                  ...props.filters,
                  answerStatus: e.target.value as QuestionAnswerStatus | 'all',
                })
              }
              className={selectClass}
            >
              <option value="all">همه وضعیت‌های پاسخ</option>
              {QUESTION_ANSWER_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.meta.label}
                </option>
              ))}
            </select>
          </div>

          {/* Scientific topic */}
          <div className="lg:col-span-3">
            <label htmlFor="zohor-questions-filter-topic" className="sr-only">
              فیلتر موضوع علمی پرسش
            </label>
            <select
              id="zohor-questions-filter-topic"
              value={props.filters.topic}
              onChange={(e) =>
                props.onChange({ ...props.filters, topic: e.target.value })
              }
              className={selectClass}
            >
              <option value="all">همه موضوعات علمی</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Summary + Sort + Reset Row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
        <div className="zohor-numerals">
          نمایش{' '}
          <span className="font-medium text-zohor-text">
            {formatPersianNumber(props.filteredCount)}
          </span>{' '}
          از{' '}
          <span className="font-medium text-zohor-text">
            {formatPersianNumber(props.totalCount)}
          </span>{' '}
          {props.mode === 'comments' ? 'نظر' : 'پرسش'} · داده آزمایشی (حافظه موقت)
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5">
            <label
              htmlFor={
                props.mode === 'comments'
                  ? 'zohor-comments-sort'
                  : 'zohor-questions-sort'
              }
              className="text-[12px] text-zohor-secondary whitespace-nowrap"
            >
              مرتب‌سازی:
            </label>
            <select
              id={
                props.mode === 'comments'
                  ? 'zohor-comments-sort'
                  : 'zohor-questions-sort'
              }
              value={props.filters.sortBy}
              onChange={(e) => {
                const sortBy = e.target.value as InteractionSortOption;
                if (props.mode === 'comments') {
                  props.onChange({ ...props.filters, sortBy });
                } else {
                  props.onChange({ ...props.filters, sortBy });
                }
              }}
              className="h-8 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="newest">جدیدترین تاریخ ثبت</option>
              <option value="oldest">قدیمی‌ترین تاریخ ثبت</option>
            </select>
          </div>

          {props.hasActiveFilters && (
            <button
              type="button"
              onClick={props.onReset}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-zohor-primary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>پاک‌کردن همه فیلترها</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
