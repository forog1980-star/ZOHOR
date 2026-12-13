import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderTree,
  GitBranch,
  Image as ImageIcon,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { SAMPLE_MEDIA_ITEMS } from '../../media/sampleMediaData';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { formatTopicPath } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import {
  getUserDisplayLabel,
  WORKFLOW_RECORD_TYPE_MAP,
  WORKFLOW_STAGE_MAP,
} from '../metadata';
import { ALLOWED_STAGE_TRANSITIONS } from '../workflowTransitions';
import type {
  FinalDecisionRecord,
  ResearchWorkflowRecord,
  ScientificDisagreement,
  ScientificEvaluationEntry,
  WorkflowStage,
} from '../types';
import { DisagreementPanel } from './DisagreementPanel';
import { IndependentReviewPanel } from './IndependentReviewPanel';
import { ReviewPanel } from './ReviewPanel';
import {
  PublicationStateBadge,
  ScientificStateBadge,
  WorkflowStatusBadge,
} from './WorkflowStatusBadge';
import { WorkflowTimeline } from './WorkflowTimeline';

interface WorkflowDetailViewProps {
  record: ResearchWorkflowRecord;
  transitionError: string | null;
  onBack: () => void;
  onTransitionStage: (targetStage: WorkflowStage) => void;
  onAddInitialEvaluation: (entry: ScientificEvaluationEntry) => void;
  onAddIndependentReview: (entry: ScientificEvaluationEntry) => void;
  onLogDisagreement: (disagreement: ScientificDisagreement) => void;
  onRecordFinalDecision: (
    disagreementId: string,
    decision: FinalDecisionRecord,
  ) => void;
}

export function WorkflowDetailView({
  record,
  transitionError,
  onBack,
  onTransitionStage,
  onAddInitialEvaluation,
  onAddIndependentReview,
  onLogDisagreement,
  onRecordFinalDecision,
}: WorkflowDetailViewProps) {
  const allowedNextStages = ALLOWED_STAGE_TRANSITIONS[record.stage] ?? [];
  const canAttemptIllegalDirectPublish =
    record.stage !== 'ready_for_publish' &&
    record.stage !== 'scheduled' &&
    record.stage !== 'published';

  const linkedContent = record.linkedContentId
    ? SAMPLE_CONTENT_ITEMS.find((c) => c.id === record.linkedContentId) ?? null
    : null;

  const linkedTopics = record.topicIds.map((topicId) => ({
    id: topicId,
    label: formatTopicPath(SAMPLE_SCIENTIFIC_TOPICS, topicId) || topicId,
  }));

  const linkedSources = record.sourceIds.map((srcId) => {
    const found = SAMPLE_SCIENTIFIC_SOURCES.find((s) => s.id === srcId);
    return {
      id: srcId,
      label: found ? found.persianTitle : srcId,
    };
  });

  const linkedMedia = record.mediaIds.map((medId) => {
    const found = SAMPLE_MEDIA_ITEMS.find((m) => m.id === medId);
    return {
      id: medId,
      label: found ? found.title : medId,
    };
  });

  const responsibilityItems = [
    { label: 'ثبت‌کننده اولیه', userId: record.responsibilities.submitterUserId },
    { label: 'پژوهشگر مسئول', userId: record.responsibilities.leadResearcherUserId },
    { label: 'ارزیاب اولیه', userId: record.responsibilities.initialEvaluatorUserId },
    {
      label: 'بازبین مستقل علمی',
      userId: record.responsibilities.independentReviewerUserId,
    },
    {
      label: 'مسئول تصمیم نهایی',
      userId: record.responsibilities.finalDecisionMakerUserId,
    },
    {
      label: 'مسئول انتشار (جدا از ارزیابی)',
      userId: record.responsibilities.publisherUserId,
    },
  ];

  return (
    <div
      className="space-y-5"
      data-testid="workflow-detail-view"
      data-record-id={record.id}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="workflow-detail-back"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>بازگشت به فهرست گردش کار</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
          <span className="font-mono" dir="ltr">
            {record.id}
          </span>
          <span aria-hidden="true">·</span>
          <span>{WORKFLOW_RECORD_TYPE_MAP[record.recordType].label}</span>
          <span aria-hidden="true">·</span>
          <span className="zohor-numerals">بروزرسانی: {record.updatedAtLabel}</span>
        </div>
      </div>

      {/* Main Record Header & Decoupled States */}
      <section className="zohor-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-[18px] font-semibold leading-snug text-zohor-text">
              {record.title}
            </h2>
            <p className="text-[13px] leading-7 text-zohor-secondary">
              {record.summary}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span data-testid="workflow-detail-stage-badge">
              <WorkflowStatusBadge stage={record.stage} />
            </span>
          </div>
        </div>

        {/* Strict Decoupling Strip: Scientific Verification vs Publication */}
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle/60 p-3.5 sm:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zohor-border/80 bg-zohor-surface px-3.5 py-2.5">
            <span className="text-[12px] font-medium text-zohor-secondary">
              وضعیت اعتبارسنجی علمی:
            </span>
            <span data-testid="workflow-detail-scientific-state">
              <ScientificStateBadge state={record.scientificStatus} />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zohor-border/80 bg-zohor-surface px-3.5 py-2.5">
            <span className="text-[12px] font-medium text-zohor-secondary">
              وضعیت انتشار (کاملاً مستقل):
            </span>
            <span data-testid="workflow-detail-publication-state">
              <PublicationStateBadge state={record.publicationStatus} />
            </span>
          </div>
        </div>

        {record.stage === 'scientifically_approved' && (
          <div
            data-testid="workflow-decoupled-approval-notice"
            className="rounded-lg border px-3.5 py-2.5 text-[12.5px] leading-6"
            style={{
              color: 'var(--zohor-status-approved)',
              borderColor:
                'color-mix(in srgb, var(--zohor-status-approved) 35%, transparent)',
              backgroundColor:
                'color-mix(in srgb, var(--zohor-status-approved) 7%, white)',
            }}
          >
            <strong>تفکیک تأیید علمی و انتشار فعال است:</strong> این پرونده تأیید
            علمی شده اما وضعیت انتشار آن همچنان «منتشرنشده» است. انتشار فقط پس از
            ورود به صف «آماده انتشار» و تأیید جداگانه مسئول انتشار انجام می‌شود.
          </div>
        )}
      </section>

      {/* Stage Transition Controls */}
      <section
        aria-label="کنترل انتقال مراحل گردش کار"
        data-testid="workflow-transition-controls"
        className="zohor-card p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h3 className="text-[14.5px] font-semibold text-zohor-text">
              کنترل انتقال مجاز مراحل گردش کار
            </h3>
          </div>
          <span className="text-[11.5px] text-zohor-secondary">
            {record.requiresIndependentReview
              ? 'بازبینی مستقل برای تأیید علمی الزامی است'
              : 'بازبینی مستقل برای این نوع رکورد اختیاری است'}
          </span>
        </div>

        {transitionError && (
          <div
            role="alert"
            data-testid="workflow-transition-error"
            className="flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-[12.5px] font-medium leading-6"
            style={{
              color: 'var(--zohor-status-revision)',
              borderColor:
                'color-mix(in srgb, var(--zohor-status-revision) 38%, transparent)',
              backgroundColor:
                'color-mix(in srgb, var(--zohor-status-revision) 8%, white)',
            }}
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{transitionError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          {allowedNextStages.map((nextStage) => {
            const isPrimaryNext =
              nextStage === 'submitted' ||
              nextStage === 'pending_initial_review' ||
              nextStage === 'in_review' ||
              nextStage === 'ready_for_independent_review' ||
              nextStage === 'in_independent_review' ||
              nextStage === 'scientifically_approved' ||
              nextStage === 'ready_for_publish' ||
              nextStage === 'published';
            return (
              <button
                key={nextStage}
                type="button"
                onClick={() => onTransitionStage(nextStage)}
                data-testid={`workflow-transition-${nextStage}`}
                className={
                  isPrimaryNext
                    ? 'inline-flex h-9 items-center rounded-lg bg-zohor-primary px-3.5 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover'
                    : 'inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle'
                }
              >
                انتقال به «{WORKFLOW_STAGE_MAP[nextStage].label}»
              </button>
            );
          })}

          {canAttemptIllegalDirectPublish && (
            <button
              type="button"
              onClick={() => onTransitionStage('published')}
              data-testid="workflow-illegal-publish-attempt"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-zohor-border bg-zohor-cream-subtle/50 px-3 text-[12px] text-zohor-secondary hover:bg-zohor-cream-subtle"
              title="آزمون مسدودسازی انتقال غیرمجاز مستقیم به انتشار"
            >
              <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>آزمون انتشار مستقیم (مسدود)</span>
            </button>
          )}
        </div>
      </section>

      {/* Responsibilities & Cross-Module Links */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section
          aria-label="مسئولیت‌های تفکیک‌شده پرونده"
          className="zohor-card p-5 space-y-3"
        >
          <div className="flex items-center gap-2 border-b border-zohor-border pb-2.5">
            <Users className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h3 className="text-[14px] font-semibold text-zohor-text">
              مسئولیت‌های تفکیک‌شده (۶ نقش حاکمیتی)
            </h3>
          </div>
          <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-[12.5px]">
            {responsibilityItems.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-zohor-border/75 bg-zohor-cream-subtle/40 px-3 py-2"
              >
                <dt className="text-[11px] text-zohor-secondary">{item.label}</dt>
                <dd className="mt-0.5 font-medium text-zohor-text">
                  {getUserDisplayLabel(item.userId)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-label="پیوندهای بین‌ماژولی پرونده"
          className="zohor-card p-5 space-y-3"
        >
          <div className="flex items-center gap-2 border-b border-zohor-border pb-2.5">
            <BookOpen className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h3 className="text-[14px] font-semibold text-zohor-text">
              ارتباط با ماژول‌های ZOHOR (مراحل ۲، ۵، ۶ و ۷)
            </h3>
          </div>
          <div className="space-y-2.5 text-[12.5px]">
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zohor-secondary" />
              <div>
                <span className="text-zohor-secondary">رکورد محتوا: </span>
                <span className="font-medium text-zohor-text">
                  {linkedContent
                    ? `${linkedContent.title} (${linkedContent.id})`
                    : 'پرونده مستقل (بدون اتصال مستقیم)'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <FolderTree className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zohor-secondary" />
              <div>
                <span className="text-zohor-secondary">موضوعات علمی: </span>
                <span className="text-zohor-text">
                  {linkedTopics.length > 0
                    ? linkedTopics.map((t) => t.label).join(' · ')
                    : 'ثبت نشده'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zohor-secondary" />
              <div>
                <span className="text-zohor-secondary">منابع کتابخانه: </span>
                <span className="text-zohor-text">
                  {linkedSources.length > 0
                    ? linkedSources.map((s) => s.label).join(' · ')
                    : 'ثبت نشده'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zohor-secondary" />
              <div>
                <span className="text-zohor-secondary">رسانه‌های مرتبط: </span>
                <span className="text-zohor-text">
                  {linkedMedia.length > 0
                    ? linkedMedia.map((m) => m.label).join(' · ')
                    : 'ثبت نشده'}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Scholarly Evaluation Panels */}
      <ReviewPanel
        record={record}
        onAddInitialEvaluation={onAddInitialEvaluation}
      />

      <IndependentReviewPanel
        record={record}
        onAddIndependentReview={onAddIndependentReview}
      />

      <DisagreementPanel
        record={record}
        onLogDisagreement={onLogDisagreement}
        onRecordFinalDecision={onRecordFinalDecision}
      />

      {/* Immutable Audit Trail */}
      <WorkflowTimeline events={record.timeline} />
    </div>
  );
}
