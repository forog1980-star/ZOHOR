import { USER_STATUS_MAP } from '../metadata';
import type { UserAccountStatus } from '../types';

export function UserStatusBadge({
  status,
  compact = false,
}: {
  status: UserAccountStatus;
  compact?: boolean;
}) {
  const meta = USER_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{
        color: meta.toneToken,
        borderColor: `color-mix(in srgb, ${meta.toneToken} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${meta.toneToken} 10%, transparent)`,
      }}
    >
      {meta.label}
    </span>
  );
}
