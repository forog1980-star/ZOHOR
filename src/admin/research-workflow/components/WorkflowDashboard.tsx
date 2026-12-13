import { Info } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { WORKFLOW_RECORD_TYPE_MAP, WORKFLOW_STAGE_MAP } from '../metadata';
import type { ResearchWorkflowRecord, WorkflowStage } from '../types';
import { WorkflowStatusBadge } from './WorkflowStatusBadge';

interface WorkflowDashboardProps {
  records: ResearchWorkflowRecord[];
  activeStageFilter: WorkflowStage | 'all';
  onFilterByStage: (stage: WorkflowStage | 'all') => void;
  onOpenRecord: (record: ResearchWorkflowRecord) => void;
}

export function WorkflowDashboard({
  records,
  activeStageFilter,
  onFilterByStage,
  onOpenRecord,
}: WorkflowDashboardProps) {
  const count = (stages: WorkflowStage[]) =>
    records.filter((r) => stages.includes(r.stage)).length;

  const metricTiles: Array<{
    id: string;
    label: string;
    value: number;
    targetStage: WorkflowStage;
    tone: string;
  }> = [
    {
      id: 'drafts',
      label: 'پیش‌نویس‌ها',
      value: count(['draft', 'submitted']),
      targetStage: 'draft',
      tone: 'var(--zohor-status-draft)',
    },
    {
      id: 'pending',
      label: 'در انتظار بررسی',
      value: count(['pending_initial_review']),
      targetStage: 'pending_initial_review',
      tone: 'var(--zohor-status-review)',
    },
    {
      id: 'in_review',
      label: 'در حال بررسی',
      value: count(['in_review']),
      targetStage: 'in_review',
      tone: 'var(--zohor-status-review)',
    },
    {
      id: 'needs_revision',
      label: 'نیازمند اصلاح',
      value: count(['needs_revision']),
      targetStage: 'needs_revision',
      tone: 'var(--zohor-status-revision)',
    },
    {
      id: 'independent',
      label: 'در انتظار بازبینی مستقل',
      value: count(['ready_for_independent_review', 'in_independent_review']),
      targetStage: 'ready_for_independent_review',
      tone: 'var(--zohor-status-independent)',
    },
    {
      id: 'disagreement',
      label: 'دارای اختلاف نظر',
      value: count(['has_disagreement']),
      targetStage: 'has_disagreement',
      tone: 'var(--zohor-status-withdrawn)',
    },
    {
      id: 'approved',
      label: 'تأیید علمی‌شده',
      value: count(['scientifically_approved']),
      targetStage: 'scientifically_approved',
      tone: 'var(--zohor-status-approved)',
    },
    {
      id: 'ready_publish',
      label: 'آماده انتشار',
      value: count(['ready_for_publish', 'scheduled']),
      targetStage: 'ready_for_publish',
      tone: 'var(--zohor-status-scheduled)',
    },
    {
      id: 'published',
      label: 'منتشرشده',
      value: count(['published']),
      targetStage: 'published',
      tone: 'var(--zohor-status-published)',
    },
  ];

  const actionQueue = records.filter((r) => WORKFLOW_STAGE_MAP[r.stage].needsAction);

  return (
    <div className="space-y-5">
      {/* 9-metric scholarly workflow overview */}
      <section
        aria-label="آمار داشبورد گردش کار پژوهش"
        className="zohor-card p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {metricTiles.map((tile) => {
            const isActive = activeStageFilter === tile.targetStage;
            return (
              <button
                key={tile.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`workflow-stat-${tile.id}`}
                onClick={() =>
                  onFilterByStage(isActive ? 'all' : tile.targetStage)
                }
                className={`rounded-lg border p-3 text-right transition-colors ${
                  isActive
                    ? 'border-zohor-primary bg-zohor-cream/70'
                    : 'border-zohor-border bg-zohor-surface hover:bg-zohor-cream-subtle'
                }`}
              >
                <div className="text-[11.5px] leading-5 text-zohor-secondary">
                  {tile.label}
                </div>
                <div
                  className="zohor-numerals mt-1.5 text-[19px] font-semibold leading-none"
                  style={{ color: tile.tone }}
                >
                  {formatPersianNumber(tile.value)}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 border-t border-zohor-border pt-3.5 text-[12px] leading-6 text-zohor-secondary">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
            strokeWidth={1.75}
          />
          <p>
            <strong className="font-medium text-zohor-text">
              اصل حاکمیتی گردش کار علمی ZOHOR:
            </strong>{' '}
            تأیید علمی از انتشار جداست و هیچ رکوردی با تغییر ظاهری برچسب به‌صورت
            خودکار منتشر نمی‌شود. بازبین مستقل باید شخصی متفاوت از ثبت‌کننده و
            ارزیاب اولیه باشد و اختلاف‌های علمی با حفظ کامل نظرات قبلی مستند
            می‌شوند.
          </p>
        </div>
      </section>

      {/* Action-needed queue */}
      {actionQueue.length > 0 && (
        <section
          aria-label="فهرست کارهای نیازمند اقدام"
          className="zohor-card p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-zohor-text">
              کارهای نیازمند اقدام پژوهشی و تصمیم‌گیری
            </h2>
            <span className="zohor-numerals text-[12px] text-zohor-secondary">
              {formatPersianNumber(actionQueue.length)} مورد فعال
            </span>
          </div>

          <ul className="divide-y divide-zohor-border/75">
            {actionQueue.slice(0, 5).map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between first:pt-1 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(item)}
                    className="block w-full truncate text-right text-[13px] font-medium text-zohor-text hover:text-zohor-primary"
                  >
                    {item.title}
                  </button>
                  <div className="mt-0.5 text-[11.5px] text-zohor-secondary">
                    {WORKFLOW_RECORD_TYPE_MAP[item.recordType].label} ·{' '}
                    <span className="font-mono" dir="ltr">
                      {item.id}
                    </span>{' '}
                    · {item.updatedAtLabel}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <WorkflowStatusBadge stage={item.stage} compact />
                  <button
                    type="button"
                    onClick={() => onOpenRecord(item)}
                    className="inline-flex h-7 items-center rounded-md border border-zohor-border bg-zohor-surface px-2.5 text-[11.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    بررسی
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
