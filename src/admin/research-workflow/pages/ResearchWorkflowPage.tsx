import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';
import { WorkflowCreateForm } from '../components/WorkflowCreateForm';
import { WorkflowDashboard } from '../components/WorkflowDashboard';
import { WorkflowDetailView } from '../components/WorkflowDetailView';
import { WorkflowFilters } from '../components/WorkflowFilters';
import { WorkflowList } from '../components/WorkflowList';
import {
  formatWorkflowTimestamp,
  WORKFLOW_STAGE_MAP,
} from '../metadata';
import { SAMPLE_WORKFLOW_RECORDS } from '../sampleWorkflowData';
import type {
  AuditEventKind,
  FinalDecisionRecord,
  ResearchWorkflowRecord,
  ScientificDisagreement,
  ScientificEvaluationEntry,
  WorkflowFilterState,
  WorkflowStage,
} from '../types';
import {
  deriveDecoupledStates,
  validateIndependentReviewerAssignment,
  validateStageTransition,
} from '../workflowTransitions';

type ViewMode = 'list' | 'detail' | 'create';

const INITIAL_FILTERS: WorkflowFilterState = {
  query: '',
  recordType: 'all',
  stage: 'all',
  onlyActionNeeded: false,
};

export function ResearchWorkflowPage() {
  const [records, setRecords] = useState<ResearchWorkflowRecord[]>(
    () => SAMPLE_WORKFLOW_RECORDS,
  );
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [filters, setFilters] = useState<WorkflowFilterState>(INITIAL_FILTERS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [transitionError, setTransitionError] = useState<string | null>(null);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedRecordId) ?? null,
    [records, selectedRecordId],
  );

  const hasActiveFilters = useMemo(
    () =>
      filters.query.trim().length > 0 ||
      filters.recordType !== 'all' ||
      filters.stage !== 'all' ||
      filters.onlyActionNeeded,
    [filters],
  );

  const filteredRecords = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return records.filter((rec) => {
      if (filters.recordType !== 'all' && rec.recordType !== filters.recordType) {
        return false;
      }
      if (filters.stage !== 'all' && rec.stage !== filters.stage) {
        return false;
      }
      if (
        filters.onlyActionNeeded &&
        !WORKFLOW_STAGE_MAP[rec.stage].needsAction
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${rec.id} ${rec.title} ${rec.summary}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, filters]);

  const handleOpenRecord = (record: ResearchWorkflowRecord) => {
    setSelectedRecordId(record.id);
    setTransitionError(null);
    setViewMode('detail');
  };

  const handleCreateRecord = (newRecord: ResearchWorkflowRecord) => {
    setRecords((prev) => [newRecord, ...prev]);
    setSelectedRecordId(newRecord.id);
    setTransitionError(null);
    setViewMode('detail');
    setFeedback(
      `پرونده «${newRecord.title}» با شناسه ${newRecord.id} در مرحله پیش‌نویس (منتشرنشده) ثبت شد.`,
    );
  };

  const handleTransitionStage = (
    recordId: string,
    targetStage: WorkflowStage,
  ) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;

    const validation = validateStageTransition(target, targetStage);
    if (!validation.allowed) {
      setTransitionError(
        validation.reason ?? 'این انتقال مرحله در وضعیت فعلی مجاز نیست.',
      );
      return;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);
    const decoupled = deriveDecoupledStates(target, targetStage);

    let eventKind: AuditEventKind = 'stage_changed';
    let actorUserId = target.responsibilities.leadResearcherUserId;

    if (targetStage === 'published') {
      eventKind = 'published';
      actorUserId =
        target.responsibilities.publisherUserId ??
        target.responsibilities.finalDecisionMakerUserId ??
        'usr-super-01';
    } else if (targetStage === 'withdrawn_or_corrected') {
      eventKind = 'withdrawn_or_corrected';
      actorUserId =
        target.responsibilities.finalDecisionMakerUserId ?? 'usr-super-01';
    } else if (targetStage === 'needs_revision') {
      eventKind = 'revision_requested';
      actorUserId =
        target.responsibilities.initialEvaluatorUserId ??
        target.responsibilities.finalDecisionMakerUserId ??
        'usr-content-03';
    } else if (
      target.stage === 'needs_revision' &&
      targetStage === 'pending_initial_review'
    ) {
      eventKind = 'resubmitted';
      actorUserId = target.responsibilities.submitterUserId;
    } else if (targetStage === 'scientifically_approved') {
      actorUserId =
        target.responsibilities.finalDecisionMakerUserId ?? 'usr-super-01';
    }

    const summaryNote =
      targetStage === 'scientifically_approved'
        ? 'انتقال به مرحله «تأیید علمی» انجام شد (وضعیت انتشار همچنان منتشرنشده باقی ماند).'
        : `تغییر مرحله از «${WORKFLOW_STAGE_MAP[target.stage].label}» به «${WORKFLOW_STAGE_MAP[targetStage].label}».`;

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          stage: targetStage,
          scientificStatus: decoupled.scientificStatus,
          publicationStatus: decoupled.publicationStatus,
          updatedAt: nowIso,
          updatedAtLabel: nowLabel,
          timeline: [
            ...rec.timeline,
            {
              id: `tl-${rec.id}-${rec.timeline.length + 1}`,
              kind: eventKind,
              actorUserId,
              timestamp: nowIso,
              timestampLabel: nowLabel,
              summary: summaryNote,
            },
          ],
        };
      }),
    );

    setTransitionError(null);
    setFeedback(summaryNote);
  };

  const handleAddInitialEvaluation = (
    recordId: string,
    entry: ScientificEvaluationEntry,
  ) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        let nextStage: WorkflowStage = rec.stage;
        if (entry.recommendation === 'needs_revision') {
          nextStage = 'needs_revision';
        } else if (entry.recommendation === 'flag_disagreement') {
          nextStage = 'has_disagreement';
        } else if (
          rec.stage === 'draft' ||
          rec.stage === 'submitted' ||
          rec.stage === 'pending_initial_review'
        ) {
          nextStage = 'in_review';
        }

        const decoupled = deriveDecoupledStates(rec, nextStage);

        return {
          ...rec,
          stage: nextStage,
          scientificStatus: decoupled.scientificStatus,
          publicationStatus: decoupled.publicationStatus,
          responsibilities: {
            ...rec.responsibilities,
            initialEvaluatorUserId: entry.evaluatorUserId,
          },
          evaluations: [...rec.evaluations, entry],
          updatedAt: nowIso,
          updatedAtLabel: nowLabel,
          timeline: [
            ...rec.timeline,
            {
              id: `tl-${rec.id}-${rec.timeline.length + 1}`,
              kind:
                entry.recommendation === 'needs_revision'
                  ? 'revision_requested'
                  : 'evaluation_added',
              actorUserId: entry.evaluatorUserId,
              timestamp: nowIso,
              timestampLabel: nowLabel,
              summary: `ثبت ارزیابی علمی اولیه (نسخه ${entry.version}) — پیشنهاد: ${
                entry.recommendation === 'approve'
                  ? 'آماده مرحله بعدی'
                  : entry.recommendation === 'needs_revision'
                    ? 'نیازمند اصلاح'
                    : 'ارجاع به اختلاف نظر علمی'
              }`,
              detail: entry.evaluatorOpinion,
            },
          ],
        };
      }),
    );

    setTransitionError(null);
    setFeedback('ارزیابی علمی اولیه با حفظ سوابق قبلی ثبت شد.');
  };

  const handleAddIndependentReview = (
    recordId: string,
    entry: ScientificEvaluationEntry,
  ) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;

    const check = validateIndependentReviewerAssignment(
      target,
      entry.evaluatorUserId,
    );
    if (!check.valid) {
      setTransitionError(check.error ?? 'نقض تفکیک بازبین مستقل.');
      return;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        let nextStage: WorkflowStage = rec.stage;
        if (entry.recommendation === 'needs_revision') {
          nextStage = 'needs_revision';
        } else if (entry.recommendation === 'flag_disagreement') {
          nextStage = 'has_disagreement';
        } else if (
          rec.stage === 'ready_for_independent_review' ||
          rec.stage === 'in_review'
        ) {
          nextStage = 'in_independent_review';
        }

        const decoupled = deriveDecoupledStates(rec, nextStage);

        return {
          ...rec,
          stage: nextStage,
          scientificStatus: decoupled.scientificStatus,
          publicationStatus: decoupled.publicationStatus,
          responsibilities: {
            ...rec.responsibilities,
            independentReviewerUserId: entry.evaluatorUserId,
          },
          evaluations: [...rec.evaluations, entry],
          updatedAt: nowIso,
          updatedAtLabel: nowLabel,
          timeline: [
            ...rec.timeline,
            {
              id: `tl-${rec.id}-${rec.timeline.length + 1}`,
              kind: 'independent_review_added',
              actorUserId: entry.evaluatorUserId,
              timestamp: nowIso,
              timestampLabel: nowLabel,
              summary: `ثبت بازبینی مستقل علمی (نسخه ${entry.version}) توسط بازبین مجزا`,
              detail: entry.evaluatorOpinion,
            },
          ],
        };
      }),
    );

    setTransitionError(null);
    setFeedback(
      'بازبینی مستقل علمی با موفقیت ثبت شد (تأیید نهایی و انتشار همچنان مراحل مجزا هستند).',
    );
  };

  const handleLogDisagreement = (
    recordId: string,
    disagreement: ScientificDisagreement,
  ) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        const decoupled = deriveDecoupledStates(rec, 'has_disagreement');
        return {
          ...rec,
          stage: 'has_disagreement',
          scientificStatus: decoupled.scientificStatus,
          publicationStatus: decoupled.publicationStatus,
          disagreements: [...rec.disagreements, disagreement],
          updatedAt: nowIso,
          updatedAtLabel: nowLabel,
          timeline: [
            ...rec.timeline,
            {
              id: `tl-${rec.id}-${rec.timeline.length + 1}`,
              kind: 'disagreement_logged',
              actorUserId: disagreement.raisedByUserId,
              timestamp: nowIso,
              timestampLabel: nowLabel,
              summary: `ثبت اختلاف نظر علمی: ${disagreement.title}`,
              detail: 'تمامی ارزیابی‌ها و دیدگاه‌های قبلی بدون حذف حفظ شدند.',
            },
          ],
        };
      }),
    );

    setTransitionError(null);
    setFeedback(
      'اختلاف نظر علمی بدون حذف دیدگاه‌های قبلی ثبت شد و وضعیت پرونده به «دارای اختلاف نظر» تغییر یافت.',
    );
  };

  const handleRecordFinalDecision = (
    recordId: string,
    disagreementId: string,
    decision: FinalDecisionRecord,
  ) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        const updatedDisagreements = rec.disagreements.map((d) =>
          d.id === disagreementId
            ? {
                ...d,
                status: 'decided_with_record' as const,
                finalDecision: decision,
              }
            : d,
        );

        const stillHasOpenDisagreement = updatedDisagreements.some(
          (d) => d.status === 'open',
        );

        let nextStage: WorkflowStage = rec.stage;
        if (decision.outcome === 'needs_further_revision') {
          nextStage = 'needs_revision';
        } else if (decision.outcome === 'withdrawn') {
          nextStage = 'withdrawn_or_corrected';
        } else if (
          decision.outcome === 'scientifically_approved_with_dissent' &&
          !stillHasOpenDisagreement
        ) {
          nextStage = 'scientifically_approved';
        }

        const decoupled = deriveDecoupledStates(rec, nextStage);

        return {
          ...rec,
          stage: nextStage,
          scientificStatus: decoupled.scientificStatus,
          publicationStatus: decoupled.publicationStatus,
          responsibilities: {
            ...rec.responsibilities,
            finalDecisionMakerUserId: decision.decidedByUserId,
          },
          disagreements: updatedDisagreements,
          updatedAt: nowIso,
          updatedAtLabel: nowLabel,
          timeline: [
            ...rec.timeline,
            {
              id: `tl-${rec.id}-${rec.timeline.length + 1}`,
              kind: 'final_decision_recorded',
              actorUserId: decision.decidedByUserId,
              timestamp: nowIso,
              timestampLabel: nowLabel,
              summary: `ثبت تصمیم نهایی با حفظ کامل سابقه اختلاف: ${decision.decisionSummary}`,
              detail:
                nextStage === 'scientifically_approved'
                  ? 'پرونده به «تأیید علمی» منتقل شد؛ وضعیت انتشار همچنان «منتشرنشده» است.'
                  : decision.rationale,
            },
          ],
        };
      }),
    );

    setTransitionError(null);
    setFeedback(
      decision.outcome === 'scientifically_approved_with_dissent'
        ? 'تصمیم نهایی با حفظ کامل نظرات مخالف ثبت شد. پرونده «تأیید علمی» شد اما وضعیت انتشار همچنان «منتشرنشده» باقی ماند.'
        : 'تصمیم نهایی با حفظ کامل سابقه اختلاف در تاریخچه پرونده ثبت شد.',
    );
  };

  return (
    <div
      className="space-y-6"
      data-testid="research-workflow-page"
    >
      {/* Page Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-semibold text-zohor-text">
            گردش کار پژوهش و اعتبارسنجی علمی
          </h1>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            چرخه ارزیابی علمی، بازبینی مستقل، مستندسازی اختلاف نظر و تفکیک کامل
            تأیید علمی از انتشار (داده آزمایشی در حافظه موقت).
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            type="button"
            onClick={() => {
              setTransitionError(null);
              setViewMode('create');
            }}
            data-testid="workflow-create-btn"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>ایجاد پرونده گردش کار</span>
          </button>
        )}
      </header>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          data-testid="workflow-feedback-banner"
          className="flex items-start justify-between gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] text-zohor-text"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
              strokeWidth={1.75}
            />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="بستن پیام"
            className="rounded p-0.5 text-zohor-secondary hover:text-zohor-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {viewMode === 'create' ? (
        <WorkflowCreateForm
          existingIds={records.map((r) => r.id)}
          onSubmit={handleCreateRecord}
          onCancel={() => setViewMode('list')}
        />
      ) : viewMode === 'detail' && selectedRecord ? (
        <WorkflowDetailView
          record={selectedRecord}
          transitionError={transitionError}
          onBack={() => {
            setTransitionError(null);
            setViewMode('list');
          }}
          onTransitionStage={(targetStage) =>
            handleTransitionStage(selectedRecord.id, targetStage)
          }
          onAddInitialEvaluation={(entry) =>
            handleAddInitialEvaluation(selectedRecord.id, entry)
          }
          onAddIndependentReview={(entry) =>
            handleAddIndependentReview(selectedRecord.id, entry)
          }
          onLogDisagreement={(disagreement) =>
            handleLogDisagreement(selectedRecord.id, disagreement)
          }
          onRecordFinalDecision={(disagreementId, decision) =>
            handleRecordFinalDecision(
              selectedRecord.id,
              disagreementId,
              decision,
            )
          }
        />
      ) : (
        <div className="space-y-5">
          <WorkflowDashboard
            records={records}
            activeStageFilter={filters.stage}
            onFilterByStage={(stage) =>
              setFilters((prev) => ({ ...prev, stage }))
            }
            onOpenRecord={handleOpenRecord}
          />

          <WorkflowFilters
            filters={filters}
            totalCount={records.length}
            filteredCount={filteredRecords.length}
            hasActiveFilters={hasActiveFilters}
            onChange={setFilters}
            onReset={() => setFilters(INITIAL_FILTERS)}
          />

          <WorkflowList
            records={filteredRecords}
            hasActiveFilters={hasActiveFilters}
            onOpen={handleOpenRecord}
            onCreateNew={() => setViewMode('create')}
            onResetFilters={() => setFilters(INITIAL_FILTERS)}
          />
        </div>
      )}
    </div>
  );
}
