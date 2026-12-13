import { useState, type FormEvent } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { SAMPLE_ADMIN_USERS } from '../../users/sampleUserData';
import { formatPersianNumber } from '../../i18n/fa';
import {
  formatWorkflowTimestamp,
  getUserDisplayLabel,
} from '../metadata';
import { validateIndependentReviewerAssignment } from '../workflowTransitions';
import type {
  ResearchWorkflowRecord,
  ScientificEvaluationEntry,
} from '../types';

interface IndependentReviewPanelProps {
  record: ResearchWorkflowRecord;
  onAddIndependentReview: (entry: ScientificEvaluationEntry) => void;
}

export function IndependentReviewPanel({
  record,
  onAddIndependentReview,
}: IndependentReviewPanelProps) {
  const independentReviews = record.evaluations.filter(
    (e) => e.kind === 'independent_review',
  );

  const [reviewerUserId, setReviewerUserId] = useState(
    record.responsibilities.independentReviewerUserId ?? 'usr-content-04',
  );
  const [sourceEvaluation, setSourceEvaluation] = useState('');
  const [evaluationBasis, setEvaluationBasis] = useState('');
  const [evidenceAndCitations, setEvidenceAndCitations] = useState('');
  const [evaluatorOpinion, setEvaluatorOpinion] = useState('');
  const [recommendation, setRecommendation] = useState<
    'approve' | 'needs_revision' | 'flag_disagreement'
  >('approve');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const separationCheck = validateIndependentReviewerAssignment(
      record,
      reviewerUserId,
    );
    if (!separationCheck.valid) {
      setError(separationCheck.error ?? 'نقض قاعده تفکیک بازبین مستقل.');
      return;
    }

    if (!sourceEvaluation.trim() || !evaluationBasis.trim() || !evaluatorOpinion.trim()) {
      setError(
        'برای ثبت بازبینی مستقل، تکمیل ارزیابی منبع، مبنای ارزیابی و نظر بازبین الزامی است.',
      );
      return;
    }

    const now = new Date();
    const nextVersion = record.evaluations.length + 1;
    const entry: ScientificEvaluationEntry = {
      id: `ev-${record.id}-${nextVersion}`,
      version: nextVersion,
      kind: 'independent_review',
      evaluatorUserId: reviewerUserId,
      evaluatedAt: now.toISOString(),
      evaluatedAtLabel: formatWorkflowTimestamp(now),
      epistemicLayer: 'scholarly_evaluation',
      chainEvaluation: '',
      textEvaluation: '',
      sourceEvaluation: sourceEvaluation.trim(),
      historicalContextEvaluation: '',
      evaluationBasis: evaluationBasis.trim(),
      evidenceAndCitations: evidenceAndCitations.trim(),
      evaluatorOpinion: evaluatorOpinion.trim(),
      recommendation,
    };

    setError(null);
    setSourceEvaluation('');
    setEvaluationBasis('');
    setEvidenceAndCitations('');
    setEvaluatorOpinion('');
    onAddIndependentReview(entry);
  };

  return (
    <section
      aria-label="پنل بازبینی مستقل علمی"
      data-testid="independent-review-panel"
      className="zohor-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            بازبینی مستقل علمی (تفکیک الزامی از ثبت‌کننده و ارزیاب اولیه)
          </h3>
        </div>
        <span className="zohor-numerals text-[12px] text-zohor-secondary">
          {formatPersianNumber(independentReviews.length)} بازبینی مستقل ثبت‌شده
        </span>
      </div>

      <p className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2 text-[12px] leading-6 text-zohor-secondary">
        <strong className="font-medium text-zohor-text">قانون تفکیک مسئولیت:</strong>{' '}
        ثبت‌کننده ({getUserDisplayLabel(record.responsibilities.submitterUserId)}) و
        ارزیاب اولیه ({getUserDisplayLabel(record.responsibilities.initialEvaluatorUserId)})
        نمی‌توانند به‌عنوان بازبین مستقل این پرونده ثبت شوند.
      </p>

      {independentReviews.length > 0 && (
        <div className="space-y-3">
          {independentReviews.map((ev) => (
            <article
              key={ev.id}
              className="rounded-lg border border-zohor-border bg-zohor-surface p-4 space-y-2 text-[12.5px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border/70 pb-2">
                <span className="font-semibold text-zohor-text">
                  بازبینی مستقل · نسخه {formatPersianNumber(ev.version)} ·{' '}
                  {getUserDisplayLabel(ev.evaluatorUserId)}
                </span>
                <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
                  {ev.evaluatedAtLabel}
                </span>
              </div>
              <p className="text-zohor-text leading-6">
                <span className="text-zohor-secondary">ارزیابی منبع: </span>
                {ev.sourceEvaluation}
              </p>
              <p className="text-zohor-text leading-6">
                <span className="text-zohor-secondary">مبنا و مستندات: </span>
                {ev.evaluationBasis}
                {ev.evidenceAndCitations ? ` — ${ev.evidenceAndCitations}` : ''}
              </p>
              <p className="font-medium text-zohor-text leading-6">
                <span className="font-normal text-zohor-secondary">نظر بازبین مستقل: </span>
                {ev.evaluatorOpinion}
              </p>
            </article>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 border-t border-zohor-border pt-4"
        data-testid="independent-review-form"
      >
        <div className="text-[13px] font-semibold text-zohor-text">
          ثبت بازبینی مستقل جدید
        </div>

        {error && (
          <div
            role="alert"
            data-testid="independent-review-error"
            className="rounded-lg border px-3 py-2 text-[12px] font-medium"
            style={{
              color: 'var(--zohor-status-revision)',
              borderColor: 'color-mix(in srgb, var(--zohor-status-revision) 38%, transparent)',
              backgroundColor: 'color-mix(in srgb, var(--zohor-status-revision) 8%, white)',
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              بازبین مستقل (شخصی متفاوت از ثبت‌کننده و ارزیاب اولیه)
            </label>
            <select
              value={reviewerUserId}
              onChange={(e) => {
                setReviewerUserId(e.target.value);
                setError(null);
              }}
              data-testid="independent-review-user"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              {SAMPLE_ADMIN_USERS.filter((u) => u.status === 'active').map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                  {u.id === record.responsibilities.submitterUserId
                    ? ' (ثبت‌کننده — غیرمجاز برای بازبینی مستقل)'
                    : u.id === record.responsibilities.initialEvaluatorUserId
                      ? ' (ارزیاب اولیه — غیرمجاز برای بازبینی مستقل)'
                      : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              نتیجه پیشنهادی بازبین مستقل
            </label>
            <select
              value={recommendation}
              onChange={(e) =>
                setRecommendation(
                  e.target.value as 'approve' | 'needs_revision' | 'flag_disagreement',
                )
              }
              data-testid="independent-review-recommendation"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              <option value="approve">پیشنهاد تأیید علمی (بدون انتشار خودکار)</option>
              <option value="needs_revision">بازگشت برای اصلاح</option>
              <option value="flag_disagreement">ثبت اختلاف نظر علمی</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              ارزیابی مستقل منبع و متن <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={sourceEvaluation}
              onChange={(e) => setSourceEvaluation(e.target.value)}
              data-testid="independent-review-source"
              placeholder="بررسی مستقل دقت استنادها و تفکیک متن از تفسیر"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              مبنای ارزیابی <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={evaluationBasis}
              onChange={(e) => setEvaluationBasis(e.target.value)}
              data-testid="independent-review-basis"
              placeholder="معیار علمی بازبینی مستقل"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              مستندات پشتیبان
            </label>
            <input
              type="text"
              value={evidenceAndCitations}
              onChange={(e) => setEvidenceAndCitations(e.target.value)}
              placeholder="شماره صفحه، منبع تطبیقی یا مستند رجالی"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              نظر مستقل بازبین <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={evaluatorOpinion}
              onChange={(e) => setEvaluatorOpinion(e.target.value)}
              data-testid="independent-review-opinion"
              placeholder="جمع‌بندی مستقل بازبین دوم..."
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>
        </div>

        <button
          type="submit"
          data-testid="independent-review-submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>ثبت بازبینی مستقل علمی</span>
        </button>
      </form>
    </section>
  );
}
