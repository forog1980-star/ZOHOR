import { useState, type FormEvent } from 'react';
import { AlertTriangle, Gavel, MessageSquarePlus } from 'lucide-react';
import { SAMPLE_ADMIN_USERS } from '../../users/sampleUserData';
import { formatPersianNumber } from '../../i18n/fa';
import { formatWorkflowTimestamp, getUserDisplayLabel } from '../metadata';
import type {
  FinalDecisionRecord,
  ResearchWorkflowRecord,
  ScientificDisagreement,
} from '../types';

interface DisagreementPanelProps {
  record: ResearchWorkflowRecord;
  onLogDisagreement: (disagreement: ScientificDisagreement) => void;
  onRecordFinalDecision: (
    disagreementId: string,
    decision: FinalDecisionRecord,
  ) => void;
}

export function DisagreementPanel({
  record,
  onLogDisagreement,
  onRecordFinalDecision,
}: DisagreementPanelProps) {
  const [title, setTitle] = useState('');
  const [raisedByUserId, setRaisedByUserId] = useState('usr-content-04');
  const [positionSummary, setPositionSummary] = useState('');
  const [evidence, setEvidence] = useState('');
  const [disagreementError, setDisagreementError] = useState<string | null>(null);

  const [decisionTargetId, setDecisionTargetId] = useState<string | null>(null);
  const [decidedByUserId, setDecidedByUserId] = useState(
    record.responsibilities.finalDecisionMakerUserId ?? 'usr-super-01',
  );
  const [decisionOutcome, setDecisionOutcome] = useState<
    FinalDecisionRecord['outcome']
  >('scientifically_approved_with_dissent');
  const [decisionSummary, setDecisionSummary] = useState('');
  const [decisionRationale, setDecisionRationale] = useState('');
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const handleCreateDisagreement = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !positionSummary.trim() || !evidence.trim()) {
      setDisagreementError(
        'ثبت عنوان اختلاف، خلاصه دیدگاه و مستندات آن برای مستندسازی اختلاف نظر علمی الزامی است.',
      );
      return;
    }

    const nowLabel = formatWorkflowTimestamp(new Date());
    const newItem: ScientificDisagreement = {
      id: `dis-${record.id}-${record.disagreements.length + 1}`,
      title: title.trim(),
      raisedByUserId,
      createdAtLabel: nowLabel,
      status: 'open',
      positions: [
        {
          id: `pos-${Date.now()}`,
          authorUserId: raisedByUserId,
          createdAtLabel: nowLabel,
          positionSummary: positionSummary.trim(),
          evidence: evidence.trim(),
        },
      ],
      finalDecision: null,
    };

    setDisagreementError(null);
    setTitle('');
    setPositionSummary('');
    setEvidence('');
    onLogDisagreement(newItem);
  };

  const handleSaveDecision = (e: FormEvent, disagreementId: string) => {
    e.preventDefault();
    if (!decisionSummary.trim() || !decisionRationale.trim()) {
      setDecisionError(
        'برای ثبت تصمیم نهایی، وارد کردن خلاصه تصمیم و توضیح مستدل الزامی است.',
      );
      return;
    }

    const decision: FinalDecisionRecord = {
      decidedByUserId,
      decidedAtLabel: formatWorkflowTimestamp(new Date()),
      outcome: decisionOutcome,
      decisionSummary: decisionSummary.trim(),
      rationale: decisionRationale.trim(),
    };

    setDecisionError(null);
    setDecisionTargetId(null);
    setDecisionSummary('');
    setDecisionRationale('');
    onRecordFinalDecision(disagreementId, decision);
  };

  return (
    <section
      aria-label="پنل اختلاف نظر علمی و تصمیم نهایی"
      data-testid="disagreement-panel"
      className="zohor-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle
            className="h-4 w-4"
            style={{ color: 'var(--zohor-status-withdrawn)' }}
            strokeWidth={1.75}
          />
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            مدیریت اختلاف نظر علمی و ثبت تصمیم نهایی
          </h3>
        </div>
        <span
          className="zohor-numerals text-[12px] text-zohor-secondary"
          data-testid="disagreement-count"
        >
          {formatPersianNumber(record.disagreements.length)} پرونده اختلاف ثبت‌شده
        </span>
      </div>

      <p className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2 text-[12px] leading-6 text-zohor-secondary">
        نظر یک ارزیاب به معنای اجماع علمی نیست. تمام دیدگاه‌ها و مستندات
        به‌صورت جداگانه حفظ می‌شوند و هیچ اختلافی با حذف یا بازنویسی نظر قبلی
        پنهان نخواهد شد.
      </p>

      {/* Existing disagreements with full preserved positions */}
      {record.disagreements.length > 0 && (
        <div className="space-y-4">
          {record.disagreements.map((dis) => (
            <article
              key={dis.id}
              data-testid={`disagreement-card-${dis.id}`}
              className="rounded-xl border border-zohor-border bg-zohor-surface p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zohor-border/70 pb-2.5">
                <div>
                  <h4 className="text-[13.5px] font-semibold text-zohor-text">
                    {dis.title}
                  </h4>
                  <div className="mt-0.5 text-[11.5px] text-zohor-secondary">
                    ثبت‌شده توسط {getUserDisplayLabel(dis.raisedByUserId)} ·{' '}
                    <span className="zohor-numerals">{dis.createdAtLabel}</span>
                  </div>
                </div>
                <span
                  className="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    color:
                      dis.status === 'open'
                        ? 'var(--zohor-status-withdrawn)'
                        : 'var(--zohor-status-approved)',
                    borderColor:
                      dis.status === 'open'
                        ? 'color-mix(in srgb, var(--zohor-status-withdrawn) 32%, transparent)'
                        : 'color-mix(in srgb, var(--zohor-status-approved) 32%, transparent)',
                    backgroundColor:
                      dis.status === 'open'
                        ? 'color-mix(in srgb, var(--zohor-status-withdrawn) 8%, transparent)'
                        : 'color-mix(in srgb, var(--zohor-status-approved) 8%, transparent)',
                  }}
                >
                  {dis.status === 'open'
                    ? 'اختلاف باز · نیازمند تصمیم'
                    : 'تصمیم نهایی ثبت‌شده با حفظ سابقه اختلاف'}
                </span>
              </div>

              {/* Separate preserved positions */}
              <div className="space-y-2">
                <div className="text-[12px] font-medium text-zohor-secondary">
                  دیدگاه‌ها و مستندات محفوظ (غیرقابل حذف):
                </div>
                {dis.positions.map((pos) => (
                  <div
                    key={pos.id}
                    className="rounded-lg border border-zohor-border/80 bg-zohor-cream-subtle/50 p-3 text-[12.5px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11.5px] text-zohor-secondary">
                      <span className="font-semibold text-zohor-text">
                        {getUserDisplayLabel(pos.authorUserId)}
                      </span>
                      <span className="zohor-numerals">{pos.createdAtLabel}</span>
                    </div>
                    <p className="mt-1 leading-6 text-zohor-text">
                      {pos.positionSummary}
                    </p>
                    <p className="mt-1 text-[11.5px] text-zohor-secondary">
                      مستندات: {pos.evidence}
                    </p>
                  </div>
                ))}
              </div>

              {/* Final Decision display or form */}
              {dis.finalDecision ? (
                <div
                  data-testid={`final-decision-${dis.id}`}
                  className="rounded-lg border border-zohor-border bg-zohor-cream/55 p-3.5 text-[12.5px] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-zohor-text">
                      تصمیم نهایی ثبت‌شده (با حفظ نظرات مخالف)
                    </span>
                    <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
                      {getUserDisplayLabel(dis.finalDecision.decidedByUserId)} ·{' '}
                      {dis.finalDecision.decidedAtLabel}
                    </span>
                  </div>
                  <p className="font-medium text-zohor-text">
                    {dis.finalDecision.decisionSummary}
                  </p>
                  <p className="text-[12px] leading-6 text-zohor-secondary">
                    توضیح و سابقه استدلال: {dis.finalDecision.rationale}
                  </p>
                </div>
              ) : (
                <div className="border-t border-zohor-border/70 pt-3">
                  {decisionTargetId !== dis.id ? (
                    <button
                      type="button"
                      onClick={() => setDecisionTargetId(dis.id)}
                      data-testid={`open-final-decision-${dis.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                    >
                      <Gavel className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
                      <span>ثبت تصمیم نهایی با حفظ سابقه اختلاف</span>
                    </button>
                  ) : (
                    <form
                      onSubmit={(e) => handleSaveDecision(e, dis.id)}
                      className="space-y-3 rounded-lg border border-zohor-border bg-zohor-cream-subtle/50 p-3.5"
                      data-testid={`final-decision-form-${dis.id}`}
                    >
                      <div className="text-[12.5px] font-semibold text-zohor-text">
                        ثبت تصمیم نهایی مسئول تصمیم‌گیری
                      </div>
                      {decisionError && (
                        <div className="text-[12px]" style={{ color: 'var(--zohor-status-revision)' }}>
                          {decisionError}
                        </div>
                      )}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11.5px] font-medium text-zohor-text">
                            مسئول تصمیم نهایی
                          </label>
                          <select
                            value={decidedByUserId}
                            onChange={(e) => setDecidedByUserId(e.target.value)}
                            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text"
                          >
                            {SAMPLE_ADMIN_USERS.filter((u) => u.status === 'active').map(
                              (u) => (
                                <option key={u.id} value={u.id}>
                                  {u.displayName}
                                </option>
                              ),
                            )}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] font-medium text-zohor-text">
                            نتیجه تصمیم نهایی
                          </label>
                          <select
                            value={decisionOutcome}
                            onChange={(e) =>
                              setDecisionOutcome(
                                e.target.value as FinalDecisionRecord['outcome'],
                              )
                            }
                            data-testid="final-decision-outcome"
                            className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text"
                          >
                            <option value="scientifically_approved_with_dissent">
                              تأیید علمی با ثبت رسمی دیدگاه‌های متفاوت (بدون انتشار خودکار)
                            </option>
                            <option value="needs_further_revision">
                              بازگشت به مرحله نیازمند اصلاح
                            </option>
                            <option value="withdrawn">
                              پس‌گرفتن یا تعلیق علمی رکورد
                            </option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11.5px] font-medium text-zohor-text">
                          خلاصه تصمیم نهایی *
                        </label>
                        <input
                          type="text"
                          value={decisionSummary}
                          onChange={(e) => setDecisionSummary(e.target.value)}
                          data-testid="final-decision-summary"
                          placeholder="مثلاً تأیید مشروط به درج هر دو دیدگاه رجالی در متن"
                          className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11.5px] font-medium text-zohor-text">
                          توضیح و سابقه استدلال *
                        </label>
                        <textarea
                          rows={2}
                          value={decisionRationale}
                          onChange={(e) => setDecisionRationale(e.target.value)}
                          data-testid="final-decision-rationale"
                          placeholder="توضیح مستدل تصمیم با احترام به سابقه نظرات قبلی..."
                          className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] text-zohor-text"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="submit"
                          data-testid="final-decision-submit"
                          className="inline-flex h-8 items-center rounded-lg bg-zohor-primary px-3.5 text-[12px] font-medium text-white hover:bg-zohor-primary-hover"
                        >
                          ثبت تصمیم نهایی
                        </button>
                        <button
                          type="button"
                          onClick={() => setDecisionTargetId(null)}
                          className="inline-flex h-8 items-center rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] text-zohor-text"
                        >
                          انصراف
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Log new disagreement form */}
      <form
        onSubmit={handleCreateDisagreement}
        className="space-y-3 border-t border-zohor-border pt-4"
        data-testid="log-disagreement-form"
      >
        <div className="text-[13px] font-semibold text-zohor-text">
          ثبت اختلاف نظر علمی جدید (بدون حذف نظرات قبلی)
        </div>

        {disagreementError && (
          <div className="text-[12px]" style={{ color: 'var(--zohor-status-revision)' }}>
            {disagreementError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              محور اختلاف علمی *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="disagreement-input-title"
              placeholder="مثلاً اختلاف درباره وثاقت راوی یا دلالت تاریخی متن"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              ثبت‌کننده اختلاف
            </label>
            <select
              value={raisedByUserId}
              onChange={(e) => setRaisedByUserId(e.target.value)}
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
            >
              {SAMPLE_ADMIN_USERS.filter((u) => u.status === 'active').map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              شرح دیدگاه و نقد علمی *
            </label>
            <input
              type="text"
              value={positionSummary}
              onChange={(e) => setPositionSummary(e.target.value)}
              data-testid="disagreement-input-position"
              placeholder="خلاصه نظر علمی مخالف یا جایگزین"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-zohor-text">
              مستندات این دیدگاه *
            </label>
            <input
              type="text"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              data-testid="disagreement-input-evidence"
              placeholder="منبع، صفحه یا دلیل علمی پشتیبان"
              className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            />
          </div>
        </div>

        <button
          type="submit"
          data-testid="disagreement-submit-btn"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-4 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream"
        >
          <MessageSquarePlus className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
          <span>ثبت اختلاف نظر علمی</span>
        </button>
      </form>
    </section>
  );
}
