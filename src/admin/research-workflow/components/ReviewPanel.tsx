import { useState, type FormEvent } from 'react';
import { ClipboardCheck, PlusCircle } from 'lucide-react';
import { SAMPLE_ADMIN_USERS } from '../../users/sampleUserData';
import { formatPersianNumber } from '../../i18n/fa';
import {
  EPISTEMIC_CLASSIFICATION_MAP,
  EPISTEMIC_CLASSIFICATIONS,
  formatWorkflowTimestamp,
  getUserDisplayLabel,
  WORKFLOW_RECORD_TYPE_MAP,
} from '../metadata';
import type {
  EpistemicClassification,
  ResearchWorkflowRecord,
  ScientificEvaluationEntry,
} from '../types';

interface ReviewPanelProps {
  record: ResearchWorkflowRecord;
  onAddInitialEvaluation: (entry: ScientificEvaluationEntry) => void;
}

export function ReviewPanel({
  record,
  onAddInitialEvaluation,
}: ReviewPanelProps) {
  const typeMeta = WORKFLOW_RECORD_TYPE_MAP[record.recordType];
  const initialEvaluations = record.evaluations.filter(
    (e) => e.kind === 'initial_evaluation',
  );

  const [evaluatorUserId, setEvaluatorUserId] = useState(
    record.responsibilities.initialEvaluatorUserId ?? 'usr-content-03',
  );
  const [epistemicLayer, setEpistemicLayer] =
    useState<EpistemicClassification>('scholarly_evaluation');
  const [chainEvaluation, setChainEvaluation] = useState('');
  const [textEvaluation, setTextEvaluation] = useState('');
  const [sourceEvaluation, setSourceEvaluation] = useState('');
  const [historicalContextEvaluation, setHistoricalContextEvaluation] =
    useState('');
  const [evaluationBasis, setEvaluationBasis] = useState('');
  const [evidenceAndCitations, setEvidenceAndCitations] = useState('');
  const [evaluatorOpinion, setEvaluatorOpinion] = useState('');
  const [recommendation, setRecommendation] = useState<
    'approve' | 'needs_revision' | 'flag_disagreement'
  >('approve');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sourceEvaluation.trim() || !evaluationBasis.trim() || !evaluatorOpinion.trim()) {
      setError(
        'تکمیل ارزیابی منبع، مبنای ارزیابی و نظر ارزیاب برای ثبت ارزیابی علمی الزامی است.',
      );
      return;
    }

    const now = new Date();
    const nextVersion = record.evaluations.length + 1;
    const entry: ScientificEvaluationEntry = {
      id: `ev-${record.id}-${nextVersion}`,
      version: nextVersion,
      kind: 'initial_evaluation',
      evaluatorUserId,
      evaluatedAt: now.toISOString(),
      evaluatedAtLabel: formatWorkflowTimestamp(now),
      epistemicLayer,
      chainEvaluation: chainEvaluation.trim(),
      textEvaluation: textEvaluation.trim(),
      sourceEvaluation: sourceEvaluation.trim(),
      historicalContextEvaluation: historicalContextEvaluation.trim(),
      evaluationBasis: evaluationBasis.trim(),
      evidenceAndCitations: evidenceAndCitations.trim(),
      evaluatorOpinion: evaluatorOpinion.trim(),
      recommendation,
    };

    setError(null);
    setChainEvaluation('');
    setTextEvaluation('');
    setSourceEvaluation('');
    setHistoricalContextEvaluation('');
    setEvaluationBasis('');
    setEvidenceAndCitations('');
    setEvaluatorOpinion('');
    onAddInitialEvaluation(entry);
  };

  return (
    <section
      aria-label="پنل ارزیابی علمی اولیه"
      data-testid="review-panel"
      className="zohor-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            ارزیابی علمی اولیه (متناسب با نوع «{typeMeta.label}»)
          </h3>
        </div>
        <span className="zohor-numerals text-[12px] text-zohor-secondary">
          {formatPersianNumber(initialEvaluations.length)} نسخه ثبت‌شده
        </span>
      </div>

      <p className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2 text-[12px] leading-6 text-zohor-secondary">
        تفکیک لایه‌های معرفتی الزامی است: باور دینی، متن منبع، ارزیابی علمی،
        تفسیر پژوهشگر و ادعای عمومی نباید در یک طبقه ادغام شوند.
      </p>

      {/* Existing Initial Evaluations (immutable history) */}
      {initialEvaluations.length > 0 && (
        <div className="space-y-3">
          {initialEvaluations.map((ev) => (
            <article
              key={ev.id}
              className="rounded-lg border border-zohor-border bg-zohor-surface p-4 space-y-2.5 text-[12.5px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border/70 pb-2">
                <div className="font-semibold text-zohor-text">
                  نسخه {formatPersianNumber(ev.version)} ·{' '}
                  {getUserDisplayLabel(ev.evaluatorUserId)}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-zohor-secondary">
                  <span>
                    لایه: {EPISTEMIC_CLASSIFICATION_MAP[ev.epistemicLayer].label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="zohor-numerals">{ev.evaluatedAtLabel}</span>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ev.chainEvaluation && (
                  <div>
                    <dt className="text-[11.5px] text-zohor-secondary">ارزیابی سند</dt>
                    <dd className="mt-0.5 leading-6 text-zohor-text">{ev.chainEvaluation}</dd>
                  </div>
                )}
                {ev.textEvaluation && (
                  <div>
                    <dt className="text-[11.5px] text-zohor-secondary">ارزیابی متن</dt>
                    <dd className="mt-0.5 leading-6 text-zohor-text">{ev.textEvaluation}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[11.5px] text-zohor-secondary">ارزیابی منبع</dt>
                  <dd className="mt-0.5 leading-6 text-zohor-text">{ev.sourceEvaluation}</dd>
                </div>
                {ev.historicalContextEvaluation && (
                  <div>
                    <dt className="text-[11.5px] text-zohor-secondary">ارزیابی زمینه تاریخی</dt>
                    <dd className="mt-0.5 leading-6 text-zohor-text">
                      {ev.historicalContextEvaluation}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[11.5px] text-zohor-secondary">مبنای ارزیابی</dt>
                  <dd className="mt-0.5 leading-6 text-zohor-text">{ev.evaluationBasis}</dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zohor-secondary">مستندات ارزیابی</dt>
                  <dd className="mt-0.5 leading-6 text-zohor-text">
                    {ev.evidenceAndCitations || '—'}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-zohor-border/70 pt-2">
                <span className="text-[11.5px] text-zohor-secondary">نظر ارزیاب: </span>
                <span className="font-medium text-zohor-text">{ev.evaluatorOpinion}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add new initial evaluation form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 border-t border-zohor-border pt-4"
        data-testid="initial-review-form"
      >
        <div className="text-[13px] font-semibold text-zohor-text">
          ثبت نسخه جدید ارزیابی علمی اولیه
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border px-3 py-2 text-[12px]"
            style={{
              color: 'var(--zohor-status-revision)',
              borderColor: 'color-mix(in srgb, var(--zohor-status-revision) 35%, transparent)',
              backgroundColor: 'color-mix(in srgb, var(--zohor-status-revision) 7%, white)',
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              ارزیاب اولیه
            </label>
            <select
              value={evaluatorUserId}
              onChange={(e) => setEvaluatorUserId(e.target.value)}
              data-testid="initial-review-evaluator"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              {SAMPLE_ADMIN_USERS.filter((u) => u.status === 'active').map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              طبقه معرفتی گزاره
            </label>
            <select
              value={epistemicLayer}
              onChange={(e) =>
                setEpistemicLayer(e.target.value as EpistemicClassification)
              }
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              {EPISTEMIC_CLASSIFICATIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              پیشنهاد نتیجه ارزیابی
            </label>
            <select
              value={recommendation}
              onChange={(e) =>
                setRecommendation(
                  e.target.value as 'approve' | 'needs_revision' | 'flag_disagreement',
                )
              }
              data-testid="initial-review-recommendation"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              <option value="approve">آماده مرحله بعدی (تأیید اولیه)</option>
              <option value="needs_revision">درخواست اصلاح</option>
              <option value="flag_disagreement">ارجاع به اختلاف نظر علمی</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {typeMeta.requiresChainEvaluation && (
            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                ارزیابی سند
              </label>
              <textarea
                rows={2}
                value={chainEvaluation}
                onChange={(e) => setChainEvaluation(e.target.value)}
                data-testid="initial-review-chain"
                placeholder="بررسی راویان، طرق نقل و وضعیت رجالی..."
                className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
              />
            </div>
          )}

          {typeMeta.requiresTextEvaluation && (
            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                ارزیابی متن
              </label>
              <textarea
                rows={2}
                value={textEvaluation}
                onChange={(e) => setTextEvaluation(e.target.value)}
                data-testid="initial-review-text"
                placeholder="مقابله نسخه‌ای، دقت ترجمه و تفکیک متن از تفسیر..."
                className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              ارزیابی منبع <span className="text-zohor-primary">*</span>
            </label>
            <textarea
              rows={2}
              value={sourceEvaluation}
              onChange={(e) => setSourceEvaluation(e.target.value)}
              data-testid="initial-review-source"
              placeholder="اعتبار کتاب‌شناختی منبع و تطبیق با کتابخانه منابع..."
              className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
            />
          </div>

          {typeMeta.requiresHistoricalEvaluation && (
            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                ارزیابی زمینه تاریخی
              </label>
              <textarea
                rows={2}
                value={historicalContextEvaluation}
                onChange={(e) => setHistoricalContextEvaluation(e.target.value)}
                placeholder="شرایط تاریخی، دوره تدوین و قرائن محیطی..."
                className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              مبنای ارزیابی <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={evaluationBasis}
              onChange={(e) => setEvaluationBasis(e.target.value)}
              data-testid="initial-review-basis"
              placeholder="مثلاً معیار نقد رجالی و تطبیق منابع متقدم"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              مستندات ارزیابی
            </label>
            <input
              type="text"
              value={evidenceAndCitations}
              onChange={(e) => setEvidenceAndCitations(e.target.value)}
              data-testid="initial-review-evidence"
              placeholder="ارجاع به جلد، صفحه، شناسه منبع یا سند پشتیبان"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12px] font-medium text-zohor-text">
            نظر ارزیاب <span className="text-zohor-primary">*</span>
          </label>
          <textarea
            rows={2}
            value={evaluatorOpinion}
            onChange={(e) => setEvaluatorOpinion(e.target.value)}
            data-testid="initial-review-opinion"
            placeholder="جمع‌بندی صریح ارزیاب اولیه یا موارد نیازمند اصلاح..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
          />
        </div>

        <button
          type="submit"
          data-testid="initial-review-submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>ثبت ارزیابی علمی اولیه</span>
        </button>
      </form>
    </section>
  );
}
