import { formatPersianNumber } from '../i18n/fa';
import type { ContentStatusItem } from '../types/admin';

interface ContentStatusSummaryProps {
  title: string;
  subtitle: string;
  totalLabel: string;
  unitLabel: string;
  items: ContentStatusItem[];
}

export function ContentStatusSummary({
  title,
  subtitle,
  totalLabel,
  unitLabel,
  items,
}: ContentStatusSummaryProps) {
  const totalCount = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      aria-labelledby="zohor-content-status-heading"
      className="zohor-card flex h-full flex-col justify-between overflow-hidden"
    >
      <div className="border-b border-zohor-border px-5 py-4 sm:px-6">
        <h2
          id="zohor-content-status-heading"
          className="text-[15px] font-semibold text-zohor-text"
        >
          {title}
        </h2>
        <p className="mt-0.5 text-[12px] text-zohor-secondary">{subtitle}</p>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 px-5 py-5 sm:px-6">
        {items.map((item) => {
          const sharePercent =
            totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;

          return (
            <div key={item.status}>
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-[13px] font-medium text-zohor-text">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-zohor-border-strong" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[11.5px] text-zohor-secondary">
                    {item.description}
                  </span>
                </div>

                <div className="zohor-numerals flex shrink-0 items-baseline gap-1.5 text-[12.5px]">
                  <span className="font-semibold text-zohor-text">
                    {formatPersianNumber(item.count)}
                  </span>
                  <span className="text-[11px] text-zohor-secondary">
                    ({formatPersianNumber(sharePercent)}٪)
                  </span>
                </div>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zohor-cream-subtle"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(sharePercent, item.count > 0 ? 4 : 0)}%`,
                    backgroundColor: item.toneToken,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-zohor-border bg-zohor-cream-subtle/50 px-5 py-3.5 sm:px-6 text-[12px]">
        <span className="text-zohor-secondary">{totalLabel}</span>
        <span className="zohor-numerals font-semibold text-zohor-text">
          {formatPersianNumber(totalCount)} {unitLabel}
        </span>
      </div>
    </section>
  );
}
