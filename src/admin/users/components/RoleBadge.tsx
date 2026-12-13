import { ROLE_DEFINITION_MAP } from '../metadata';
import type { AdminRoleId } from '../types';

export function RoleBadge({
  role,
  compact = false,
}: {
  role: AdminRoleId;
  compact?: boolean;
}) {
  const def = ROLE_DEFINITION_MAP[role];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{
        color: def.toneToken,
        borderColor: `color-mix(in srgb, ${def.toneToken} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${def.toneToken} 10%, transparent)`,
      }}
    >
      {def.label}
    </span>
  );
}
