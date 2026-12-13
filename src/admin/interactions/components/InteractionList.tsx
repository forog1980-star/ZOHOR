import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  MessageSquareOff,
  RotateCcw,
  Star,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  formatInteractionDateTime,
  SUBMITTER_TYPE_LABELS,
} from '../metadata';
import type { CommentItem, QuestionItem } from '../types';
import {
  ModerationStatusBadge,
  PublishStatusBadge,
  QuestionAnswerStatusBadge,
} from './InteractionStatusBadge';

interface CommentsListProps {
  mode: 'comments';
  items: CommentItem[];
  page: number;
  totalPages: number;
  totalFilteredCount: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onSelectComment: (comment: CommentItem) => void;
  onRequestArchiveComment: (comment: CommentItem) => void;
  onResetFilters: () => void;
}

interface QuestionsListProps {
  mode: 'questions';
  items: QuestionItem[];
  page: number;
  totalPages: number;
  totalFilteredCount: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onSelectQuestion: (question: QuestionItem) => void;
  onToggleFeaturedQuestion: (question: QuestionItem) => void;
  onRequestArchiveQuestion: (question: QuestionItem) => void;
  onResetFilters: () => void;
}

type InteractionListProps = CommentsListProps | QuestionsListProps;

export function InteractionList(props: InteractionListProps) {
  if (props.items.length === 0) {
    return (
      <section
        aria-label="فهرست خالی است"
        className="zohor-card flex flex-col items-center justify-center px-6 py-12 text-center"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zohor-cream-subtle text-zohor-primary">
          <MessageSquareOff className="h-5 w-5" strokeWidth={1.65} />
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-zohor-text">
          {props.mode === 'comments'
            ? 'هیچ نظری با فیلترهای انتخاب‌شده یافت نشد'
            : 'هیچ پرسشی با فیلترهای انتخاب‌شده یافت نشد'}
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-zohor-secondary">
          برای مشاهده همه رکوردهای آزمایشی، عبارت جست‌وجو یا فیلترهای انتخاب‌شده را پاک کنید.
        </p>
        {props.hasActiveFilters && (
          <button
            type="button"
            onClick={props.onResetFilters}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12.5px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>پاک‌کردن همه فیلترها</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label={
        props.mode === 'comments'
          ? 'فهرست یکپارچه نظرات و پاسخ‌های کاربران'
          : 'فهرست پرسش‌های کاربران'
      }
      className="zohor-card overflow-hidden"
    >
      {props.mode === 'comments' ? (
        <>
          {/* Comments Desktop Table (xl+) */}
          <div
            className="hidden xl:block overflow-x-auto"
            data-testid="comments-desktop-table-wrap"
          >
            <table className="w-full table-fixed border-collapse text-right">
              <thead>
                <tr className="border-b border-zohor-border bg-zohor-cream-subtle/60 text-[12px] font-medium text-zohor-secondary">
                  <th scope="col" className="py-3 pr-4 pl-2.5 font-medium">
                    متن نظر و مطلب مرتبط
                  </th>
                  <th scope="col" className="w-[152px] py-3 px-2.5 font-medium">
                    ثبت‌کننده
                  </th>
                  <th scope="col" className="w-[144px] py-3 px-2.5 font-medium">
                    تاریخ و پاسخ‌ها
                  </th>
                  <th scope="col" className="w-[126px] py-3 px-2.5 font-medium">
                    وضعیت بررسی
                  </th>
                  <th scope="col" className="w-[116px] py-3 px-2.5 font-medium">
                    وضعیت انتشار
                  </th>
                  <th
                    scope="col"
                    className="w-[126px] py-3 pr-2 pl-4 text-left font-medium"
                  >
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zohor-border/75 text-[13px]">
                {props.items.map((comment) => {
                  const pendingRepliesCount = comment.replies.filter(
                    (r) => r.moderationStatus === 'pending_review',
                  ).length;

                  return (
                    <tr
                      key={comment.id}
                      data-comment-id={comment.id}
                      className="transition-colors duration-150 hover:bg-zohor-cream-subtle/35"
                    >
                      <td className="py-3.5 pr-4 pl-2.5 align-top">
                        <button
                          type="button"
                          onClick={() => props.onSelectComment(comment)}
                          className="block w-full text-right"
                        >
                          <p className="line-clamp-2 text-[13px] font-medium leading-relaxed text-zohor-text transition-colors hover:text-zohor-primary">
                            {comment.body}
                          </p>
                        </button>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
                          <span className="truncate font-medium text-zohor-text/80">
                            {comment.relatedContentTitle}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{comment.relatedTopic}</span>
                          {comment.isSampleData && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>داده آزمایشی</span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-2.5 align-top">
                        <div className="truncate text-[12.5px] font-medium text-zohor-text">
                          {comment.authorDisplayName}
                        </div>
                        <div className="mt-0.5 text-[11px] text-zohor-secondary">
                          {SUBMITTER_TYPE_LABELS[comment.submitterType]}
                        </div>
                      </td>

                      <td className="py-3.5 px-2.5 align-top">
                        <div className="zohor-numerals whitespace-nowrap text-[11.5px] text-zohor-text">
                          {formatInteractionDateTime(comment.createdAt)}
                        </div>
                        <div className="zohor-numerals mt-1 inline-flex items-center gap-1 text-[11px] text-zohor-secondary">
                          <MessageCircle className="h-3 w-3" strokeWidth={1.75} />
                          <span>
                            {formatPersianNumber(comment.replies.length)} پاسخ
                          </span>
                          {pendingRepliesCount > 0 && (
                            <span className="text-[#4B6382]">
                              ({formatPersianNumber(pendingRepliesCount)} منتظر)
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-2.5 align-top">
                        <ModerationStatusBadge status={comment.moderationStatus} />
                      </td>

                      <td className="py-3.5 px-2.5 align-top">
                        <PublishStatusBadge status={comment.publishStatus} />
                      </td>

                      <td className="py-3.5 pr-2 pl-4 align-top">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => props.onSelectComment(comment)}
                            title="مشاهده و بررسی نظر و پاسخ‌ها"
                            aria-label={`مشاهده و بررسی نظر ${comment.authorDisplayName}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[11.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
                          >
                            <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
                            <span>بررسی</span>
                          </button>
                          {comment.moderationStatus !== 'archived' && (
                            <button
                              type="button"
                              onClick={() =>
                                props.onRequestArchiveComment(comment)
                              }
                              title="بایگانی نظر"
                              aria-label={`بایگانی نظر ${comment.authorDisplayName}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zohor-secondary transition-colors hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-text"
                            >
                              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Comments Tablet & Mobile Cards (< xl) */}
          <div className="divide-y divide-zohor-border/80 xl:hidden">
            {props.items.map((comment) => (
              <article
                key={comment.id}
                data-comment-card-id={comment.id}
                className="space-y-3 p-4 text-right"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ModerationStatusBadge status={comment.moderationStatus} />
                    <PublishStatusBadge status={comment.publishStatus} />
                  </div>
                  <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
                    {formatInteractionDateTime(comment.createdAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => props.onSelectComment(comment)}
                  className="block w-full text-right text-[13.5px] font-medium leading-relaxed text-zohor-text hover:text-zohor-primary"
                >
                  {comment.body}
                </button>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-zohor-secondary">
                  <span className="font-medium text-zohor-text">
                    {comment.authorDisplayName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{SUBMITTER_TYPE_LABELS[comment.submitterType]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{comment.relatedTopic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="zohor-numerals">
                    {formatPersianNumber(comment.replies.length)} پاسخ
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => props.onSelectComment(comment)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
                    <span>مشاهده و بررسی</span>
                  </button>
                  {comment.moderationStatus !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => props.onRequestArchiveComment(comment)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>بایگانی</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Questions Desktop Table (xl+) */}
          <div
            className="hidden xl:block overflow-x-auto"
            data-testid="questions-desktop-table-wrap"
          >
            <table className="w-full table-fixed border-collapse text-right">
              <thead>
                <tr className="border-b border-zohor-border bg-zohor-cream-subtle/60 text-[12px] font-medium text-zohor-secondary">
                  <th scope="col" className="py-3 pr-4 pl-2.5 font-medium">
                    عنوان پرسش و موضوع علمی
                  </th>
                  <th scope="col" className="w-[144px] py-3 px-2.5 font-medium">
                    ثبت‌کننده و تاریخ
                  </th>
                  <th scope="col" className="w-[126px] py-3 px-2.5 font-medium">
                    وضعیت بررسی
                  </th>
                  <th scope="col" className="w-[138px] py-3 px-2.5 font-medium">
                    وضعیت پاسخ
                  </th>
                  <th scope="col" className="w-[112px] py-3 px-2.5 font-medium">
                    وضعیت انتشار
                  </th>
                  <th
                    scope="col"
                    className="w-[150px] py-3 pr-2 pl-4 text-left font-medium"
                  >
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zohor-border/75 text-[13px]">
                {props.items.map((question) => (
                  <tr
                    key={question.id}
                    data-question-id={question.id}
                    className="transition-colors duration-150 hover:bg-zohor-cream-subtle/35"
                  >
                    <td className="py-3.5 pr-4 pl-2.5 align-top">
                      <button
                        type="button"
                        onClick={() => props.onSelectQuestion(question)}
                        className="block w-full text-right"
                      >
                        <div className="flex items-start gap-1.5">
                          {question.isFeatured && (
                            <Star
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-[#9A7440] text-[#9A7440]"
                              aria-label="پرسش منتخب"
                            />
                          )}
                          <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-zohor-text transition-colors hover:text-zohor-primary">
                            {question.title}
                          </span>
                        </div>
                      </button>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
                        <span>{question.relatedTopic}</span>
                        {question.isFeatured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#7A5934]">
                              منتخب
                            </span>
                          </>
                        )}
                        {question.isSampleData && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>داده آزمایشی</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-2.5 align-top">
                      <div className="truncate text-[12.5px] font-medium text-zohor-text">
                        {question.authorDisplayName}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zohor-secondary">
                        {SUBMITTER_TYPE_LABELS[question.submitterType]}
                      </div>
                      <div className="zohor-numerals mt-1 whitespace-nowrap text-[11px] text-zohor-secondary">
                        {formatInteractionDateTime(question.createdAt)}
                      </div>
                    </td>

                    <td className="py-3.5 px-2.5 align-top">
                      <ModerationStatusBadge status={question.moderationStatus} />
                    </td>

                    <td className="py-3.5 px-2.5 align-top">
                      <QuestionAnswerStatusBadge status={question.answerStatus} />
                    </td>

                    <td className="py-3.5 px-2.5 align-top">
                      <PublishStatusBadge status={question.publishStatus} />
                    </td>

                    <td className="py-3.5 pr-2 pl-4 align-top">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => props.onSelectQuestion(question)}
                          title="مشاهده جزئیات و پاسخ رسمی"
                          aria-label={`مشاهده پرسش ${question.title}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[11.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
                        >
                          <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
                          <span>جزئیات</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => props.onToggleFeaturedQuestion(question)}
                          title={
                            question.isFeatured
                              ? 'حذف از پرسش‌های منتخب'
                              : 'علامت‌گذاری به‌عنوان پرسش منتخب'
                          }
                          aria-label={
                            question.isFeatured
                              ? `حذف از منتخب: ${question.title}`
                              : `انتخاب به‌عنوان منتخب: ${question.title}`
                          }
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-zohor-border hover:bg-zohor-surface ${
                            question.isFeatured
                              ? 'text-[#9A7440]'
                              : 'text-zohor-secondary hover:text-[#9A7440]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              question.isFeatured ? 'fill-[#9A7440]' : ''
                            }`}
                            strokeWidth={1.75}
                          />
                        </button>
                        {question.moderationStatus !== 'archived' && (
                          <button
                            type="button"
                            onClick={() =>
                              props.onRequestArchiveQuestion(question)
                            }
                            title="بایگانی پرسش"
                            aria-label={`بایگانی پرسش ${question.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zohor-secondary transition-colors hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-text"
                          >
                            <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Questions Tablet & Mobile Cards (< xl) */}
          <div className="divide-y divide-zohor-border/80 xl:hidden">
            {props.items.map((question) => (
              <article
                key={question.id}
                data-question-card-id={question.id}
                className="space-y-3 p-4 text-right"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ModerationStatusBadge status={question.moderationStatus} />
                    <QuestionAnswerStatusBadge status={question.answerStatus} />
                    <PublishStatusBadge status={question.publishStatus} />
                  </div>
                  <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
                    {formatInteractionDateTime(question.createdAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => props.onSelectQuestion(question)}
                  className="block w-full text-right"
                >
                  <div className="flex items-start gap-1.5">
                    {question.isFeatured && (
                      <Star className="mt-0.5 h-4 w-4 shrink-0 fill-[#9A7440] text-[#9A7440]" />
                    )}
                    <h3 className="text-[14px] font-semibold leading-snug text-zohor-text hover:text-zohor-primary">
                      {question.title}
                    </h3>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-zohor-secondary">
                  <span className="font-medium text-zohor-text">
                    {question.authorDisplayName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{SUBMITTER_TYPE_LABELS[question.submitterType]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{question.relatedTopic}</span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => props.onSelectQuestion(question)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    <Eye className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
                    <span>مشاهده و پاسخ رسمی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onToggleFeaturedQuestion(question)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        question.isFeatured
                          ? 'fill-[#9A7440] text-[#9A7440]'
                          : 'text-zohor-secondary'
                      }`}
                      strokeWidth={1.75}
                    />
                    <span>{question.isFeatured ? 'منتخب' : 'انتخاب به‌عنوان منتخب'}</span>
                  </button>
                  {question.moderationStatus !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => props.onRequestArchiveQuestion(question)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>بایگانی</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border bg-zohor-cream-subtle/40 px-4 py-3 text-[12px] text-zohor-secondary">
        <div className="zohor-numerals">
          صفحه{' '}
          <span className="font-semibold text-zohor-text">
            {formatPersianNumber(props.page)}
          </span>{' '}
          از{' '}
          <span className="font-semibold text-zohor-text">
            {formatPersianNumber(props.totalPages)}
          </span>{' '}
          (مجموع {formatPersianNumber(props.totalFilteredCount)}{' '}
          {props.mode === 'comments' ? 'نظر' : 'پرسش'})
        </div>

        <nav
          aria-label="صفحه‌بندی فهرست تعاملات"
          className="inline-flex items-center gap-1.5"
        >
          <button
            type="button"
            disabled={props.page <= 1}
            onClick={() => props.onPageChange(props.page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>قبلی</span>
          </button>
          <button
            type="button"
            disabled={props.page >= props.totalPages}
            onClick={() => props.onPageChange(props.page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 py-1.5 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>بعدی</span>
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </nav>
      </div>
    </section>
  );
}
