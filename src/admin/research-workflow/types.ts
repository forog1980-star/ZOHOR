export type WorkflowRecordType =
  | 'hadith'
  | 'quran_ref'
  | 'article'
  | 'book'
  | 'lecture'
  | 'qa'
  | 'other_scientific';

export type WorkflowStage =
  | 'draft'
  | 'submitted'
  | 'pending_initial_review'
  | 'in_review'
  | 'needs_revision'
  | 'ready_for_independent_review'
  | 'in_independent_review'
  | 'has_disagreement'
  | 'scientifically_approved'
  | 'ready_for_publish'
  | 'scheduled'
  | 'published'
  | 'archived'
  | 'withdrawn_or_corrected';

/**
 * Strictly decoupled from publicationStatus.
 */
export type ScientificVerificationState =
  | 'unverified'
  | 'under_initial_review'
  | 'needs_revision'
  | 'under_independent_review'
  | 'disputed'
  | 'scientifically_approved'
  | 'withdrawn_or_corrected';

/**
 * Strictly decoupled from scientificVerificationState — scientific approval never auto-publishes.
 */
export type WorkflowPublicationState =
  | 'not_published'
  | 'ready_for_publish'
  | 'scheduled'
  | 'published'
  | 'archived'
  | 'withdrawn';

/**
 * Epistemic layer classification — religious belief, source text, scholarly evaluation,
 * researcher interpretation, and public claim must never be merged into one flat bucket.
 */
export type EpistemicClassification =
  | 'source_text'
  | 'scholarly_evaluation'
  | 'researcher_interpretation'
  | 'religious_belief'
  | 'public_claim';

export interface WorkflowResponsibilities {
  submitterUserId: string;
  leadResearcherUserId: string;
  initialEvaluatorUserId: string | null;
  /** Strictly must not equal submitterUserId or initialEvaluatorUserId */
  independentReviewerUserId: string | null;
  finalDecisionMakerUserId: string | null;
  publisherUserId: string | null;
}

export interface ScientificEvaluationEntry {
  id: string;
  version: number;
  kind: 'initial_evaluation' | 'independent_review';
  evaluatorUserId: string;
  evaluatedAt: string;
  evaluatedAtLabel: string;
  epistemicLayer: EpistemicClassification;
  chainEvaluation: string;
  textEvaluation: string;
  sourceEvaluation: string;
  historicalContextEvaluation: string;
  evaluationBasis: string;
  evidenceAndCitations: string;
  evaluatorOpinion: string;
  recommendation: 'approve' | 'needs_revision' | 'flag_disagreement';
}

export interface DisagreementPosition {
  id: string;
  authorUserId: string;
  createdAtLabel: string;
  positionSummary: string;
  evidence: string;
}

export interface FinalDecisionRecord {
  decidedByUserId: string;
  decidedAtLabel: string;
  outcome: 'scientifically_approved_with_dissent' | 'needs_further_revision' | 'withdrawn';
  decisionSummary: string;
  rationale: string;
}

export interface ScientificDisagreement {
  id: string;
  title: string;
  raisedByUserId: string;
  createdAtLabel: string;
  status: 'open' | 'decided_with_record';
  positions: DisagreementPosition[];
  finalDecision: FinalDecisionRecord | null;
}

export type AuditEventKind =
  | 'created'
  | 'stage_changed'
  | 'evaluation_added'
  | 'revision_requested'
  | 'resubmitted'
  | 'independent_review_added'
  | 'disagreement_logged'
  | 'final_decision_recorded'
  | 'published'
  | 'withdrawn_or_corrected';

export interface WorkflowAuditEvent {
  id: string;
  kind: AuditEventKind;
  actorUserId: string;
  timestamp: string;
  timestampLabel: string;
  summary: string;
  detail?: string;
}

export interface ResearchWorkflowRecord {
  id: string;
  title: string;
  recordType: WorkflowRecordType;
  summary: string;
  stage: WorkflowStage;
  scientificStatus: ScientificVerificationState;
  publicationStatus: WorkflowPublicationState;
  requiresIndependentReview: boolean;
  /** Stable cross-module references (Phases 2, 5, 6, 7, 8) */
  linkedContentId: string | null;
  topicIds: string[];
  sourceIds: string[];
  mediaIds: string[];
  responsibilities: WorkflowResponsibilities;
  evaluations: ScientificEvaluationEntry[];
  disagreements: ScientificDisagreement[];
  timeline: WorkflowAuditEvent[];
  scheduledPublishDate?: string;
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export interface WorkflowFilterState {
  query: string;
  recordType: WorkflowRecordType | 'all';
  stage: WorkflowStage | 'all';
  onlyActionNeeded: boolean;
}
