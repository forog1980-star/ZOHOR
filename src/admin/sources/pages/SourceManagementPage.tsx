import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { CheckCircle2, Info, Plus, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  SourceConfirmDialog,
  type SourceDialogKind,
} from '../components/SourceConfirmDialog';
import { SourceDetailView } from '../components/SourceDetailView';
import { SourceFilters } from '../components/SourceFilters';
import { SourceForm } from '../components/SourceForm';
import { SourceList } from '../components/SourceList';
import { SourceStatusBadge } from '../components/SourceStatusBadge';
import {
  formatPersianTimestamp,
  getSourcePrimaryCreator,
  hasRightsRestriction,
  SOURCE_TYPE_MAP,
  SOURCE_TYPES,
  SOURCE_VERIFICATION_MAP,
} from '../metadata';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../sampleSourceData';
import type {
  ScientificSource,
  SourceFilterState,
  SourceType,
  SourceVerificationStatus,
} from '../types';

type SourceViewMode =
  | { kind: 'list' }
  | { kind: 'create' }
  | { kind: 'edit'; sourceId: string }
  | { kind: 'detail'; sourceId: string };

interface PendingDialogState {
  kind: SourceDialogKind;
  sourceId?: string;
  afterUnsavedAction?: () => void;
}

const INITIAL_FILTERS: SourceFilterState = {
  query: '',
  type: 'all',
  language: 'all',
  verificationStatus: 'all',
  licenseStatus: 'all',
  sortBy: 'updated_desc',
};

const PAGE_SIZE = 6;

export interface SourceManagementPageProps {
  externalSources?: ScientificSource[];
  onSourcesChange?: Dispatch<SetStateAction<ScientificSource[]>>;
}

export function SourceManagementPage({
  externalSources,
  onSourcesChange,
}: SourceManagementPageProps = {}) {
  const [localSources, setLocalSources] = useState<ScientificSource[]>(
    SAMPLE_SCIENTIFIC_SOURCES,
  );
  const sources = externalSources ?? localSources;
  const setSources = onSourcesChange ?? setLocalSources;
  const [filters, setFilters] = useState<SourceFilterState>(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<SourceViewMode>({ kind: 'list' });
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [dialogState, setDialogState] = useState<PendingDialogState | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.type !== 'all' ||
    filters.language !== 'all' ||
    filters.verificationStatus !== 'all' ||
    filters.licenseStatus !== 'all' ||
    filters.sortBy !== 'updated_desc';

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rightsRestricted = 0;
    const countByType = new Map<SourceType, number>();

    for (const item of sources) {
      if (item.verificationStatus === 'pending_review') pending += 1;
      if (item.verificationStatus === 'approved_for_use') approved += 1;
      if (hasRightsRestriction(item)) rightsRestricted += 1;
      countByType.set(item.type, (countByType.get(item.type) ?? 0) + 1);
    }

    return {
      total: sources.length,
      pending,
      approved,
      rightsRestricted,
      countByType,
    };
  }, [sources]);

  const recentSources = useMemo(
    () =>
      [...sources]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 4),
    [sources],
  );

  const filteredSources = useMemo(() => {
    const normalizedQuery = filters.query.trim().toLowerCase();

    const matched = sources.filter((item) => {
      if (filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.language !== 'all' && item.language !== filters.language)
        return false;
      if (
        filters.verificationStatus !== 'all' &&
        item.verificationStatus !== filters.verificationStatus
      ) {
        return false;
      }
      if (
        filters.licenseStatus !== 'all' &&
        item.rights.usagePermissionStatus !== filters.licenseStatus
      ) {
        return false;
      }

      if (normalizedQuery) {
        const creator = getSourcePrimaryCreator(item);
        const haystack = [
          item.id,
          item.persianTitle,
          item.originalTitle,
          item.arabicTitle,
          item.englishTitle,
          creator,
          item.shortDescription,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case 'updated_desc':
          return b.updatedAt.localeCompare(a.updatedAt);
        case 'updated_asc':
          return a.updatedAt.localeCompare(b.updatedAt);
        case 'created_desc':
          return b.createdAt.localeCompare(a.createdAt);
        case 'title_asc':
          return a.persianTitle.localeCompare(b.persianTitle, 'fa');
      }
    });
  }, [sources, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredSources.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedSources = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSources.slice(start, start + PAGE_SIZE);
  }, [filteredSources, safePage]);

  const dialogSource = useMemo(() => {
    if (!dialogState?.sourceId) return null;
    return sources.find((item) => item.id === dialogState.sourceId) ?? null;
  }, [dialogState, sources]);

  const handleFilterChange = (next: SourceFilterState) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const runWithUnsavedGuard = (action: () => void) => {
    if ((viewMode.kind === 'create' || viewMode.kind === 'edit') && isFormDirty) {
      setDialogState({
        kind: 'unsaved',
        afterUnsavedAction: action,
      });
      return;
    }
    action();
  };

  const handleSaveSource = (saved: ScientificSource) => {
    setSources((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      return [saved, ...prev];
    });
    setCurrentPage(1);
    setIsFormDirty(false);
    setViewMode({ kind: 'detail', sourceId: saved.id });
    setFeedbackMessage(
      `منبع علمی «${saved.persianTitle}» با شناسه ${saved.id} به‌صورت آزمایشی در حافظه موقت کتابخانه ذخیره شد.`,
    );
  };

  const handleUpdateVerification = (
    sourceId: string,
    nextStatus: SourceVerificationStatus,
    nextNote: string,
  ) => {
    const nowIso = new Date().toISOString();
    const nowLabel = formatPersianTimestamp(new Date());
    const target = sources.find((item) => item.id === sourceId);

    setSources((prev) =>
      prev.map((item) =>
        item.id === sourceId
          ? {
              ...item,
              verificationStatus: nextStatus,
              verificationNote: nextNote,
              updatedAt: nowIso,
              updatedAtLabel: nowLabel,
            }
          : item,
      ),
    );

    if (target) {
      setFeedbackMessage(
        `وضعیت اعتبارسنجی منبع «${target.persianTitle}» به «${SOURCE_VERIFICATION_MAP[nextStatus].label}» تغییر یافت.`,
      );
    }
  };

  const handleConfirmDialog = () => {
    if (!dialogState) return;

    if (dialogState.kind === 'unsaved') {
      const nextAction = dialogState.afterUnsavedAction;
      setDialogState(null);
      setIsFormDirty(false);
      nextAction?.();
      return;
    }

    if (dialogState.kind === 'archive' && dialogState.sourceId) {
      const target = sources.find((item) => item.id === dialogState.sourceId);
      if (target) {
        const nowIso = new Date().toISOString();
        const nowLabel = formatPersianTimestamp(new Date());
        setSources((prev) =>
          prev.map((item) =>
            item.id === target.id
              ? {
                  ...item,
                  verificationStatus: 'archived',
                  updatedAt: nowIso,
                  updatedAtLabel: nowLabel,
                }
              : item,
          ),
        );
        setFeedbackMessage(
          `منبع علمی «${target.persianTitle}» بدون حذف فیزیکی به وضعیت «آرشیوشده» منتقل شد.`,
        );
      }
    }

    setDialogState(null);
  };

  const renderFeedback = () =>
    feedbackMessage ? (
      <div
        role="status"
        data-testid="source-feedback-banner"
        className="flex items-center justify-between gap-3 rounded-xl border border-[#CCE0D3] bg-[#EEF4F0] px-4 py-3 text-[12.5px] text-[#3F5C48]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{feedbackMessage}</span>
        </div>
        <button
          type="button"
          onClick={() => setFeedbackMessage(null)}
          aria-label="بستن اعلان"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-[#DDECE2]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    ) : null;

  if (viewMode.kind === 'create') {
    return (
      <div className="space-y-5">
        <SourceForm
          key="create-source"
          mode="create"
          allSources={sources}
          onDirtyChange={setIsFormDirty}
          onSave={handleSaveSource}
          onCancel={() =>
            runWithUnsavedGuard(() => {
              setIsFormDirty(false);
              setViewMode({ kind: 'list' });
            })
          }
        />
        <SourceConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'unsaved'}
          source={dialogSource}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  if (viewMode.kind === 'edit') {
    const targetSource = sources.find((item) => item.id === viewMode.sourceId);
    if (!targetSource) return null;
    return (
      <div className="space-y-5">
        <SourceForm
          key={`edit-${targetSource.id}`}
          mode="edit"
          initialSource={targetSource}
          allSources={sources}
          onDirtyChange={setIsFormDirty}
          onSave={handleSaveSource}
          onCancel={() =>
            runWithUnsavedGuard(() => {
              setIsFormDirty(false);
              setViewMode({ kind: 'detail', sourceId: targetSource.id });
            })
          }
        />
        <SourceConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'unsaved'}
          source={dialogSource}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  if (viewMode.kind === 'detail') {
    const targetSource = sources.find((item) => item.id === viewMode.sourceId);
    if (!targetSource) return null;
    return (
      <div className="space-y-5">
        {renderFeedback()}
        <SourceDetailView
          key={`${targetSource.id}-${targetSource.updatedAt}`}
          source={targetSource}
          onBack={() => {
            setFeedbackMessage(null);
            setViewMode({ kind: 'list' });
          }}
          onEdit={(item) => {
            setFeedbackMessage(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'edit', sourceId: item.id });
          }}
          onUpdateVerification={handleUpdateVerification}
          onRequestArchive={(item) =>
            setDialogState({ kind: 'archive', sourceId: item.id })
          }
        />
        <SourceConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'archive'}
          source={dialogSource}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[21px] sm:text-[24px] font-semibold tracking-tight text-zohor-text leading-snug">
            مدیریت منابع علمی و کتابخانه منابع
          </h1>
          <p className="mt-1.5 text-[13.5px] text-zohor-secondary">
            ثبت، شناسنامه‌دار کردن، بررسی اعتبار علمی و مستندسازی حقوق نشر منابع پژوهشی ZOHOR
          </p>
          <p className="mt-2 text-[12px] text-zohor-secondary/90">
            تمامی رکوردهای زیر صرفاً داده آزمایشی در حافظه موقت رابط کاربری هستند؛ ثبت منبع در کتابخانه به معنای تأیید علمی یا مجوز بازنشر نیست.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedbackMessage(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'create' });
          }}
          data-testid="source-add-btn"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>افزودن منبع جدید</span>
        </button>
      </div>

      {renderFeedback()}

      {/* Summary KPI Strip */}
      <section
        aria-label="شاخص‌های کلی کتابخانه منابع علمی"
        className="zohor-card p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-zohor-border">
          <div className="sm:pl-4">
            <div className="text-[12px] text-zohor-secondary">مجموع منابع ثبت‌شده</div>
            <div
              data-testid="source-stat-total"
              className="zohor-numerals mt-1 text-[20px] font-semibold text-zohor-text leading-none"
            >
              {formatPersianNumber(stats.total)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">در انتظار بررسی</div>
            <div
              data-testid="source-stat-pending"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-review)' }}
            >
              {formatPersianNumber(stats.pending)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">تأییدشده برای استفاده</div>
            <div
              data-testid="source-stat-approved"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-published)' }}
            >
              {formatPersianNumber(stats.approved)}
            </div>
          </div>

          <div className="sm:pr-4">
            <div className="text-[12px] text-zohor-secondary">دارای محدودیت حقوقی</div>
            <div
              data-testid="source-stat-rights-restricted"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-revision)' }}
            >
              {formatPersianNumber(stats.rightsRestricted)}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 border-t border-zohor-border pt-3.5 text-[12px] leading-6 text-zohor-secondary">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p>
            <strong className="font-medium text-zohor-text">سیاست علمی و حقوقی:</strong>{' '}
            وضعیت اعتبارسنجی منبع از وضعیت انتشار و ارزیابی علمی محتواهای متصل مستقل است. اولویت در کتابخانه ZOHOR با معرفی کتاب‌شناختی و ارجاع به منبع اصلی است.
          </p>
        </div>
      </section>

      {/* Type Breakdown & Recent Sources Overview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Breakdown by Source Type */}
        <section
          aria-label="تفکیک منابع بر اساس نوع"
          className="zohor-card p-4 sm:p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-zohor-text">
              تفکیک منابع بر اساس نوع
            </h2>
            <span className="text-[11.5px] text-zohor-secondary">
              برای فیلتر سریع کلیک کنید
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SOURCE_TYPES.map((typeItem) => {
              const count = stats.countByType.get(typeItem.id) ?? 0;
              const isActive = filters.type === typeItem.id;
              return (
                <button
                  key={typeItem.id}
                  type="button"
                  onClick={() =>
                    handleFilterChange({
                      ...filters,
                      type: isActive ? 'all' : typeItem.id,
                    })
                  }
                  aria-pressed={isActive}
                  data-testid={`source-type-breakdown-${typeItem.id}`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-right text-[12px] transition-colors ${
                    isActive
                      ? 'border-zohor-primary bg-zohor-cream text-zohor-text font-medium'
                      : 'border-zohor-border bg-zohor-surface text-zohor-text/90 hover:bg-zohor-cream-subtle'
                  }`}
                >
                  <span className="truncate">{typeItem.shortLabel}</span>
                  <span className="zohor-numerals shrink-0 text-[12px] font-semibold text-zohor-primary">
                    {formatPersianNumber(count)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Sources List */}
        <section
          aria-label="فهرست منابع اخیر"
          className="zohor-card p-4 sm:p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-zohor-text">
              منابع اخیر کتابخانه
            </h2>
            <span className="text-[11.5px] text-zohor-secondary">آخرین ویرایش</span>
          </div>

          <ul className="mt-3 divide-y divide-zohor-border/70">
            {recentSources.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-2.5 py-2.5 first:pt-1 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackMessage(null);
                      setViewMode({ kind: 'detail', sourceId: item.id });
                    }}
                    className="block w-full truncate text-right text-[12.5px] font-medium text-zohor-text hover:text-zohor-primary"
                  >
                    {item.persianTitle}
                  </button>
                  <div className="mt-0.5 truncate text-[11px] text-zohor-secondary">
                    {SOURCE_TYPE_MAP[item.type].shortLabel} · {item.updatedAtLabel}
                  </div>
                </div>
                <SourceStatusBadge status={item.verificationStatus} compact />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Filters & Search */}
      <SourceFilters
        filters={filters}
        totalCount={sources.length}
        filteredCount={filteredSources.length}
        hasActiveFilters={hasActiveFilters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Unified Paginated Source List */}
      <SourceList
        items={paginatedSources}
        currentPage={safePage}
        totalPages={totalPages}
        hasActiveFilters={hasActiveFilters}
        onPageChange={setCurrentPage}
        onView={(item) => {
          setFeedbackMessage(null);
          setViewMode({ kind: 'detail', sourceId: item.id });
        }}
        onEdit={(item) => {
          setFeedbackMessage(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'edit', sourceId: item.id });
        }}
        onCreateNew={() => {
          setFeedbackMessage(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'create' });
        }}
        onResetFilters={handleResetFilters}
      />

      <SourceConfirmDialog
        open={dialogState !== null}
        kind={dialogState?.kind ?? 'archive'}
        source={dialogSource}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogState(null)}
      />
    </div>
  );
}
