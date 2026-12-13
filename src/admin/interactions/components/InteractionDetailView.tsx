import { useState } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  EyeOff,
  FileWarning,
  Globe,
  Pencil,
  Star,
  XCircle,
} from 'lucide-react';
import {
  canPublishModeratedItem,
  formatInteractionDateTime,
  SUBMITTER_TYPE_LABELS,
} from '../metadata';
import type {
  CommentItem,
  CommentReplyItem,
  ModerationStatus,
  OfficialReplyStatus,
  PublishStatus,
  QuestionItem,
} from '../types';
import { CommentThread } from './CommentThread';
import {
  ModerationStatusBadge,
  PublishStatusBadge,
  QuestionAnswerStatusBadge,
} from './InteractionStatusBadge';
import { ModerationDialog } from './ModerationDialog';
import { OfficialReplyForm } from './OfficialReplyForm';
import { QuestionForm } from './QuestionForm';

interface CommentDetailProps {
  kind: 'comment';
  comment: CommentItem;
  onBack: () => void;
  onRequestModerateComment: (nextStatus: ModerationStatus) => void;
  onRequestPublishComment: (nextPublish: PublishStatus) => void;
  onRequestModerateReply: (
    reply: CommentReplyItem,
    nextStatus: ModerationStatus,
  ) => void;
  onRequestPublishReply: (
    reply: CommentReplyItem,
    nextPublish: PublishStatus,
  ) => void;
}

interface QuestionDetailProps {
  kind: 'question';
  question: QuestionItem;
  onBack: () => void;
  onRequestModerateQuestion: (nextStatus: ModerationStatus) => void;
  onRequestPublishQuestion: (nextPublish: PublishStatus) => void;
  onToggleFeaturedQuestion: () => void;
  onSaveQuestionMeta: (updates: {
    title: string;
    relatedTopic: string;
    isFeatured: boolean;
    moderationNote: string;
  }) => void;
  onSaveOfficialReplyDraft: (payload: {
    body: string;
    relatedTopic: string;
    internalNote: string;
    nextStatus: Extract<OfficialReplyStatus, 'draft' | 'ready_for_review'>;
  }) => void;
  onRequestChangeOfficialReplyStatus: (nextStatus: OfficialReplyStatus) => void;
}

type InteractionDetailViewProps = CommentDetailProps | QuestionDetailProps;

export function InteractionDetailView(props: InteractionDetailViewProps) {
  const [editingQuestionMeta, setEditingQuestionMeta] = useState(false);
  const [replyDirty, setReplyDirty] = useState(false);
  const [questionMetaDirty, setQuestionMetaDirty] = useState(false);
  const [showUnsavedExitDialog, setShowUnsavedExitDialog] = useState(false);

  const hasUnsavedChanges = replyDirty || questionMetaDirty;

  const handleRequestBack = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedExitDialog(true);
    } else {
      props.onBack();
    }
  };

  if (props.kind === 'comment') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 text-right">
          <div>
            <button
              type="button"
              onClick={props.onBack}
              className="mb-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-secondary transition-colors hover:text-zohor-primary"
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>بازگشت به فهرست نظرات</span>
            </button>
            <h2 className="text-[19px] font-bold text-zohor-text">
              جزئیات نظر و زنجیره پاسخ‌های کاربران
            </h2>
            <p className="mt-0.5 text-[13px] text-zohor-secondary">
              بررسی مستقل وضعیت تأیید و انتشار برای نظر اصلی و هر یک از پاسخ‌های زیرمجموعه
            </p>
          </div>
        </div>

        <CommentThread
          comment={props.comment}
          onRequestModerateComment={props.onRequestModerateComment}
          onRequestPublishComment={props.onRequestPublishComment}
          onRequestModerateReply={props.onRequestModerateReply}
          onRequestPublishReply={props.onRequestPublishReply}
        />
      </div>
    );
  }

  const { question } = props;
  const canPublishQuestion = canPublishModeratedItem(question.moderationStatus);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 text-right">
        <div>
          <button
            type="button"
            data-testid="question-detail-back"
            onClick={handleRequestBack}
            className="mb-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-secondary transition-colors hover:text-zohor-primary"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>بازگشت به فهرست پرسش‌ها</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[19px] font-bold text-zohor-text">
              جزئیات پرسش و پاسخ رسمی ZOHOR
            </h2>
            {question.isFeatured && (
              <span
                data-testid="question-featured-label"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5D5BF] bg-[#FAF5EC] px-2 py-0.5 text-[11px] font-medium text-[#7A5934]"
              >
                <Star className="h-3 w-3 fill-[#9A7440] text-[#9A7440]" />
                <span>پرسش منتخب</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="question-toggle-featured"
            onClick={props.onToggleFeaturedQuestion}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-2 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
          >
            <Star
              className={`h-3.5 w-3.5 ${
                question.isFeatured
                  ? 'fill-[#9A7440] text-[#9A7440]'
                  : 'text-zohor-secondary'
              }`}
              strokeWidth={1.75}
            />
            <span>
              {question.isFeatured ? 'حذف از منتخب' : 'انتخاب به‌عنوان منتخب'}
            </span>
          </button>

          {!editingQuestionMeta && (
            <button
              type="button"
              data-testid="question-open-edit"
              onClick={() => setEditingQuestionMeta(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-2 text-[12px] font-medium text-zohor-primary transition-colors hover:bg-zohor-cream-subtle"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>ویرایش مشخصات پرسش</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Card */}
      <section
        aria-label="متن کامل پرسش کاربر"
        data-testid="question-detail-card"
        className="zohor-card p-5 text-right space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zohor-border pb-3.5">
          <div>
            <h3 className="text-[16px] font-bold leading-snug text-zohor-text">
              {question.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
              <span className="font-medium text-zohor-text">
                {question.authorDisplayName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{SUBMITTER_TYPE_LABELS[question.submitterType]}</span>
              <span aria-hidden="true">·</span>
              <span>موضوع علمی: {question.relatedTopic}</span>
              <span aria-hidden="true">·</span>
              <span className="zohor-numerals">
                {formatInteractionDateTime(question.createdAt)}
              </span>
              {question.isSampleData && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>داده آزمایشی</span>
                </>
              )}
            </div>
          </div>

          <div
            data-testid="question-statuses"
            className="flex flex-wrap items-center gap-1.5"
          >
            <ModerationStatusBadge status={question.moderationStatus} />
            <QuestionAnswerStatusBadge status={question.answerStatus} />
            <PublishStatusBadge status={question.publishStatus} />
          </div>
        </div>

        <p className="text-[14px] leading-8 text-zohor-text">{question.body}</p>

        {question.moderationNote && (
          <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/50 px-3.5 py-2.5 text-[12px] text-zohor-secondary">
            <span className="font-medium text-zohor-text">یادداشت داخلی بررسی:</span>{' '}
            {question.moderationNote}
          </div>
        )}

        {editingQuestionMeta && (
          <QuestionForm
            question={question}
            onSave={(updates) => {
              props.onSaveQuestionMeta(updates);
              setEditingQuestionMeta(false);
            }}
            onCancel={() => setEditingQuestionMeta(false)}
            onDirtyChange={setQuestionMetaDirty}
          />
        )}

        {/* Question Moderation & Publication Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="question-action-approve"
              disabled={question.moderationStatus === 'approved'}
              onClick={() => props.onRequestModerateQuestion('approved')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CCE0D3] bg-[#EEF4F0] px-3 py-1.5 text-[12px] font-medium text-[#2F5B42] transition-colors hover:bg-[#E1EFE6] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>تأیید پرسش</span>
            </button>

            <button
              type="button"
              data-testid="question-action-revision"
              disabled={question.moderationStatus === 'needs_revision'}
              onClick={() => props.onRequestModerateQuestion('needs_revision')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5D5BF] bg-[#FAF5EC] px-3 py-1.5 text-[12px] font-medium text-[#7A5934] transition-colors hover:bg-[#F3E9D8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FileWarning className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>نیازمند اصلاح</span>
            </button>

            <button
              type="button"
              data-testid="question-action-reject"
              disabled={question.moderationStatus === 'rejected'}
              onClick={() => props.onRequestModerateQuestion('rejected')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-1.5 text-[12px] font-medium text-[#8C4539] transition-colors hover:bg-[#F4E1DC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>رد پرسش</span>
            </button>

            <button
              type="button"
              data-testid="question-action-archive"
              disabled={question.moderationStatus === 'archived'}
              onClick={() => props.onRequestModerateQuestion('archived')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>بایگانی</span>
            </button>
          </div>

          <div>
            {question.publishStatus === 'published' ? (
              <button
                type="button"
                data-testid="question-action-unpublish"
                onClick={() => props.onRequestPublishQuestion('unpublished')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
              >
                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>لغو انتشار پرسش</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="question-action-publish"
                disabled={!canPublishQuestion}
                title={
                  canPublishQuestion
                    ? 'انتشار دستی پرسش تأییدشده'
                    : 'ابتدا باید وضعیت بررسی پرسش تأیید شود'
                }
                onClick={() => props.onRequestPublishQuestion('published')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-zohor-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>انتشار پرسش</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Official ZOHOR Reply Composer & Approval Workflow */}
      <OfficialReplyForm
        question={question}
        onSaveDraft={props.onSaveOfficialReplyDraft}
        onRequestChangeReplyStatus={props.onRequestChangeOfficialReplyStatus}
        onDirtyChange={setReplyDirty}
      />

      {/* Unsaved Changes Exit Guard */}
      <ModerationDialog
        open={showUnsavedExitDialog}
        title="خروج بدون ذخیره تغییرات؟"
        description="تغییراتی در پاسخ رسمی یا مشخصات پرسش وارد کرده‌اید که هنوز ذخیره نشده‌اند. در صورت بازگشت به فهرست، این تغییرات از بین خواهند رفت."
        confirmLabel="خروج بدون ذخیره"
        cancelLabel="ادامه ویرایش"
        tone="warning"
        onConfirm={() => {
          setShowUnsavedExitDialog(false);
          props.onBack();
        }}
        onCancel={() => setShowUnsavedExitDialog(false)}
      />
    </div>
  );
}
