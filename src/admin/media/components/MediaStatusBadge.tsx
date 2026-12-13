import type { RightsLicenseStatus } from '../../sources/types';
import {
  MEDIA_HOSTING_MAP,
  MEDIA_PUBLISH_STATUS_MAP,
  MEDIA_RIGHTS_MAP,
} from '../metadata';
import type { MediaHostingMode, MediaPublishStatus } from '../types';

export function MediaPublishStatusBadge({
  status,
  compact = false,
}: {
  status: MediaPublishStatus;
  compact?: boolean;
}) {
  const meta = MEDIA_PUBLISH_STATUS_MAP[status];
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

export function MediaRightsStatusBadge({
  status,
  compact = false,
}: {
  status: RightsLicenseStatus;
  compact?: boolean;
}) {
  const meta = MEDIA_RIGHTS_MAP[status];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${meta.surfaceClass} ${meta.borderClass} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}

export function MediaHostingBadge({ mode }: { mode: MediaHostingMode }) {
  const meta = MEDIA_HOSTING_MAP[mode];
  const tone =
    mode === 'referenced'
      ? 'var(--zohor-status-published)'
      : 'var(--zohor-status-scheduled)';

  return (
    <span
      className="inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium"
      style={{
        color: tone,
        borderColor: `color-mix(in srgb, ${tone} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${tone} 9%, transparent)`,
      }}
    >
      {meta.shortLabel}
    </span>
  );
}
