import { Eye, Plus } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { getUserDisplayLabel, WORKFLOW_RECORD_TYPE_MAP } from '../metadata';
import type { ResearchWorkflowRecord } from '../types';
import {
  PublicationStateBadge,
  ScientificStateBadge,
  WorkflowStatusBadge,
} from './WorkflowStatusBadge';

interface WorkflowListProps {
  records: ResearchWorkflowRecord[];
  hasActiveFilters: boolean;
  onOpen: (record: ResearchWorkflowRecord) => void;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function WorkflowList({
  records,
  hasActiveFilters,
  onOpen,
  onCreateNew,
  onResetFilters,
}: WorkflowListProps) {
  if (records.length === 0) {
    return (
      <section className="zohor-card p-10 text-center">
        <p className="text-[14.5px] font-semibold text-zohor-text">
          {hasActiveFilters
            ? 'هیچ پرونده پژوهشی با فیلترهای انتخاب‌شده یافت نشد'
            : 'پرونده‌ای در گردش کار پژوهش ثبت نشده است'}
        </p>
        <div className="mt-4 flex justify-center">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              بازنشانی فیلترها
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>ایجاد پرونده گردش کار جدید</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="فهرست پرونده‌های گردش کار پژوهش"
      className="zohor-card overflow-hidden"
    >
      {/* Desktop Table */}
      <div className="hidden xl:block">
        <table className="w-full table-fixed border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/80 text-[12px] font-medium text-zohor-secondary">
              <th className="w-[32%] px-4 py-3 font-medium">عنوان پرونده و شناسه</th>
              <th className="w-[12%] px-3 py-3 font-medium">نوع رکورد</th>
              <th className="w-[15%] px-3 py-3 font-medium">مرحله فعلی</th>
              <th className="w-[20%] px-3 py-3 font-medium">تفکیک علمی / انتشار</th>
              <th className="w-[13%] px-3 py-3 font-medium">ارزیابی و مسئول</th>
              <th className="w-[8%] px-3 py-3 text-center font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border/75">
            {records.map((rec) => (
              <tr
                key={rec.id}
                data-testid={`workflow-row-${rec.id}`}
                className="transition-colors hover:bg-zohor-cream-subtle/45"
              >
                <td className="px-4 py-3.5 align-top">
                  <button
                    type="button"
                    onClick={() => onOpen(rec)}
                    className="block w-full truncate text-right text-[13px] font-semibold text-zohor-text hover:text-zohor-primary"
                  >
                    {rec.title}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-zohor-secondary">
                    <span className="font-mono" dir="ltr">
                      {rec.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="zohor-numerals">
                      {formatPersianNumber(rec.evaluations.length)} ارزیابی
                    </span>
                    {rec.disagreements.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className="zohor-numerals font-medium"
                          style={{ color: 'var(--zohor-status-withdrawn)' }}
                        >
                          {formatPersianNumber(rec.disagreements.length)} اختلاف ثبت‌شده
                        </span>
                      </>
                    )}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="text-[12.5px] font-medium text-zohor-text">
                    {WORKFLOW_RECORD_TYPE_MAP[rec.recordType].label}
                  </div>
                  <div className="zohor-numerals mt-0.5 text-[11px] text-zohor-secondary">
                    {formatPersianNumber(rec.sourceIds.length)} منبع ·{' '}
                    {formatPersianNumber(rec.topicIds.length)} موضوع
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <WorkflowStatusBadge stage={rec.stage} compact />
                  <div className="zohor-numerals mt-1 text-[11px] text-zohor-secondary">
                    {rec.updatedAtLabel}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="flex flex-col items-start gap-1">
                    <ScientificStateBadge state={rec.scientificStatus} compact />
                    <PublicationStateBadge state={rec.publicationStatus} compact />
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top text-[11.5px] text-zohor-secondary">
                  <div className="truncate text-zohor-text">
                    {getUserDisplayLabel(rec.responsibilities.leadResearcherUserId)}
                  </div>
                  <div className="mt-0.5 truncate">
                    بازبین:{' '}
                    {rec.responsibilities.independentReviewerUserId
                      ? getUserDisplayLabel(
                          rec.responsibilities.independentReviewerUserId,
                        )
                      : 'تعیین‌نشده'}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top text-center">
                  <button
                    type="button"
                    onClick={() => onOpen(rec)}
                    data-testid={`workflow-open-${rec.id}`}
                    aria-label={`باز کردن پرونده ${rec.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tablet & Mobile Cards */}
      <div className="divide-y divide-zohor-border xl:hidden">
        {records.map((rec) => (
          <article key={rec.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpen(rec)}
                  className="block w-full text-right text-[13.5px] font-semibold text-zohor-text hover:text-zohor-primary"
                >
                  {rec.title}
                </button>
                <div className="mt-0.5 text-[11.5px] text-zohor-secondary">
                  {WORKFLOW_RECORD_TYPE_MAP[rec.recordType].label} ·{' '}
                  <span className="font-mono" dir="ltr">
                    {rec.id}
                  </span>
                </div>
              </div>
              <WorkflowStatusBadge stage={rec.stage} compact />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <ScientificStateBadge state={rec.scientificStatus} compact />
              <PublicationStateBadge state={rec.publicationStatus} compact />
            </div>

            <div className="flex items-center justify-between border-t border-zohor-border/70 pt-2.5 text-[11.5px] text-zohor-secondary">
              <span className="zohor-numerals">
                {formatPersianNumber(rec.evaluations.length)} ارزیابی ·{' '}
                {rec.updatedAtLabel}
              </span>
              <button
                type="button"
                onClick={() => onOpen(rec)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-text"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>بررسی پرونده</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
