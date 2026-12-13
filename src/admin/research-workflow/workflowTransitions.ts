import type {
  ResearchWorkflowRecord,
  ScientificVerificationState,
  WorkflowPublicationState,
  WorkflowStage,
} from './types';
import { WORKFLOW_STAGE_MAP } from './metadata';

/**
 * Allowed stage transitions map.
 * No record can skip directly from draft/submitted/in_review/has_disagreement to published.
 */
export const ALLOWED_STAGE_TRANSITIONS: Record<WorkflowStage, WorkflowStage[]> = {
  draft: ['submitted', 'archived'],
  submitted: ['pending_initial_review', 'draft', 'archived'],
  pending_initial_review: ['in_review', 'needs_revision', 'archived'],
  in_review: [
    'needs_revision',
    'ready_for_independent_review',
    'has_disagreement',
    'scientifically_approved',
  ],
  needs_revision: ['pending_initial_review', 'archived'],
  ready_for_independent_review: ['in_independent_review', 'needs_revision'],
  in_independent_review: [
    'needs_revision',
    'has_disagreement',
    'scientifically_approved',
  ],
  has_disagreement: [
    'needs_revision',
    'scientifically_approved',
    'withdrawn_or_corrected',
  ],
  scientifically_approved: [
    'ready_for_publish',
    'needs_revision',
    'archived',
  ],
  ready_for_publish: ['scheduled', 'published', 'scientifically_approved'],
  scheduled: ['published', 'ready_for_publish', 'archived'],
  published: ['withdrawn_or_corrected', 'archived'],
  archived: ['draft'],
  withdrawn_or_corrected: ['pending_initial_review', 'archived'],
};

export interface TransitionValidationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Enforces separation of responsibilities:
 * An independent reviewer MUST NOT be the submitter or the initial evaluator.
 */
export function validateIndependentReviewerAssignment(
  record: Pick<ResearchWorkflowRecord, 'responsibilities'>,
  candidateReviewerUserId: string,
): { valid: boolean; error?: string } {
  if (!candidateReviewerUserId) {
    return { valid: false, error: 'انتخاب بازبین مستقل الزامی است.' };
  }
  if (candidateReviewerUserId === record.responsibilities.submitterUserId) {
    return {
      valid: false,
      error:
        'ثبت‌کننده اولیه رکورد نمی‌تواند به‌عنوان بازبین مستقل علمی انتخاب شود.',
    };
  }
  if (
    record.responsibilities.initialEvaluatorUserId &&
    candidateReviewerUserId === record.responsibilities.initialEvaluatorUserId
  ) {
    return {
      valid: false,
      error:
        'ارزیاب اولیه رکورد نمی‌تواند هم‌زمان به‌عنوان بازبین مستقل علمی ثبت شود.',
    };
  }
  return { valid: true };
}

/**
 * Validates both graph legality AND scholarly domain preconditions before any stage change.
 */
export function validateStageTransition(
  record: ResearchWorkflowRecord,
  targetStage: WorkflowStage,
): TransitionValidationResult {
  if (record.stage === targetStage) {
    return { allowed: false, reason: 'رکورد هم‌اکنون در همین مرحله قرار دارد.' };
  }

  const graphAllowed = ALLOWED_STAGE_TRANSITIONS[record.stage] ?? [];
  if (!graphAllowed.includes(targetStage)) {
    return {
      allowed: false,
      reason: `انتقال مستقیم از «${WORKFLOW_STAGE_MAP[record.stage].label}» به «${WORKFLOW_STAGE_MAP[targetStage].label}» مجاز نیست و باید مراحل علمی میانی طی شود.`,
    };
  }

  const hasInitialEvaluation = record.evaluations.some(
    (e) => e.kind === 'initial_evaluation',
  );
  const hasIndependentReview = record.evaluations.some(
    (e) =>
      e.kind === 'independent_review' &&
      e.evaluatorUserId !== record.responsibilities.submitterUserId &&
      e.evaluatorUserId !== record.responsibilities.initialEvaluatorUserId,
  );
  const hasOpenDisagreement = record.disagreements.some(
    (d) => d.status === 'open',
  );
  const hasResolvedDisagreementDecision = record.disagreements.some(
    (d) =>
      d.finalDecision &&
      d.finalDecision.outcome === 'scientifically_approved_with_dissent',
  );

  if (targetStage === 'scientifically_approved') {
    if (!hasInitialEvaluation) {
      return {
        allowed: false,
        reason:
          'تأیید علمی بدون ثبت حداقل یک ارزیابی علمی مستند مجاز نیست.',
      };
    }
    if (record.requiresIndependentReview && !hasIndependentReview) {
      return {
        allowed: false,
        reason:
          'این نوع رکورد نیازمند ثبت بازبینی مستقل توسط شخصی غیر از ثبت‌کننده و ارزیاب اولیه است.',
      };
    }
    if (hasOpenDisagreement) {
      return {
        allowed: false,
        reason:
          'به‌دلیل وجود اختلاف نظر علمی باز، تأیید علمی تنها پس از ثبت تصمیم نهایی همراه با توضیح و حفظ سابقه اختلاف مجاز است.',
      };
    }
    if (
      record.stage === 'has_disagreement' &&
      !hasResolvedDisagreementDecision
    ) {
      return {
        allowed: false,
        reason:
          'برای خروج از وضعیت اختلاف نظر به تأیید علمی، ابتدا باید تصمیم نهایی مسئول تصمیم‌گیری در پنل اختلاف ثبت شود.',
      };
    }
  }

  if (targetStage === 'ready_for_publish') {
    if (record.scientificStatus !== 'scientifically_approved') {
      return {
        allowed: false,
        reason:
          'ورود به صف «آماده انتشار» تنها پس از احراز مستقل «تأیید علمی» مجاز است.',
      };
    }
  }

  if (targetStage === 'published') {
    if (record.scientificStatus !== 'scientifically_approved') {
      return {
        allowed: false,
        reason:
          'انتشار رکورد بدون «تأیید علمی» مستقل مطلقاً ممنوع است.',
      };
    }
    if (!record.responsibilities.publisherUserId) {
      return {
        allowed: false,
        reason:
          'پیش از انتشار، تعیین «مسئول انتشار» برای تفکیک از ارزیاب علمی الزامی است.',
      };
    }
  }

  return { allowed: true };
}

/**
 * Derives updated decoupled scientificStatus & publicationStatus when transitioning stages.
 * Crucially: reaching scientifically_approved NEVER sets publicationStatus to 'published'.
 */
export function deriveDecoupledStates(
  current: ResearchWorkflowRecord,
  nextStage: WorkflowStage,
): {
  scientificStatus: ScientificVerificationState;
  publicationStatus: WorkflowPublicationState;
} {
  let scientificStatus = current.scientificStatus;
  let publicationStatus = current.publicationStatus;

  switch (nextStage) {
    case 'draft':
    case 'submitted':
      scientificStatus = 'unverified';
      publicationStatus = 'not_published';
      break;
    case 'pending_initial_review':
    case 'in_review':
      scientificStatus = 'under_initial_review';
      publicationStatus = 'not_published';
      break;
    case 'needs_revision':
      scientificStatus = 'needs_revision';
      publicationStatus = 'not_published';
      break;
    case 'ready_for_independent_review':
    case 'in_independent_review':
      scientificStatus = 'under_independent_review';
      publicationStatus = 'not_published';
      break;
    case 'has_disagreement':
      scientificStatus = 'disputed';
      publicationStatus = 'not_published';
      break;
    case 'scientifically_approved':
      scientificStatus = 'scientifically_approved';
      // Explicit separation: scientific approval does NOT auto-publish!
      publicationStatus = 'not_published';
      break;
    case 'ready_for_publish':
      publicationStatus = 'ready_for_publish';
      break;
    case 'scheduled':
      publicationStatus = 'scheduled';
      break;
    case 'published':
      publicationStatus = 'published';
      break;
    case 'archived':
      publicationStatus = 'archived';
      break;
    case 'withdrawn_or_corrected':
      scientificStatus = 'withdrawn_or_corrected';
      publicationStatus = 'withdrawn';
      break;
  }

  return { scientificStatus, publicationStatus };
}
