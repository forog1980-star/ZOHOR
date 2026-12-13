import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  FileEdit,
  Globe,
  Lock,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  formatInteractionDateTime,
  INTERACTION_TOPICS,
} from '../metadata';
import type { OfficialReplyRecord, OfficialReplyStatus, QuestionItem } from '../types';
import { OfficialReplyStatusBadge } from './InteractionStatusBadge';

interface OfficialReplyFormProps {
  question: QuestionItem;
  onSaveDraft: (payload: {
    body: string;
    relatedTopic: string;
    internalNote: string;
    nextStatus: Extract<OfficialReplyStatus, 'draft' | 'ready_for_review'>;
  }) => void;
  onRequestChangeReplyStatus: (nextStatus: OfficialReplyStatus) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

const inputClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export function OfficialReplyForm({
  question,
  onSaveDraft,
  onRequestChangeReplyStatus,
  onDirtyChange,
}: OfficialReplyFormProps) {
  const existingReply: OfficialReplyRecord | null = question.officialReply;

  const [body, setBody] = useState(existingReply?.body ?? '');
  const [relatedTopic, setRelatedTopic] = useState(
    existingReply?.relatedTopic ?? question.relatedTopic,
  );
  const [internalNote, setInternalNote] = useState(
    existingReply?.internalNote ?? '',
  );
  const [bodyError, setBodyError] = useState<string | null>(null);

  // Keep form synced when switching to another question or after a save updates existingReply
  useEffect(() => {
    setBody(existingReply?.body ?? '');
    setRelatedTopic(existingReply?.relatedTopic ?? question.relatedTopic);
    setInternalNote(existingReply?.internalNote ?? '');
    setBodyError(null);
  }, [
    question.id,
    existingReply?.id,
    existingReply?.body,
    existingReply?.relatedTopic,
    existingReply?.internalNote,
    question.relatedTopic,
  ]);

  const isLockedAfterApproval =
    existingReply?.status === 'approved' ||
    existingReply?.status === 'published';

  const isDirty =
    !isLockedAfterApproval &&
    (body !== (existingReply?.body ?? '') ||
      relatedTopic !== (existingReply?.relatedTopic ?? question.relatedTopic) ||
      internalNote !== (existingReply?.internalNote ?? ''));

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const validateAndSave = (
    nextStatus: Extract<OfficialReplyStatus, 'draft' | 'ready_for_review'>,
  ) => {
    if (!body.trim()) {
      setBodyError('وارد کردن متن پاسخ رسمی الزامی است.');
      return;
    }
    setBodyError(null);
    onSaveDraft({
      body: body.trim(),
      relatedTopic,
      internalNote: internalNote.trim(),
      nextStatus,
    });
  };

  const canPublishReply =
    existingReply?.status === 'approved' &&
    question.moderationStatus === 'approved';

  return (
    <section
      aria-label="پاسخ رسمی ZOHOR"
      data-testid="official-reply-section"
      className="zohor-card border border-zohor-border-strong/80 bg-[#FDFBF8] p-5 text-right space-y-4"
    >
      {/* Distinct Official Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zohor-border pb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-bold text-zohor-text">
              پاسخ رسمی ZOHOR
            </h3>
            <span className="rounded bg-zohor-cream px-2 py-0.5 text-[11px] font-medium text-zohor-primary">
              متمایز از دیدگاه کاربران
            </span>
          </div>
          <p className="mt-1 text-[12px] text-zohor-secondary">
            پاسخ رسمی ابتدا در وضعیت «پیش‌نویس» ذخیره می‌شود، به‌صورت خودکار منتشر یا برای کاربر ارسال نمی‌گردد و پیش از انتشار نیازمند تأیید انسانی است.
          </p>
        </div>

        <div
          data-testid="official-reply-status-wrap"
          className="flex items-center gap-2"
        >
          <span className="text-[11.5px] text-zohor-secondary">وضعیت پاسخ:</span>
          {existingReply ? (
            <OfficialReplyStatusBadge status={existingReply.status} />
          ) : (
            <span className="rounded-md border border-[#DDD6CC] bg-[#F3F0EB] px-2 py-0.5 text-[11px] font-medium text-zohor-secondary">
              ثبت نشده
            </span>
          )}
        </div>
      </div>

      {/* No Auto-Publish / No Auto-Send Policy Banner */}
      <div className="flex items-start gap-2 rounded-lg border border-[#E5D5BF] bg-[#FAF5EC] px-3.5 py-2.5 text-[12px] text-[#6B5340]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span>
          ذخیره پاسخ پیشنهادی هیچ‌گونه انتشار عمومی یا ارسال خودکار پیام به کاربر انجام نمی‌دهد. چرخه انتشار: پیش‌نویس ← آماده بررسی انسانی ← تأیید انسانی ← انتشار دستی.
        </span>
      </div>

      {/* Existing Reply Metadata */}
      {existingReply && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-zohor-secondary">
          <span>تنظیم‌کننده: {existingReply.authorRoleLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="zohor-numerals">
            تاریخ ثبت آزمایشی: {formatInteractionDateTime(existingReply.createdAt)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="zohor-numerals">
            آخرین ویرایش: {formatInteractionDateTime(existingReply.updatedAt)}
          </span>
        </div>
      )}

      {/* Editor Fields */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="zohor-official-reply-body"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            متن پاسخ رسمی <span className="text-[#8C4539]">*</span>
          </label>
          <textarea
            id="zohor-official-reply-body"
            rows={5}
            disabled={isLockedAfterApproval}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (bodyError) setBodyError(null);
            }}
            placeholder="متن پاسخ پژوهشی و مستند ZOHOR را برای این پرسش بنویسید..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-7 text-zohor-text placeholder:text-zohor-secondary/75 transition-colors focus:border-zohor-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-zohor-cream-subtle/60"
          />
          {bodyError && (
            <p
              role="alert"
              data-testid="official-reply-error-body"
              className="mt-1 text-[12px] font-medium text-[#8C4539]"
            >
              {bodyError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="zohor-official-reply-topic"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              موضوع مرتبط پاسخ
            </label>
            <select
              id="zohor-official-reply-topic"
              disabled={isLockedAfterApproval}
              value={relatedTopic}
              onChange={(e) => setRelatedTopic(e.target.value)}
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-zohor-cream-subtle/60`}
            >
              {INTERACTION_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="zohor-official-reply-internal-note"
              className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-text"
            >
              <Lock className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.75} />
              <span>توضیحات داخلی مدیر (غیرقابل انتشار)</span>
            </label>
            <input
              id="zohor-official-reply-internal-note"
              type="text"
              disabled={isLockedAfterApproval}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="ارجاع منبع یا یادداشت داخلی جهت بازبینی شورای علمی..."
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-zohor-cream-subtle/60`}
            />
          </div>
        </div>
      </div>

      {/* Workflow Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zohor-border pt-4">
        {!isLockedAfterApproval ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="official-reply-save-draft"
              onClick={() => validateAndSave('draft')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border-strong bg-zohor-cream-subtle px-3.5 py-2 text-[12.5px] font-medium text-zohor-primary transition-colors hover:bg-zohor-cream"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>
                {existingReply
                  ? 'ذخیره اصلاحات پیش‌نویس'
                  : 'ثبت پیش‌نویس پاسخ رسمی'}
              </span>
            </button>

            <button
              type="button"
              data-testid="official-reply-submit-review"
              onClick={() => validateAndSave('ready_for_review')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-zohor-primary-hover"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>ارسال برای بررسی انسانی</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-testid="official-reply-reopen-draft"
            onClick={() => onRequestChangeReplyStatus('draft')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
          >
            <FileEdit className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
            <span>بازگرداندن به پیش‌نویس برای اصلاح</span>
          </button>
        )}

        {/* Human Approval & Manual Publication Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {existingReply?.status === 'ready_for_review' && (
            <button
              type="button"
              data-testid="official-reply-approve"
              onClick={() => onRequestChangeReplyStatus('approved')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CCE0D3] bg-[#EEF4F0] px-3.5 py-2 text-[12.5px] font-medium text-[#2F5B42] transition-colors hover:bg-[#E1EFE6]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>تأیید انسانی پاسخ رسمی</span>
            </button>
          )}

          {existingReply?.status === 'approved' && (
            <button
              type="button"
              data-testid="official-reply-publish"
              disabled={!canPublishReply}
              title={
                canPublishReply
                  ? 'انتشار دستی پاسخ رسمی تأییدشده'
                  : 'برای انتشار پاسخ رسمی، ابتدا باید وضعیت بررسی پرسش نیز «تأییدشده» باشد'
              }
              onClick={() => onRequestChangeReplyStatus('published')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F5B42] px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#254935] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Globe className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>انتشار پاسخ رسمی</span>
            </button>
          )}

          {existingReply?.status === 'published' && (
            <button
              type="button"
              data-testid="official-reply-unpublish"
              onClick={() => onRequestChangeReplyStatus('approved')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
            >
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>لغو انتشار پاسخ</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
