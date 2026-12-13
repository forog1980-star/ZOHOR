import { SAMPLE_ADMIN_USERS } from '../users/sampleUserData';
import type {
  AuditEventKind,
  EpistemicClassification,
  ScientificVerificationState,
  WorkflowPublicationState,
  WorkflowRecordType,
  WorkflowStage,
} from './types';

export interface RecordTypeMeta {
  id: WorkflowRecordType;
  label: string;
  requiresChainEvaluation: boolean;
  requiresTextEvaluation: boolean;
  requiresHistoricalEvaluation: boolean;
  defaultRequiresIndependentReview: boolean;
}

export const WORKFLOW_RECORD_TYPES: RecordTypeMeta[] = [
  {
    id: 'hadith',
    label: 'متن و روایت',
    requiresChainEvaluation: true,
    requiresTextEvaluation: true,
    requiresHistoricalEvaluation: true,
    defaultRequiresIndependentReview: true,
  },
  {
    id: 'quran_ref',
    label: 'ارجاع قرآنی',
    requiresChainEvaluation: false,
    requiresTextEvaluation: true,
    requiresHistoricalEvaluation: false,
    defaultRequiresIndependentReview: true,
  },
  {
    id: 'article',
    label: 'مقاله',
    requiresChainEvaluation: false,
    requiresTextEvaluation: true,
    requiresHistoricalEvaluation: true,
    defaultRequiresIndependentReview: true,
  },
  {
    id: 'book',
    label: 'کتاب',
    requiresChainEvaluation: false,
    requiresTextEvaluation: false,
    requiresHistoricalEvaluation: true,
    defaultRequiresIndependentReview: false,
  },
  {
    id: 'lecture',
    label: 'سخنرانی',
    requiresChainEvaluation: false,
    requiresTextEvaluation: false,
    requiresHistoricalEvaluation: true,
    defaultRequiresIndependentReview: false,
  },
  {
    id: 'qa',
    label: 'پرسش و پاسخ',
    requiresChainEvaluation: true,
    requiresTextEvaluation: true,
    requiresHistoricalEvaluation: false,
    defaultRequiresIndependentReview: true,
  },
  {
    id: 'other_scientific',
    label: 'سایر رکوردهای علمی',
    requiresChainEvaluation: true,
    requiresTextEvaluation: true,
    requiresHistoricalEvaluation: true,
    defaultRequiresIndependentReview: true,
  },
];

export const WORKFLOW_RECORD_TYPE_MAP: Record<
  WorkflowRecordType,
  RecordTypeMeta
> = WORKFLOW_RECORD_TYPES.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<WorkflowRecordType, RecordTypeMeta>);

export interface WorkflowStageMeta {
  id: WorkflowStage;
  label: string;
  toneToken: string;
  needsAction: boolean;
}

export const WORKFLOW_STAGES: WorkflowStageMeta[] = [
  { id: 'draft', label: 'پیش‌نویس', toneToken: 'var(--zohor-status-draft)', needsAction: false },
  { id: 'submitted', label: 'ثبت‌شده', toneToken: 'var(--zohor-status-draft)', needsAction: true },
  {
    id: 'pending_initial_review',
    label: 'در انتظار بررسی اولیه',
    toneToken: 'var(--zohor-status-review)',
    needsAction: true,
  },
  {
    id: 'in_review',
    label: 'در حال بررسی',
    toneToken: 'var(--zohor-status-review)',
    needsAction: true,
  },
  {
    id: 'needs_revision',
    label: 'نیازمند اصلاح',
    toneToken: 'var(--zohor-status-revision)',
    needsAction: true,
  },
  {
    id: 'ready_for_independent_review',
    label: 'آماده بازبینی مستقل',
    toneToken: 'var(--zohor-status-independent)',
    needsAction: true,
  },
  {
    id: 'in_independent_review',
    label: 'در بازبینی مستقل',
    toneToken: 'var(--zohor-status-independent)',
    needsAction: true,
  },
  {
    id: 'has_disagreement',
    label: 'دارای اختلاف نظر',
    toneToken: 'var(--zohor-status-withdrawn)',
    needsAction: true,
  },
  {
    id: 'scientifically_approved',
    label: 'تأیید علمی',
    toneToken: 'var(--zohor-status-approved)',
    needsAction: false,
  },
  {
    id: 'ready_for_publish',
    label: 'آماده انتشار',
    toneToken: 'var(--zohor-status-scheduled)',
    needsAction: true,
  },
  {
    id: 'scheduled',
    label: 'زمان‌بندی‌شده',
    toneToken: 'var(--zohor-status-scheduled)',
    needsAction: false,
  },
  {
    id: 'published',
    label: 'منتشرشده',
    toneToken: 'var(--zohor-status-published)',
    needsAction: false,
  },
  {
    id: 'archived',
    label: 'آرشیوشده',
    toneToken: 'var(--zohor-status-archived)',
    needsAction: false,
  },
  {
    id: 'withdrawn_or_corrected',
    label: 'پس‌گرفته‌شده یا اصلاح‌شده',
    toneToken: 'var(--zohor-status-withdrawn)',
    needsAction: false,
  },
];

export const WORKFLOW_STAGE_MAP: Record<WorkflowStage, WorkflowStageMeta> =
  WORKFLOW_STAGES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<WorkflowStage, WorkflowStageMeta>);

export const SCIENTIFIC_STATE_LABELS: Record<
  ScientificVerificationState,
  { label: string; toneToken: string }
> = {
  unverified: { label: 'ارزیابی‌نشده', toneToken: 'var(--zohor-status-draft)' },
  under_initial_review: {
    label: 'در بررسی اولیه علمی',
    toneToken: 'var(--zohor-status-review)',
  },
  needs_revision: {
    label: 'نیازمند تکمیل علمی',
    toneToken: 'var(--zohor-status-revision)',
  },
  under_independent_review: {
    label: 'در بازبینی مستقل علمی',
    toneToken: 'var(--zohor-status-independent)',
  },
  disputed: {
    label: 'دارای اختلاف نظر علمی',
    toneToken: 'var(--zohor-status-withdrawn)',
  },
  scientifically_approved: {
    label: 'تأیید علمی‌شده',
    toneToken: 'var(--zohor-status-approved)',
  },
  withdrawn_or_corrected: {
    label: 'پس‌گرفته‌شده / اصلاح‌شده',
    toneToken: 'var(--zohor-status-withdrawn)',
  },
};

export const PUBLICATION_STATE_LABELS: Record<
  WorkflowPublicationState,
  { label: string; toneToken: string }
> = {
  not_published: { label: 'منتشرنشده', toneToken: 'var(--zohor-status-draft)' },
  ready_for_publish: {
    label: 'آماده انتشار (منتشرنشده)',
    toneToken: 'var(--zohor-status-scheduled)',
  },
  scheduled: {
    label: 'زمان‌بندی‌شده برای انتشار',
    toneToken: 'var(--zohor-status-scheduled)',
  },
  published: { label: 'منتشرشده', toneToken: 'var(--zohor-status-published)' },
  archived: { label: 'آرشیوشده', toneToken: 'var(--zohor-status-archived)' },
  withdrawn: { label: 'لغو انتشار / پس‌گرفته‌شده', toneToken: 'var(--zohor-status-withdrawn)' },
};

export const EPISTEMIC_CLASSIFICATIONS: Array<{
  id: EpistemicClassification;
  label: string;
  hint: string;
}> = [
  {
    id: 'source_text',
    label: 'متن منبع',
    hint: 'عین متن یا نقل دقیق از منبع اصلی بدون تفسیر افزوده',
  },
  {
    id: 'scholarly_evaluation',
    label: 'ارزیابی علمی',
    hint: 'داوری روشمند سند، متن، منبع یا زمینه تاریخی با مستندات',
  },
  {
    id: 'researcher_interpretation',
    label: 'تفسیر پژوهشگر',
    hint: 'برداشت تحلیلی یا تطبیقی پژوهشگر قابل نقد و بررسی',
  },
  {
    id: 'religious_belief',
    label: 'باور دینی',
    hint: 'گزاره اعتقادی تفکیک‌شده از ارزیابی تاریخی یا رجالی',
  },
  {
    id: 'public_claim',
    label: 'ادعای عمومی',
    hint: 'نقل رایج یا ادعای غیرمستند نیازمند راستی‌آزمایی مستقل',
  },
];

export const EPISTEMIC_CLASSIFICATION_MAP = EPISTEMIC_CLASSIFICATIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EpistemicClassification, (typeof EPISTEMIC_CLASSIFICATIONS)[number]>,
);

export const AUDIT_EVENT_LABELS: Record<AuditEventKind, string> = {
  created: 'ایجاد رکورد گردش کار',
  stage_changed: 'تغییر مرحله گردش کار',
  evaluation_added: 'ثبت ارزیابی علمی',
  revision_requested: 'ثبت درخواست اصلاح',
  resubmitted: 'ارسال مجدد پس از اصلاح',
  independent_review_added: 'ثبت بازبینی مستقل',
  disagreement_logged: 'ثبت اختلاف نظر علمی',
  final_decision_recorded: 'ثبت تصمیم نهایی با سابقه',
  published: 'انتشار مستقل رکورد',
  withdrawn_or_corrected: 'پس‌گرفتن یا اصلاح پس از انتشار',
};

export function getUserDisplayLabel(userId: string | null): string {
  if (!userId) return 'تعیین نشده';
  const found = SAMPLE_ADMIN_USERS.find((u) => u.id === userId);
  return found ? found.displayName : userId;
}

export function formatWorkflowTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return formatted.replace(/\s*[,،]\s*/, ' · ');
}
