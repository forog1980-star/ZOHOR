import { History } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { AUDIT_EVENT_LABELS, getUserDisplayLabel } from '../metadata';
import type { WorkflowAuditEvent } from '../types';

export function WorkflowTimeline({ events }: { events: WorkflowAuditEvent[] }) {
  return (
    <section
      aria-label="تاریخچه و سابقه تغییرات پرونده"
      data-testid="workflow-timeline"
      className="zohor-card p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-zohor-border pb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <h3 className="text-[14.5px] font-semibold text-zohor-text">
            تاریخچه و Audit Trail (حفظ غیرقابل حذف در حافظه موقت)
          </h3>
        </div>
        <span
          className="zohor-numerals text-[12px] text-zohor-secondary"
          data-testid="workflow-timeline-count"
        >
          {formatPersianNumber(events.length)} رویداد ثبت‌شده
        </span>
      </div>

      <ol className="space-y-3">
        {[...events].reverse().map((ev) => (
          <li
            key={ev.id}
            className="rounded-lg border border-zohor-border/80 bg-zohor-cream-subtle/50 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-semibold text-zohor-text">
                {AUDIT_EVENT_LABELS[ev.kind]}
              </span>
              <span className="zohor-numerals text-[11px] text-zohor-secondary">
                {ev.timestampLabel}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] leading-6 text-zohor-text/90">
              {ev.summary}
            </p>
            {ev.detail && (
              <p className="mt-1 text-[12px] leading-6 text-zohor-secondary">
                {ev.detail}
              </p>
            )}
            <div className="mt-1.5 text-[11px] text-zohor-secondary">
              اقدام‌کننده: {getUserDisplayLabel(ev.actorUserId)}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
