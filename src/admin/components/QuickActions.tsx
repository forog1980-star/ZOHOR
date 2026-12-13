import {
  ArrowUpLeft,
  BookOpenCheck,
  FilePlus2,
  MessageSquareQuote,
  PanelTop,
} from 'lucide-react';
import type { QuickActionItem } from '../types/admin';

interface QuickActionsProps {
  title: string;
  subtitle: string;
  statusHint: string;
  items: QuickActionItem[];
  onTriggerAction: (item: QuickActionItem) => void;
}

function ActionIcon({ icon }: { icon: QuickActionItem['icon'] }) {
  const className =
    'h-[18px] w-[18px] text-zohor-primary transition-colors duration-150 group-hover:text-zohor-primary-hover';

  switch (icon) {
    case 'add_content':
      return <FilePlus2 className={className} strokeWidth={1.65} />;
    case 'manage_banners':
      return <PanelTop className={className} strokeWidth={1.65} />;
    case 'review_comments':
      return <MessageSquareQuote className={className} strokeWidth={1.65} />;
    case 'view_published':
      return <BookOpenCheck className={className} strokeWidth={1.65} />;
  }
}

export function QuickActions({
  title,
  subtitle,
  statusHint,
  items,
  onTriggerAction,
}: QuickActionsProps) {
  return (
    <section aria-labelledby="zohor-quick-actions-heading">
      <div className="mb-3.5 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2
            id="zohor-quick-actions-heading"
            className="text-[15px] font-semibold text-zohor-text"
          >
            {title}
          </h2>
          <p className="mt-0.5 text-[12px] text-zohor-secondary">{subtitle}</p>
        </div>
        <span className="text-[11.5px] text-zohor-secondary">{statusHint}</span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => onTriggerAction(action)}
              className="zohor-card zohor-card-interactive group flex w-full flex-col items-stretch justify-between p-4.5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
            >
              <div className="flex w-full items-center justify-between gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zohor-cream-subtle transition-colors duration-150 group-hover:bg-zohor-cream"
                  aria-hidden="true"
                >
                  <ActionIcon icon={action.icon} />
                </span>
                <ArrowUpLeft
                  className="h-4 w-4 text-zohor-secondary/70 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zohor-primary"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-4 w-full text-right">
                <div className="text-[13.5px] font-medium text-zohor-text">
                  {action.title}
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-zohor-secondary">
                  {action.description}
                </p>
              </div>
            </button>
        ))}
      </div>
    </section>
  );
}
