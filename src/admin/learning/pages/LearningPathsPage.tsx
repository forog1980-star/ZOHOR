import { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { getSelectableActiveTopics } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { LearningPathDetailView } from '../components/LearningPathDetailView';
import { LearningPathForm } from '../components/LearningPathForm';
import {
  formatLearningTimestamp,
  LEARNING_LEVEL_MAP,
  LEARNING_LEVELS,
  LEARNING_STATUS_MAP,
  LEARNING_STATUSES,
} from '../metadata';
import { SAMPLE_LEARNING_PATHS } from '../sampleLearningData';
import type {
  LearningFilterState,
  LearningLevel,
  LearningPath,
  LearningPublishStatus,
} from '../types';

type ViewMode = 'list' | 'detail' | 'create' | 'edit';

const INITIAL_FILTERS: LearningFilterState = {
  query: '',
  level: 'all',
  status: 'all',
  topicId: 'all',
  sortBy: 'order_asc',
};

interface LearningPathsPageProps {
  externalPaths?: LearningPath[];
  onPathsChange?: (next: LearningPath[]) => void;
}

export function LearningPathsPage({
  externalPaths,
  onPathsChange,
}: LearningPathsPageProps) {
  const [localPaths, setLocalPaths] = useState<LearningPath[]>(
    () => SAMPLE_LEARNING_PATHS,
  );
  const paths = externalPaths ?? localPaths;
  const setPaths = (updater: (prev: LearningPath[]) => LearningPath[]) => {
    const next = updater(paths);
    if (onPathsChange) {
      onPathsChange(next);
    } else {
      setLocalPaths(next);
    }
  };

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<LearningFilterState>(INITIAL_FILTERS);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeTopics = useMemo(
    () => getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS),
    [],
  );

  const selectedPath = useMemo(
    () => paths.find((p) => p.id === selectedId) ?? null,
    [paths, selectedId],
  );

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.level !== 'all' ||
    filters.status !== 'all' ||
    filters.topicId !== 'all';

  const filteredPaths = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = paths.filter((item) => {
      if (filters.level !== 'all' && item.level !== filters.level) return false;
      if (filters.status !== 'all' && item.status !== filters.status) return false;
      if (
        filters.topicId !== 'all' &&
        !item.topicIds.includes(filters.topicId)
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${item.id} ${item.persianTitle} ${item.arabicTitle ?? ''} ${item.englishTitle ?? ''} ${item.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'title_asc') {
        return a.persianTitle.localeCompare(b.persianTitle, 'fa');
      }
      if (filters.sortBy === 'updated_desc') {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      return a.displayOrder - b.displayOrder;
    });
  }, [paths, filters]);

  const handleSavePath = (record: LearningPath) => {
    if (viewMode === 'create') {
      setPaths((prev) => [record, ...prev]);
      setFeedback(`مسیر یادگیری «${record.persianTitle}» در حافظه موقت ثبت شد.`);
    } else {
      setPaths((prev) => prev.map((p) => (p.id === record.id ? record : p)));
      setFeedback(`تغییرات مسیر یادگیری «${record.persianTitle}» ذخیره شد.`);
    }
    setSelectedId(record.id);
    setViewMode('detail');
  };

  const handleToggleActive = (target: LearningPath) => {
    const now = new Date();
    const nextStatus: LearningPublishStatus =
      target.status === 'published_demo' ? 'inactive' : 'published_demo';
    setPaths((prev) =>
      prev.map((p) =>
        p.id === target.id
          ? {
              ...p,
              status: nextStatus,
              updatedAt: now.toISOString(),
              updatedAtLabel: formatLearningTimestamp(now),
            }
          : p,
      ),
    );
    setFeedback(
      `وضعیت مسیر «${target.persianTitle}» به «${LEARNING_STATUS_MAP[nextStatus].label}» تغییر یافت.`,
    );
  };

  const handleArchive = (target: LearningPath) => {
    const now = new Date();
    setPaths((prev) =>
      prev.map((p) =>
        p.id === target.id
          ? {
              ...p,
              status: 'archived',
              updatedAt: now.toISOString(),
              updatedAtLabel: formatLearningTimestamp(now),
            }
          : p,
      ),
    );
    setFeedback(
      `مسیر «${target.persianTitle}» به‌صورت غیرمخرب آرشیو شد (بدون حذف داده).`,
    );
  };

  return (
    <div className="space-y-6" data-testid="learning-paths-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-semibold text-zohor-text">
            مدیریت مسیرهای یادگیری
          </h1>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            طراحی نقشه مطالعه گام‌به‌گام مستقل از درخت موضوعات علمی و انواع
            محتوا (داده آزمایشی در حافظه موقت).
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            type="button"
            onClick={() => setViewMode('create')}
            data-testid="learning-create-btn"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>ایجاد مسیر یادگیری</span>
          </button>
        )}
      </header>

      {feedback && (
        <div
          role="status"
          data-testid="learning-feedback-banner"
          className="flex items-start justify-between gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] text-zohor-text"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-zohor-primary" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="بستن پیام"
            className="text-zohor-secondary hover:text-zohor-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {viewMode === 'create' || (viewMode === 'edit' && selectedPath) ? (
        <LearningPathForm
          mode={viewMode}
          initialPath={viewMode === 'edit' ? selectedPath : null}
          existingIds={paths.map((p) => p.id)}
          nextDisplayOrder={paths.length + 1}
          onSave={handleSavePath}
          onCancel={() => setViewMode(selectedPath ? 'detail' : 'list')}
        />
      ) : viewMode === 'detail' && selectedPath ? (
        <LearningPathDetailView
          path={selectedPath}
          onBack={() => setViewMode('list')}
          onEdit={(p) => {
            setSelectedId(p.id);
            setViewMode('edit');
          }}
          onToggleActive={handleToggleActive}
          onArchive={handleArchive}
        />
      ) : (
        <div className="space-y-5">
          {/* Summary Stats */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'کل مسیرها', value: paths.length },
              {
                label: 'منتشرشده (نمایشی)',
                value: paths.filter((p) => p.status === 'published_demo').length,
              },
              {
                label: 'مجموع گام‌های آموزشی',
                value: paths.reduce((sum, p) => sum + p.steps.length, 0),
              },
              {
                label: 'آرشیوشده / غیرفعال',
                value: paths.filter(
                  (p) => p.status === 'archived' || p.status === 'inactive',
                ).length,
              },
            ].map((stat) => (
              <div key={stat.label} className="zohor-card p-4">
                <div className="text-[12px] text-zohor-secondary">
                  {stat.label}
                </div>
                <div className="zohor-numerals mt-1.5 text-[22px] font-semibold text-zohor-text">
                  {formatPersianNumber(stat.value)}
                </div>
              </div>
            ))}
          </section>

          {/* Filters */}
          <section className="zohor-card p-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) =>
                    setFilters({ ...filters, query: e.target.value })
                  }
                  placeholder="جست‌وجو در عنوان، شناسه یا توضیح..."
                  data-testid="learning-search-input"
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="فیلتر سطح آموزشی"
                  value={filters.level}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      level: e.target.value as LearningLevel | 'all',
                    })
                  }
                  data-testid="learning-filter-level"
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
                >
                  <option value="all">همه سطوح</option>
                  {LEARNING_LEVELS.map((lv) => (
                    <option key={lv.id} value={lv.id}>
                      {lv.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="فیلتر وضعیت"
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      status: e.target.value as LearningPublishStatus | 'all',
                    })
                  }
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
                >
                  <option value="all">همه وضعیت‌ها</option>
                  {LEARNING_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="فیلتر موضوع علمی"
                  value={filters.topicId}
                  onChange={(e) =>
                    setFilters({ ...filters, topicId: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
                >
                  <option value="all">همه موضوعات</option>
                  {activeTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.persianTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="مرتب‌سازی مسیرها"
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      sortBy: e.target.value as LearningFilterState['sortBy'],
                    })
                  }
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
                >
                  <option value="order_asc">ترتیب نمایش</option>
                  <option value="updated_desc">جدیدترین ویرایش</option>
                  <option value="title_asc">عنوان (الفبایی)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/70 pt-2.5 text-[12px] text-zohor-secondary">
              <span className="zohor-numerals" data-testid="learning-list-count">
                نمایش {formatPersianNumber(filteredPaths.length)} مسیر از مجموع{' '}
                {formatPersianNumber(paths.length)} مسیر یادگیری
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="inline-flex items-center gap-1 text-zohor-primary hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>بازنشانی فیلترها</span>
                </button>
              )}
            </div>
          </section>

          {/* List */}
          {filteredPaths.length === 0 ? (
            <section className="zohor-card p-10 text-center text-[13.5px] text-zohor-secondary">
              هیچ مسیر یادگیری مطابق با جست‌وجو یا فیلتر انتخاب‌شده یافت نشد.
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredPaths.map((item) => {
                const lv = LEARNING_LEVEL_MAP[item.level];
                const st = LEARNING_STATUS_MAP[item.status];
                return (
                  <article
                    key={item.id}
                    data-testid={`learning-card-${item.id}`}
                    className="zohor-card p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-zohor-secondary">
                        <span className="zohor-numerals">
                          ترتیب {formatPersianNumber(item.displayOrder)} ·{' '}
                          <span className="font-mono" dir="ltr">
                            {item.id}
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span style={{ color: lv.toneToken }} className="font-medium">
                            {lv.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: st.toneToken }} className="font-medium">
                            {st.label}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id);
                          setViewMode('detail');
                        }}
                        className="block text-right text-[15px] font-semibold text-zohor-text hover:text-zohor-primary"
                      >
                        {item.persianTitle}
                      </button>

                      <p className="text-[12.5px] leading-6 text-zohor-secondary">
                        {item.shortDescription}
                      </p>

                      <div className="zohor-numerals flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-zohor-secondary pt-1">
                        <span>{formatPersianNumber(item.steps.length)} مرحله</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formatPersianNumber(item.topicIds.length)} موضوع علمی
                        </span>
                        {item.estimatedStudyMinutes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {formatPersianNumber(item.estimatedStudyMinutes)} دقیقه
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zohor-border/75 pt-3">
                      <span className="zohor-numerals text-[11px] text-zohor-secondary">
                        ویرایش: {item.updatedAtLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(item.id);
                            setViewMode('detail');
                          }}
                          data-testid={`learning-open-${item.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>پیش‌نمایش</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(item.id);
                            setViewMode('edit');
                          }}
                          data-testid={`learning-edit-${item.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>ویرایش</span>
                        </button>
                        {item.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => handleArchive(item)}
                            data-testid={`learning-archive-${item.id}`}
                            aria-label={`آرشیو ${item.persianTitle}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
