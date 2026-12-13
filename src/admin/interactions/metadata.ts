import type {
  AdminRolePreview,
  CommentReplyItem,
  ModerationStatus,
  OfficialReplyRecord,
  OfficialReplyStatus,
  PublishStatus,
  QuestionAnswerStatus,
  SubmitterType,
} from './types';

export interface StatusBadgeStyle {
  label: string;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export const MODERATION_STATUSES: { id: ModerationStatus; meta: StatusBadgeStyle }[] = [
  {
    id: 'pending_review',
    meta: {
      label: 'در انتظار بررسی',
      colorVar: 'var(--zohor-status-scheduled)',
      surfaceClass: 'bg-[#EFF2F7]',
      borderClass: 'border-[#CFD7E5]',
    },
  },
  {
    id: 'approved',
    meta: {
      label: 'تأییدشده',
      colorVar: 'var(--zohor-status-published)',
      surfaceClass: 'bg-[#EEF4F0]',
      borderClass: 'border-[#CCE0D3]',
    },
  },
  {
    id: 'needs_revision',
    meta: {
      label: 'نیازمند اصلاح',
      colorVar: '#7A5934',
      surfaceClass: 'bg-[#FAF5EC]',
      borderClass: 'border-[#E5D5BF]',
    },
  },
  {
    id: 'rejected',
    meta: {
      label: 'ردشده',
      colorVar: 'var(--zohor-status-revision)',
      surfaceClass: 'bg-[#FAF0ED]',
      borderClass: 'border-[#E8CFC9]',
    },
  },
  {
    id: 'archived',
    meta: {
      label: 'بایگانی‌شده',
      colorVar: 'var(--zohor-status-archived)',
      surfaceClass: 'bg-[#F2F0EE]',
      borderClass: 'border-[#DBD7D2]',
    },
  },
];

export const MODERATION_STATUS_MAP: Record<ModerationStatus, StatusBadgeStyle> =
  MODERATION_STATUSES.reduce(
    (acc, item) => {
      acc[item.id] = item.meta;
      return acc;
    },
    {} as Record<ModerationStatus, StatusBadgeStyle>,
  );

export const PUBLISH_STATUSES: { id: PublishStatus; meta: StatusBadgeStyle }[] = [
  {
    id: 'unpublished',
    meta: {
      label: 'منتشرنشده',
      colorVar: 'var(--zohor-status-draft)',
      surfaceClass: 'bg-[#F3F0EB]',
      borderClass: 'border-[#DDD6CC]',
    },
  },
  {
    id: 'ready_to_publish',
    meta: {
      label: 'آماده انتشار',
      colorVar: '#6B5340',
      surfaceClass: 'bg-[#F7F1E8]',
      borderClass: 'border-[#DFD1BF]',
    },
  },
  {
    id: 'published',
    meta: {
      label: 'منتشرشده',
      colorVar: 'var(--zohor-status-published)',
      surfaceClass: 'bg-[#EEF4F0]',
      borderClass: 'border-[#CCE0D3]',
    },
  },
];

export const PUBLISH_STATUS_MAP: Record<PublishStatus, StatusBadgeStyle> =
  PUBLISH_STATUSES.reduce(
    (acc, item) => {
      acc[item.id] = item.meta;
      return acc;
    },
    {} as Record<PublishStatus, StatusBadgeStyle>,
  );

export const QUESTION_ANSWER_STATUSES: {
  id: QuestionAnswerStatus;
  meta: StatusBadgeStyle;
}[] = [
  {
    id: 'unanswered',
    meta: {
      label: 'بدون پاسخ',
      colorVar: 'var(--zohor-status-draft)',
      surfaceClass: 'bg-[#F3F0EB]',
      borderClass: 'border-[#DDD6CC]',
    },
  },
  {
    id: 'drafting',
    meta: {
      label: 'پاسخ در حال تهیه',
      colorVar: '#7A5934',
      surfaceClass: 'bg-[#FAF5EC]',
      borderClass: 'border-[#E5D5BF]',
    },
  },
  {
    id: 'ready_for_review',
    meta: {
      label: 'پاسخ آماده بررسی',
      colorVar: 'var(--zohor-status-scheduled)',
      surfaceClass: 'bg-[#EFF2F7]',
      borderClass: 'border-[#CFD7E5]',
    },
  },
  {
    id: 'approved',
    meta: {
      label: 'پاسخ تأییدشده',
      colorVar: '#6B5340',
      surfaceClass: 'bg-[#F7F1E8]',
      borderClass: 'border-[#DFD1BF]',
    },
  },
  {
    id: 'published',
    meta: {
      label: 'پاسخ منتشرشده',
      colorVar: 'var(--zohor-status-published)',
      surfaceClass: 'bg-[#EEF4F0]',
      borderClass: 'border-[#CCE0D3]',
    },
  },
];

export const QUESTION_ANSWER_STATUS_MAP: Record<
  QuestionAnswerStatus,
  StatusBadgeStyle
> = QUESTION_ANSWER_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item.meta;
    return acc;
  },
  {} as Record<QuestionAnswerStatus, StatusBadgeStyle>,
);

export const OFFICIAL_REPLY_STATUS_LABELS: Record<OfficialReplyStatus, string> = {
  draft: 'پیش‌نویس',
  ready_for_review: 'آماده بررسی انسانی',
  approved: 'تأییدشده (منتشرنشده)',
  published: 'منتشرشده',
};

export const SUBMITTER_TYPE_LABELS: Record<SubmitterType, string> = {
  registered: 'کاربر دارای حساب',
  guest: 'مهمان',
};

export const INTERACTION_TOPICS: string[] = [
  'مبانی قرآنی مهدویت',
  'تاریخ غیبت صغری و کبری',
  'علائم و شرایط ظهور',
  'انتظار سازنده و مسئولیت اجتماعی',
  'کتاب‌شناسی و منابع متقدم',
  'عدالت جهانی در عصر ظهور',
];

export const ADMIN_ROLE_POLICIES: Record<
  AdminRolePreview,
  {
    label: string;
    scopeSummary: string;
    allowedCapabilities: string[];
    restrictedCapabilities: string[];
  }
> = {
  super_admin: {
    label: 'مدیر کل',
    scopeSummary:
      'دسترسی کامل در نمای نمایشی پنل (محتوا، بنرها، تعاملات کاربران و تنظیمات سامانه).',
    allowedCapabilities: [
      'مدیریت نظرات، پاسخ‌های کاربران و پرسش‌ها',
      'تأیید و انتشار پاسخ‌های رسمی ZOHOR',
      'دسترسی به بخش تنظیمات سامانه',
    ],
    restrictedCapabilities: [],
  },
  content_manager: {
    label: 'مدیر محتوا',
    scopeSummary:
      'مجاز به مدیریت محتوا، بنرها، نظرات، پاسخ‌ها و پرسش‌های کاربران؛ بدون دسترسی به تنظیمات و مدیریت کاربران.',
    allowedCapabilities: [
      'بررسی، تأیید، اصلاح، رد و بایگانی نظرات و پاسخ‌های کاربران',
      'مدیریت پرسش‌ها و تهیه یا بررسی پاسخ رسمی ZOHOR',
    ],
    restrictedCapabilities: [
      'مدیریت کاربران',
      'نقش‌ها و سطح دسترسی',
      'تنظیمات امنیتی',
      'اطلاعات اصلی سامانه و بخش تنظیمات',
    ],
  },
};

/**
 * Rule: Approving a comment/reply/question NEVER auto-publishes it.
 * Moving to any non-approved moderation status removes publication visibility.
 */
export function derivePublishStatusAfterModeration(
  nextModeration: ModerationStatus,
  currentPublish: PublishStatus,
): PublishStatus {
  if (nextModeration === 'approved') {
    return currentPublish === 'published' ? 'published' : 'ready_to_publish';
  }
  return 'unpublished';
}

export function canPublishModeratedItem(
  moderationStatus: ModerationStatus,
): boolean {
  return moderationStatus === 'approved';
}

/**
 * Rule: Only explicitly approved AND published replies appear in public threads.
 */
export function isReplyPubliclyVisible(reply: CommentReplyItem): boolean {
  return (
    reply.moderationStatus === 'approved' && reply.publishStatus === 'published'
  );
}

export function deriveQuestionAnswerStatus(
  reply: OfficialReplyRecord | null,
): QuestionAnswerStatus {
  if (!reply) return 'unanswered';
  switch (reply.status) {
    case 'draft':
      return 'drafting';
    case 'ready_for_review':
      return 'ready_for_review';
    case 'approved':
      return 'approved';
    case 'published':
      return 'published';
  }
}

export function formatInteractionDateTime(dateTimeStr: string): string {
  if (!dateTimeStr) return 'تعیین نشده';
  const parsed = new Date(dateTimeStr);
  if (Number.isNaN(parsed.getTime())) return 'تعیین نشده';

  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(parsed)
    .replace(/\s*[,،]\s*/, ' · ');
}

export function nowIsoLocal(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}
