import { BANNER_DISPLAY_STATUS_MAP } from '../metadata';
import type { BannerDisplayStatus } from '../types';

interface BannerStatusBadgeProps {
  status: BannerDisplayStatus;
}

export function BannerStatusBadge({ status }: BannerStatusBadgeProps) {
  const meta = BANNER_DISPLAY_STATUS_MAP[status];

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${meta.surfaceClass} ${meta.borderClass}`}
      style={{ color: meta.colorVar }}
    >
      {meta.label}
    </span>
  );
}
