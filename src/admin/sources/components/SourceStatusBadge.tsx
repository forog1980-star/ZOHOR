import { RIGHTS_LICENSE_MAP, SOURCE_VERIFICATION_MAP } from '../metadata';
import type { RightsLicenseStatus, SourceVerificationStatus } from '../types';

interface SourceStatusBadgeProps {
  status: SourceVerificationStatus;
  compact?: boolean;
}

export function SourceStatusBadge({
  status,
  compact = false,
}: SourceStatusBadgeProps) {
  const meta = SOURCE_VERIFICATION_MAP[status];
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

interface SourceLicenseBadgeProps {
  status: RightsLicenseStatus;
  compact?: boolean;
}

export function SourceLicenseBadge({
  status,
  compact = false,
}: SourceLicenseBadgeProps) {
  const meta = RIGHTS_LICENSE_MAP[status];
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
