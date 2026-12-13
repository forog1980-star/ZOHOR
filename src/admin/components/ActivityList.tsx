import type { ActivityRecord } from '../types/admin';

interface ActivityListProps {
  title: string;
  subtitle: string;
  items: ActivityRecord[];
}

export function ActivityList({ title, subtitle, items }: ActivityListProps) {
  return (
    <section
      aria-labelledby="zohor-recent-activities-heading"
      className="zohor-card flex h-full flex-col overflow-hidden"
    >
      <div className="border-b border-zohor-border px-5 py-4 sm:px-6">
        <h2
          id="zohor-recent-activities-heading"
          className="text-[15px] font-semibold text-zohor-text"
        >
          {title}
        </h2>
        <p className="mt-0.5 text-[12px] text-zohor-secondary">{subtitle}</p>
      </div>

      <ul className="flex-1 divide-y divide-zohor-border">
        {items.map((activity) => (
          <li
            key={activity.id}
            className="px-5 py-3.5 sm:px-6 transition-colors duration-150 hover:bg-zohor-cream-subtle/55"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-zohor-text">
                  {activity.title}
                </div>
                <p className="mt-0.5 truncate text-[12.5px] text-zohor-secondary">
                  {activity.subject}
                </p>
              </div>

              <div className="zohor-numerals flex shrink-0 items-center gap-1.5 text-[11.5px] text-zohor-secondary">
                <span>{activity.actor}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{activity.timeLabel}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
