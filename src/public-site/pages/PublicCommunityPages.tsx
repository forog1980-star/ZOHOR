import { useState, type FormEvent } from 'react';
import { Check, MessageSquareText, Scale, Send, ShieldAlert } from 'lucide-react';
import type { SubmitterType } from '../../admin/interactions/types';
import {
  isCommentPubliclyVisible,
  isCommentReplyPubliclyVisible,
  isOfficialReplyPubliclyVisible,
  isQuestionPubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';
import {
  CLAIM_STATUS_LABELS,
  type ClaimVerificationStatus,
} from '../data/sampleClaimsData';

interface PageNavProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicClaimsPage({ onNavigateHash }: PageNavProps) {
  const { claims } = useZohorDemoStore();
  const [statusFilter, setStatusFilter] = useState<
    ClaimVerificationStatus | 'all'
  >('all');

  const filtered = claims.filter(
    (c) => statusFilter === 'all' || c.status === statusFilter,
  );

  return (
    <div className="space-y-7" data-testid="public-claims-page">
      <header className="space-y-3 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Scale className="h-4 w-4" />
          <span>راستی‌آزمایی و نقد مستند</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          بررسی ادعاها و شایعات
        </h1>
        <p className="max-w-3xl text-[13.5px] leading-7 text-zohor-secondary">
          در این بخش، ادعاهای رایج حوزه مهدویت بدون شتاب‌زدگی و با تکیه بر
          منابع اولیه و شفافیت در اختلاف دیدگاه‌ها بررسی می‌شوند. تمامی پرونده‌های
          زیر نمونه آزمایشی رابط کاربری هستند.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-[12px] font-medium ${
              statusFilter === 'all'
                ? 'bg-zohor-primary text-white'
                : 'border border-zohor-border bg-zohor-surface text-zohor-text'
            }`}
          >
            همه وضعیت‌ها
          </button>
          {(
            Object.entries(CLAIM_STATUS_LABELS) as Array<
              [ClaimVerificationStatus, string]
            >
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-medium ${
                statusFilter === key
                  ? 'bg-zohor-primary text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-4">
        {filtered.map((claim) => (
          <article
            key={claim.id}
            className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="rounded-md border border-zohor-border bg-zohor-cream px-2.5 py-1 font-semibold text-zohor-text">
                وضعیت ارزیابی: {CLAIM_STATUS_LABELS[claim.status]}
              </span>
              <button
                type="button"
                onClick={() =>
                  onNavigateHash(`#site/topics/${claim.relatedTopicId}`)
                }
                className="text-zohor-primary hover:underline"
              >
                موضوع مرتبط: {claim.relatedTopicLabel}
              </button>
            </div>

            <h2 className="text-[17.5px] font-semibold text-zohor-text">
              {claim.claimTitle}
            </h2>
            <p className="text-[13.5px] leading-7 text-zohor-secondary">
              {claim.claimSummary}
            </p>

            <div className="rounded-xl border border-zohor-border bg-zohor-bg p-4 space-y-2 text-[13px]">
              <div className="font-semibold text-zohor-text">
                نتیجه بررسی مستند:
              </div>
              <p className="leading-7 text-zohor-text/90">
                {claim.findingsSummary}
              </p>
              <div className="text-[12px] text-zohor-secondary">
                روش ارزیابی: {claim.methodologyNote}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-3 text-[12px] text-zohor-secondary">
              <div>منابع بررسی‌شده: {claim.checkedSources.join('، ')}</div>
              <div className="zohor-numerals">
                آخرین بازبینی: {claim.lastReviewedLabel}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PublicDiscussionsPage() {
  const {
    questions,
    comments,
    topics,
    submitPublicQuestion,
    submitPublicComment,
  } = useZohorDemoStore();

  const [submitMode, setSubmitMode] = useState<'question' | 'comment'>(
    'question',
  );
  const [submitterType, setSubmitterType] = useState<SubmitterType>('guest');
  const [authorName, setAuthorName] = useState('');
  const [topicName, setTopicName] = useState('مبانی مهدویت');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  // Strictly show ONLY approved & published entries publicly!
  const publishedQuestions = questions.filter(isQuestionPubliclyVisible);
  const publishedComments = comments.filter(isCommentPubliclyVisible);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitMode === 'question' && !title.trim()) {
      setError('برای ثبت پرسش، وارد کردن عنوان پرسش الزامی است.');
      return;
    }
    if (body.trim().length < 8) {
      setError('متن ارسالی باید حداقل ۸ کاراکتر باشد.');
      return;
    }

    const displayName =
      submitterType === 'registered'
        ? authorName.trim() || 'کاربر دارای حساب نمایشی'
        : authorName.trim() || 'کاربر مهمان';

    if (submitMode === 'question') {
      submitPublicQuestion({
        title,
        body,
        authorDisplayName: displayName,
        submitterType,
        relatedTopic: topicName,
      });
      setPendingNotice(
        'پرسش شما با موفقیت در صف «در انتظار بررسی تحریریه» ثبت شد و بدون تأیید مدیر منتشر نخواهد شد.',
      );
    } else {
      submitPublicComment({
        body,
        authorDisplayName: displayName,
        submitterType,
        relatedContentTitle: 'گفت‌وگوی عمومی دانش‌نامه',
        relatedTopic: topicName,
      });
      setPendingNotice(
        'نظر شما در وضعیت «در انتظار بررسی» ثبت شد و تا پیش از تأیید تحریریه در بخش عمومی نمایش داده نمی‌شود.',
      );
    }

    setError(null);
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-8" data-testid="public-discussions-page">
      <header className="space-y-2 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <MessageSquareText className="h-4 w-4" />
          <span>تعامل علمی با تحریریه</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          گفت‌وگو و پرسش‌های کاربران
        </h1>
        <p className="max-w-3xl text-[13.5px] leading-7 text-zohor-secondary">
          پرسش‌های تأییدشده همراه با پاسخ رسمی ZOHOR و دیدگاه‌های تاییدشده
          خوانندگان. تمامی ارسال‌های جدید پیش از نمایش عمومی در صف بررسی تحریریه
          قرار می‌گیرند.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Approved & Published Q&A + Comments */}
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4">
            <h2 className="text-[17px] font-semibold text-zohor-text">
              پرسش‌های منتشرشده با پاسخ رسمی ZOHOR ({publishedQuestions.length})
            </h2>
            <div className="space-y-4" data-testid="public-published-questions">
              {publishedQuestions.map((q) => (
                <article
                  key={q.id}
                  className="rounded-2xl border border-zohor-border bg-zohor-surface p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-zohor-secondary">
                    <span className="font-medium text-zohor-primary">
                      {q.relatedTopic}
                    </span>
                    <span>
                      پرسشگر: {q.authorDisplayName} · {q.createdAt}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-zohor-text">
                    {q.title}
                  </h3>
                  <p className="text-[13px] leading-7 text-zohor-secondary">
                    {q.body}
                  </p>
                  {isOfficialReplyPubliclyVisible(q) && q.officialReply && (
                    <div className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/70 p-4 space-y-1.5">
                      <div className="text-[12px] font-semibold text-zohor-primary">
                        پاسخ رسمی تحریریه ZOHOR
                      </div>
                      <p className="text-[13px] leading-7 text-zohor-text">
                        {q.officialReply.body}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold text-zohor-text">
              دیدگاه‌های تأییدشده خوانندگان ({publishedComments.length})
            </h2>
            <div className="space-y-3" data-testid="public-published-comments">
              {publishedComments.map((c) => {
                const visibleReplies = c.replies.filter(
                  isCommentReplyPubliclyVisible,
                );
                return (
                  <article
                    key={c.id}
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-zohor-secondary">
                      <span className="font-medium text-zohor-text">
                        {c.authorDisplayName}
                      </span>
                      <span>
                        {c.relatedTopic} · {c.createdAt}
                      </span>
                    </div>
                    <p className="text-[13px] leading-7 text-zohor-text/90">
                      {c.body}
                    </p>
                    {visibleReplies.length > 0 && (
                      <div className="space-y-2 border-r-2 border-zohor-border pr-3 pt-1">
                        {visibleReplies.map((rep) => (
                          <div
                            key={rep.id}
                            className="rounded-lg bg-zohor-bg px-3 py-2 text-[12.5px] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] text-zohor-secondary">
                              <span className="font-medium text-zohor-text">
                                {rep.authorDisplayName}
                              </span>
                              <span>{rep.createdAt}</span>
                            </div>
                            <p className="leading-6 text-zohor-text/90">
                              {rep.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Interactive Submission Form (Guest or Demo Account -> strictly pending_review) */}
        <aside className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            data-testid="public-discussion-form"
            className="sticky top-28 rounded-2xl border border-zohor-border bg-zohor-surface p-6 space-y-4"
          >
            <h2 className="text-[16px] font-semibold text-zohor-text">
              ارسال پرسش یا دیدگاه جدید
            </h2>

            <div className="flex items-start gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2.5 text-[12px] leading-6 text-zohor-secondary">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" />
              <span>
                تمامی پرسش‌ها و نظرات ارسالی در وضعیت{' '}
                <strong className="text-zohor-text">در انتظار بررسی</strong>{' '}
                ذخیره می‌شوند و بدون تأیید تحریریه منتشر نمی‌گردند.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                data-testid="public-discussion-error"
                className="rounded-lg border border-zohor-border bg-zohor-cream px-3 py-2 text-[12.5px] font-medium text-zohor-text"
              >
                {error}
              </div>
            )}

            {pendingNotice && (
              <div
                role="status"
                data-testid="public-discussion-pending-notice"
                className="flex items-start gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2.5 text-[12.5px] text-zohor-text"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" />
                <span>{pendingNotice}</span>
              </div>
            )}

            {/* Type Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubmitMode('question')}
                className={`h-9 rounded-lg text-[12.5px] font-medium ${
                  submitMode === 'question'
                    ? 'bg-zohor-primary text-white'
                    : 'border border-zohor-border bg-zohor-bg text-zohor-text'
                }`}
              >
                ثبت پرسش علمی
              </button>
              <button
                type="button"
                onClick={() => setSubmitMode('comment')}
                className={`h-9 rounded-lg text-[12.5px] font-medium ${
                  submitMode === 'comment'
                    ? 'bg-zohor-primary text-white'
                    : 'border border-zohor-border bg-zohor-bg text-zohor-text'
                }`}
              >
                ثبت دیدگاه
              </button>
            </div>

            {/* Guest vs Demo Account */}
            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                نحوه ارسال
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitterType('guest')}
                  className={`h-9 rounded-lg border text-[12px] ${
                    submitterType === 'guest'
                      ? 'border-zohor-primary bg-zohor-cream-subtle font-medium text-zohor-primary'
                      : 'border-zohor-border bg-zohor-surface text-zohor-secondary'
                  }`}
                >
                  ارسال به‌عنوان مهمان
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitterType('registered')}
                  className={`h-9 rounded-lg border text-[12px] ${
                    submitterType === 'registered'
                      ? 'border-zohor-primary bg-zohor-cream-subtle font-medium text-zohor-primary'
                      : 'border-zohor-border bg-zohor-surface text-zohor-secondary'
                  }`}
                >
                  حساب نمایشی کاربر
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                نام نمایشی (اختیاری)
              </label>
              <input
                type="text"
                data-testid="public-discussion-name"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={
                  submitterType === 'guest' ? 'کاربر مهمان' : 'نام کاربری نمایشی'
                }
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-bg px-3 text-[13px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                موضوع مرتبط
              </label>
              <select
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-bg px-3 text-[13px]"
              >
                {topics
                  .filter(isTopicPubliclyVisible)
                  .map((t) => (
                    <option key={t.id} value={t.persianTitle}>
                      {t.persianTitle}
                    </option>
                  ))}
              </select>
            </div>

            {submitMode === 'question' && (
              <div>
                <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                  عنوان پرسش *
                </label>
                <input
                  type="text"
                  data-testid="public-discussion-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="خلاصه پرسش خود را بنویسید..."
                  className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-bg px-3 text-[13px]"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                متن {submitMode === 'question' ? 'پرسش' : 'دیدگاه'} *
              </label>
              <textarea
                rows={4}
                data-testid="public-discussion-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="متن خود را با رعایت ادب علمی بنویسید..."
                className="w-full rounded-lg border border-zohor-border bg-zohor-bg p-3 text-[13px] leading-6"
              />
            </div>

            <button
              type="submit"
              data-testid="public-discussion-submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <Send className="h-4 w-4" />
              <span>ارسال برای بررسی تحریریه</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
