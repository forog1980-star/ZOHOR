import {
  MODERATION_STATUS_MAP,
  OFFICIAL_REPLY_STATUS_LABELS,
  PUBLISH_STATUS_MAP,
  QUESTION_ANSWER_STATUS_MAP,
} from '../metadata';
import type {
  ModerationStatus,
  OfficialReplyStatus,
  PublishStatus,
  QuestionAnswerStatus,
} from '../types';

export function ModerationStatusBadge({
  status,
}: {
  status: ModerationStatus;
}) {
  const meta = MODERATION_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.surfaceClass} ${meta.borderClass}`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}

export function PublishStatusBadge({ status }: { status: PublishStatus }) {
  const meta = PUBLISH_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.surfaceClass} ${meta.borderClass}`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}

export function QuestionAnswerStatusBadge({
  status,
}: {
  status: QuestionAnswerStatus;
}) {
  const meta = QUESTION_ANSWER_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.surfaceClass} ${meta.borderClass}`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}

export function OfficialReplyStatusBadge({
  status,
}: {
  status: OfficialReplyStatus;
}) {
  const styleByStatus: Record<
    OfficialReplyStatus,
    { colorVar: string; surfaceClass: string; borderClass: string }
  > = {
    draft: {
      colorVar: '#7A5934',
      surfaceClass: 'bg-[#FAF5EC]',
      borderClass: 'border-[#E5D5BF]',
    },
    ready_for_review: {
      colorVar: 'var(--zohor-status-scheduled)',
      surfaceClass: 'bg-[#EFF2F7]',
      borderClass: 'border-[#CFD7E5]',
    },
    approved: {
      colorVar: '#6B5340',
      surfaceClass: 'bg-[#F7F1E8]',
      borderClass: 'border-[#DFD1BF]',
    },
    published: {
      colorVar: 'var(--zohor-status-published)',
      surfaceClass: 'bg-[#EEF4F0]',
      borderClass: 'border-[#CCE0D3]',
    },
  };
  const style = styleByStatus[status];

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${style.surfaceClass} ${style.borderClass}`}
      style={{ color: style.colorVar }}
    >
      {OFFICIAL_REPLY_STATUS_LABELS[status]}
    </span>
  );
}
