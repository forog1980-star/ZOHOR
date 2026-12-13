import { TOPIC_STATUS_MAP } from '../metadata';
import type { TopicStatus } from '../types';

interface TopicStatusBadgeProps {
  status: TopicStatus;
  compact?: boolean;
}

export function TopicStatusBadge({
  status,
  compact = false,
}: TopicStatusBadgeProps) {
  const meta = TOPIC_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border font-medium whitespace-nowrap shrink-0 ${meta.surfaceClass} ${meta.borderClass} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-[11.5px]'
      }`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}
