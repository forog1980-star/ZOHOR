import {
  BookCheck,
  Clock3,
  MessageSquareMore,
  PanelTop,
} from 'lucide-react';
import { formatPersianNumber } from '../i18n/fa';
import type { DashboardStatItem } from '../types/admin';

interface StatCardProps {
  item: DashboardStatItem;
  sampleLabel: string;
  onSelect: () => void;
}

function StatIcon({ icon }: { icon: DashboardStatItem['icon'] }) {
  const className = 'h-[18px] w-[18px] text-zohor-primary';
  switch (icon) {
    case 'published':
      return <BookCheck className={className} strokeWidth={1.65} />;
    case 'review':
      return <Clock3 className={className} strokeWidth={1.65} />;
    case 'comments':
      return <MessageSquareMore className={className} strokeWidth={1.65} />;
    case 'banners':
      return <PanelTop className={className} strokeWidth={1.65} />;
  }
}

export function StatCard({ item, sampleLabel, onSelect }: StatCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="zohor-card zohor-card-interactive group flex w-full flex-col items-stretch justify-between p-5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
    >
      <div className="flex w-full items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-zohor-secondary transition-colors duration-150 group-hover:text-zohor-text">
          {item.label}
        </span>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zohor-cream-subtle transition-colors duration-150 group-hover:bg-zohor-cream"
          aria-hidden="true"
        >
          <StatIcon icon={item.icon} />
        </span>
      </div>

      <div className="mt-4 w-full text-right">
        <div className="zohor-numerals text-[28px] font-semibold tracking-tight text-zohor-text leading-none">
          {formatPersianNumber(item.value)}
        </div>
        <div className="mt-2.5 flex w-full items-center gap-1.5 text-[11.5px] text-zohor-secondary">
          <span className="truncate">{item.contextNote}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{sampleLabel}</span>
        </div>
      </div>
    </button>
  );
}
