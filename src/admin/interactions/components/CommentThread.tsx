import {
  Archive,
  Check,
  CornerDownLeft,
  EyeOff,
  FileWarning,
  Globe,
  Info,
  XCircle,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  canPublishModeratedItem,
  formatInteractionDateTime,
  isReplyPubliclyVisible,
  SUBMITTER_TYPE_LABELS,
} from '../metadata';
import type {
  CommentItem,
  CommentReplyItem,
  ModerationStatus,
  PublishStatus,
} from '../types';
import {
  ModerationStatusBadge,
  PublishStatusBadge,
} from './InteractionStatusBadge';

interface CommentThreadProps {
  comment: CommentItem;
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

export function CommentThread({
  comment,
  onRequestModerateComment,
  onRequestPublishComment,
  onRequestModerateReply,
  onRequestPublishReply,
}: CommentThreadProps) {
  const canPublishParent = canPublishModeratedItem(comment.moderationStatus);

  return (
    <div className="space-y-5">
      {/* Parent Comment Card */}
      <section
        aria-label="متن نظر اصلی و عملیات بررسی"
        data-testid="parent-comment-card"
        className="zohor-card p-5 text-right space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zohor-border pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
              <span className="font-semibold text-zohor-text">
                {comment.authorDisplayName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{SUBMITTER_TYPE_LABELS[comment.submitterType]}</span>
              <span aria-hidden="true">·</span>
              <span className="zohor-numerals">
                {formatInteractionDateTime(comment.createdAt)}
              </span>
              {comment.isSampleData && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>داده آزمایشی</span>
                </>
              )}
            </div>
            <div className="mt-1 text-[12px] text-zohor-secondary">
              مطلب مرتبط:{' '}
              <span className="font-medium text-zohor-text">
                {comment.relatedContentTitle}
              </span>{' '}
              ({comment.relatedTopic})
            </div>
          </div>

          <div
            data-testid="parent-comment-statuses"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-[11px] text-zohor-secondary">بررسی:</span>
            <ModerationStatusBadge status={comment.moderationStatus} />
            <span className="text-[11px] text-zohor-secondary mr-1">انتشار:</span>
            <PublishStatusBadge status={comment.publishStatus} />
          </div>
        </div>

        <p className="text-[14px] leading-8 text-zohor-text">{comment.body}</p>

        {comment.moderationNote && (
          <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/50 px-3.5 py-2.5 text-[12px] text-zohor-secondary">
            <span className="font-medium text-zohor-text">یادداشت داخلی بررسی:</span>{' '}
            {comment.moderationNote}
          </div>
        )}

        {/* Independent Parent Comment Moderation & Publish Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="comment-action-approve"
              disabled={comment.moderationStatus === 'approved'}
              onClick={() => onRequestModerateComment('approved')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CCE0D3] bg-[#EEF4F0] px-3 py-1.5 text-[12px] font-medium text-[#2F5B42] transition-colors hover:bg-[#E1EFE6] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>تأیید بررسی</span>
            </button>

            <button
              type="button"
              data-testid="comment-action-needs-revision"
              disabled={comment.moderationStatus === 'needs_revision'}
              onClick={() => onRequestModerateComment('needs_revision')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5D5BF] bg-[#FAF5EC] px-3 py-1.5 text-[12px] font-medium text-[#7A5934] transition-colors hover:bg-[#F3E9D8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FileWarning className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>نیازمند اصلاح</span>
            </button>

            <button
              type="button"
              data-testid="comment-action-reject"
              disabled={comment.moderationStatus === 'rejected'}
              onClick={() => onRequestModerateComment('rejected')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-1.5 text-[12px] font-medium text-[#8C4539] transition-colors hover:bg-[#F4E1DC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>رد نظر</span>
            </button>

            <button
              type="button"
              data-testid="comment-action-archive"
              disabled={comment.moderationStatus === 'archived'}
              onClick={() => onRequestModerateComment('archived')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>بایگانی</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {comment.publishStatus === 'published' ? (
              <button
                type="button"
                data-testid="comment-action-unpublish"
                onClick={() => onRequestPublishComment('unpublished')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 py-1.5 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
              >
                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>لغو انتشار</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="comment-action-publish"
                disabled={!canPublishParent}
                title={
                  canPublishParent
                    ? 'انتشار دستی نظر تأییدشده'
                    : 'ابتدا باید وضعیت بررسی نظر به «تأییدشده» تغییر یابد'
                }
                onClick={() => onRequestPublishComment('published')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-zohor-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>انتشار نظر</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Independence Rule Guidance */}
      <div className="flex items-start gap-2 rounded-xl border border-zohor-border bg-zohor-cream-subtle/55 px-4 py-3 text-right text-[12px] text-zohor-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
        <span>
          پاسخ‌های زیرمجموعه به‌صورت سلسله‌مراتبی زیر نظر اصلی نمایش داده می‌شوند اما وضعیت بررسی و انتشار هر پاسخ کاملاً مستقل است؛ تأیید یا انتشار نظر اصلی باعث تأیید یا انتشار خودکار پاسخ‌های آن نمی‌شود.
        </span>
      </div>

      {/* Hierarchical Replies Section */}
      <section aria-label="زنجیره پاسخ‌های کاربران" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="zohor-numerals text-[14px] font-semibold text-zohor-text">
            پاسخ‌های ثبت‌شده زیر این نظر ({formatPersianNumber(comment.replies.length)})
          </h3>
        </div>

        {comment.replies.length === 0 ? (
          <div className="zohor-card px-5 py-8 text-center text-[13px] text-zohor-secondary">
            هنوز پاسخی برای این نظر ثبت نشده است.
          </div>
        ) : (
          <div className="space-y-3 pr-4 sm:pr-7">
            {comment.replies.map((reply) => {
              const publiclyVisible = isReplyPubliclyVisible(reply);
              const canPublishReply = canPublishModeratedItem(
                reply.moderationStatus,
              );

              return (
                <article
                  key={reply.id}
                  data-reply-id={reply.id}
                  className="zohor-card p-4 text-right space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zohor-border/80 pb-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
                      <CornerDownLeft
                        className="h-3.5 w-3.5 text-zohor-primary"
                        strokeWidth={1.75}
                      />
                      <span className="font-semibold text-zohor-text">
                        {reply.authorDisplayName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SUBMITTER_TYPE_LABELS[reply.submitterType]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="zohor-numerals">
                        {formatInteractionDateTime(reply.createdAt)}
                      </span>
                    </div>

                    <div
                      data-testid={`reply-statuses-${reply.id}`}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <ModerationStatusBadge status={reply.moderationStatus} />
                      <PublishStatusBadge status={reply.publishStatus} />
                    </div>
                  </div>

                  <p className="text-[13.5px] leading-7 text-zohor-text">
                    {reply.body}
                  </p>

                  {/* Explicit Public Thread Visibility Indicator */}
                  <div
                    data-testid={`reply-visibility-${reply.id}`}
                    className={`rounded-lg border px-3 py-1.5 text-[11.5px] ${
                      publiclyVisible
                        ? 'border-[#CCE0D3] bg-[#EEF4F0] text-[#2F5B42]'
                        : 'border-zohor-border bg-zohor-cream-subtle/50 text-zohor-secondary'
                    }`}
                  >
                    {publiclyVisible
                      ? 'وضعیت در گفت‌وگوی عمومی: قابل نمایش (تأیید و منتشر شده)'
                      : reply.moderationStatus === 'rejected'
                        ? 'وضعیت در گفت‌وگوی عمومی: مخفی — پاسخ ردشده هرگز در گفت‌وگوی عمومی نمایش داده نمی‌شود.'
                        : 'وضعیت در گفت‌وگوی عمومی: مخفی — پاسخ تا زمان تأیید و انتشار دستی در سایت عمومی نمایش داده نمی‌شود.'}
                  </div>

                  {reply.moderationNote && (
                    <div className="text-[11.5px] text-zohor-secondary">
                      <span className="font-medium text-zohor-text">یادداشت بررسی:</span>{' '}
                      {reply.moderationNote}
                    </div>
                  )}

                  {/* Independent Reply Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/75 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`reply-approve-${reply.id}`}
                        disabled={reply.moderationStatus === 'approved'}
                        onClick={() => onRequestModerateReply(reply, 'approved')}
                        className="inline-flex items-center gap-1 rounded-md border border-[#CCE0D3] bg-[#EEF4F0] px-2.5 py-1 text-[11.5px] font-medium text-[#2F5B42] transition-colors hover:bg-[#E1EFE6] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Check className="h-3 w-3" strokeWidth={1.85} />
                        <span>تأیید پاسخ</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`reply-revision-${reply.id}`}
                        disabled={reply.moderationStatus === 'needs_revision'}
                        onClick={() =>
                          onRequestModerateReply(reply, 'needs_revision')
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[#E5D5BF] bg-[#FAF5EC] px-2.5 py-1 text-[11.5px] font-medium text-[#7A5934] transition-colors hover:bg-[#F3E9D8] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <FileWarning className="h-3 w-3" strokeWidth={1.75} />
                        <span>نیازمند اصلاح</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`reply-reject-${reply.id}`}
                        disabled={reply.moderationStatus === 'rejected'}
                        onClick={() => onRequestModerateReply(reply, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E8CFC9] bg-[#FAF0ED] px-2.5 py-1 text-[11.5px] font-medium text-[#8C4539] transition-colors hover:bg-[#F4E1DC] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <XCircle className="h-3 w-3" strokeWidth={1.75} />
                        <span>رد پاسخ</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`reply-archive-${reply.id}`}
                        disabled={reply.moderationStatus === 'archived'}
                        onClick={() => onRequestModerateReply(reply, 'archived')}
                        className="inline-flex items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 py-1 text-[11.5px] font-medium text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Archive className="h-3 w-3" strokeWidth={1.75} />
                        <span>بایگانی</span>
                      </button>
                    </div>

                    <div>
                      {reply.publishStatus === 'published' ? (
                        <button
                          type="button"
                          data-testid={`reply-unpublish-${reply.id}`}
                          onClick={() =>
                            onRequestPublishReply(reply, 'unpublished')
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2.5 py-1 text-[11.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                        >
                          <EyeOff className="h-3 w-3" strokeWidth={1.75} />
                          <span>لغو انتشار</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid={`reply-publish-${reply.id}`}
                          disabled={!canPublishReply}
                          title={
                            canPublishReply
                              ? 'انتشار دستی پاسخ تأییدشده'
                              : 'پاسخ تأییدنشده قابل انتشار نیست'
                          }
                          onClick={() =>
                            onRequestPublishReply(reply, 'published')
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-zohor-primary px-3 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-zohor-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Globe className="h-3 w-3" strokeWidth={1.75} />
                          <span>انتشار پاسخ</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
