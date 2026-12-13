import { useMemo, useState } from 'react';
import { CheckCircle2, Info, Plus } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  formatMediaTimestamp,
  hasMediaRightsRestriction,
  MEDIA_TYPES,
} from '../metadata';
import { SAMPLE_MEDIA_ITEMS } from '../sampleMediaData';
import type { MediaFilterState, MediaItem } from '../types';
import { MediaConfirmDialog } from '../components/MediaConfirmDialog';
import { MediaDetailView } from '../components/MediaDetailView';
import { MediaFilters } from '../components/MediaFilters';
import { MediaForm } from '../components/MediaForm';
import { MediaList } from '../components/MediaList';

type MediaViewMode =
  | { kind: 'list' }
  | { kind: 'detail'; mediaId: string }
  | { kind: 'create' }
  | { kind: 'edit'; mediaId: string };

const INITIAL_FILTERS: MediaFilterState = {
  query: '',
  mediaType: 'all',
  hostingMode: 'all',
  rightsStatus: 'all',
  publishStatus: 'all',
  sortBy: 'updated_desc',
};

export function MediaManagementPage() {
  const [items, setItems] = useState<MediaItem[]>(() => SAMPLE_MEDIA_ITEMS);
  const [filters, setFilters] = useState<MediaFilterState>(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState<MediaViewMode>({ kind: 'list' });
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [dialogState, setDialogState] = useState<{
    kind: 'archive' | 'unsaved';
    mediaId?: string;
  } | null>(null);

  const stats = useMemo(() => {
    const referencedCount = items.filter((i) => i.hostingMode === 'referenced').length;
    const hostedCount = items.filter((i) => i.hostingMode === 'hosted').length;
    const rightsRestrictedCount = items.filter((i) =>
      hasMediaRightsRestriction(i.rights.rightsStatus),
    ).length;
    const countByType = new Map<string, number>();
    for (const typeMeta of MEDIA_TYPES) {
      countByType.set(typeMeta.id, 0);
    }
    for (const item of items) {
      countByType.set(item.mediaType, (countByType.get(item.mediaType) ?? 0) + 1);
    }
    return {
      total: items.length,
      referencedCount,
      hostedCount,
      rightsRestrictedCount,
      countByType,
    };
  }, [items]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.mediaType !== 'all' ||
    filters.hostingMode !== 'all' ||
    filters.rightsStatus !== 'all' ||
    filters.publishStatus !== 'all';

  const filteredItems = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (filters.mediaType !== 'all' && item.mediaType !== filters.mediaType) {
        return false;
      }
      if (
        filters.hostingMode !== 'all' &&
        item.hostingMode !== filters.hostingMode
      ) {
        return false;
      }
      if (
        filters.rightsStatus !== 'all' &&
        item.rights.rightsStatus !== filters.rightsStatus
      ) {
        return false;
      }
      if (
        filters.publishStatus !== 'all' &&
        item.publishStatus !== filters.publishStatus
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          item.id,
          item.title,
          item.description,
          item.fileName,
          item.primarySourceLabel,
          item.rights.owner,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case 'updated_asc':
          return a.updatedAt.localeCompare(b.updatedAt);
        case 'created_desc':
          return b.createdAt.localeCompare(a.createdAt);
        case 'size_desc':
          return b.fileSizeBytes - a.fileSizeBytes;
        case 'title_asc':
          return a.title.localeCompare(b.title, 'fa');
        case 'updated_desc':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [items, filters]);

  const activeItem = useMemo(() => {
    if (viewMode.kind === 'detail' || viewMode.kind === 'edit') {
      return items.find((i) => i.id === viewMode.mediaId) ?? null;
    }
    return null;
  }, [items, viewMode]);

  const dialogItem = useMemo(() => {
    if (!dialogState?.mediaId) return null;
    return items.find((i) => i.id === dialogState.mediaId) ?? null;
  }, [items, dialogState]);

  const handleRequestCancelForm = () => {
    if (isFormDirty) {
      setDialogState({ kind: 'unsaved' });
      return;
    }
    setViewMode({ kind: 'list' });
  };

  const handleSaveMedia = (saved: MediaItem) => {
    const exists = items.some((i) => i.id === saved.id);
    setItems((prev) =>
      exists
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev],
    );
    setIsFormDirty(false);
    setViewMode({ kind: 'detail', mediaId: saved.id });
    setFeedbackMessage(
      exists
        ? `اطلاعات رسانه «${saved.title}» در حافظه موقت بروزرسانی شد.`
        : `رسانه آزمایشی «${saved.title}» با شناسه ${saved.id} در حافظه موقت ثبت شد.`,
    );
  };

  const handleConfirmDialog = () => {
    if (!dialogState) return;
    if (dialogState.kind === 'unsaved') {
      setIsFormDirty(false);
      setDialogState(null);
      setViewMode({ kind: 'list' });
      return;
    }
    if (dialogState.kind === 'archive' && dialogState.mediaId) {
      const now = new Date();
      const nowLabel = formatMediaTimestamp(now);
      setItems((prev) =>
        prev.map((item) =>
          item.id === dialogState.mediaId
            ? {
                ...item,
                publishStatus: 'archived',
                updatedAt: now.toISOString(),
                updatedAtLabel: nowLabel,
              }
            : item,
        ),
      );
      setFeedbackMessage(
        'رسانه موردنظر بدون حذف دائمی به وضعیت «آرشیوشده» منتقل شد.',
      );
      setDialogState(null);
    }
  };

  const handleRestoreFromArchive = (mediaId: string) => {
    const now = new Date();
    const nowLabel = formatMediaTimestamp(now);
    setItems((prev) =>
      prev.map((item) =>
        item.id === mediaId
          ? {
              ...item,
              publishStatus: 'draft',
              updatedAt: now.toISOString(),
              updatedAtLabel: nowLabel,
            }
          : item,
      ),
    );
    setFeedbackMessage('رسانه از آرشیو به وضعیت «پیش‌نویس» بازگردانده شد.');
  };

  if (viewMode.kind === 'create' || (viewMode.kind === 'edit' && activeItem)) {
    return (
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-[20px] font-semibold tracking-tight text-zohor-text">
            {viewMode.kind === 'create'
              ? 'ثبت رسانه آزمایشی جدید'
              : `ویرایش رسانه: ${activeItem?.title}`}
          </h1>
          <p className="text-[12.5px] text-zohor-secondary">
            تمامی عملیات این بخش در حافظه موقت مرورگر انجام می‌شود و هیچ فایلی به
            سرور ارسال نمی‌گردد.
          </p>
        </header>

        <MediaForm
          mode={viewMode.kind}
          initialItem={viewMode.kind === 'edit' ? activeItem : null}
          existingItems={items}
          onDirtyChange={setIsFormDirty}
          onCancel={handleRequestCancelForm}
          onSave={handleSaveMedia}
        />

        <MediaConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'unsaved'}
          item={dialogItem}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  if (viewMode.kind === 'detail' && activeItem) {
    return (
      <div className="space-y-5">
        {feedbackMessage && (
          <div
            role="status"
            data-testid="media-feedback-banner"
            className="flex items-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-4 py-3 text-[13px] text-zohor-text"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--zohor-status-published)' }}
              strokeWidth={1.75}
            />
            <span>{feedbackMessage}</span>
          </div>
        )}

        <MediaDetailView
          item={activeItem}
          onBack={() => {
            setFeedbackMessage(null);
            setViewMode({ kind: 'list' });
          }}
          onEdit={() => {
            setFeedbackMessage(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'edit', mediaId: activeItem.id });
          }}
          onRequestArchive={() =>
            setDialogState({ kind: 'archive', mediaId: activeItem.id })
          }
          onRestoreFromArchive={() => handleRestoreFromArchive(activeItem.id)}
        />

        <MediaConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'archive'}
          item={dialogItem}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="media-management-page">
      {/* Page Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-[21px] font-semibold tracking-tight text-zohor-text">
            مدیریت رسانه و فایل‌ها
          </h1>
          <p className="text-[13px] text-zohor-secondary">
            سامان‌دهی شناسنامه، وضعیت حقوقی و سیاست ارجاع یا میزبانی تصاویر،
            صوت‌ها، ویدئوها و اسناد علمی ZOHOR
          </p>
          <p className="text-[12px] text-zohor-secondary/90">
            تمامی رکوردها صرفاً داده آزمایشی در حافظه موقت رابط کاربری هستند؛ هیچ
            آپلود واقعی یا انتقال فایلی به سرور انجام نمی‌شود.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedbackMessage(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'create' });
          }}
          data-testid="media-create-btn"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap transition-colors hover:bg-zohor-primary-hover"
        >
          <Plus className="h-4 w-4" strokeWidth={1.85} />
          <span>ثبت رسانه جدید</span>
        </button>
      </header>

      {feedbackMessage && (
        <div
          role="status"
          data-testid="media-feedback-banner"
          className="flex items-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-4 py-3 text-[13px] text-zohor-text"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--zohor-status-published)' }}
            strokeWidth={1.75}
          />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* KPI Strip & Policy Notice */}
      <section className="zohor-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-zohor-border">
          <div className="sm:pl-4">
            <div className="text-[12px] text-zohor-secondary">مجموع رسانه‌ها</div>
            <div
              data-testid="media-stat-total"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none text-zohor-text"
            >
              {formatPersianNumber(stats.total)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">رسانه ارجاعی</div>
            <div
              data-testid="media-stat-referenced"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-published)' }}
            >
              {formatPersianNumber(stats.referencedCount)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">
              میزبانی‌شده (آینده)
            </div>
            <div
              data-testid="media-stat-hosted"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-scheduled)' }}
            >
              {formatPersianNumber(stats.hostedCount)}
            </div>
          </div>

          <div className="sm:pr-4">
            <div className="text-[12px] text-zohor-secondary">
              دارای محدودیت حقوقی
            </div>
            <div
              data-testid="media-stat-restricted"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-revision)' }}
            >
              {formatPersianNumber(stats.rightsRestrictedCount)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-zohor-border pt-3.5">
          {MEDIA_TYPES.map((t) => {
            const active = filters.mediaType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    mediaType: active ? 'all' : t.id,
                  }))
                }
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12px] transition-colors ${
                  active
                    ? 'border-zohor-primary bg-zohor-cream font-medium text-zohor-text'
                    : 'border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text'
                }`}
              >
                <span>{t.label}</span>
                <span className="zohor-numerals font-semibold text-zohor-primary">
                  {formatPersianNumber(stats.countByType.get(t.id) ?? 0)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 border-t border-zohor-border pt-3.5 text-[12px] leading-6 text-zohor-secondary">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p>
            <strong className="font-medium text-zohor-text">
              سیاست میزبانی رسانه ZOHOR:
            </strong>{' '}
            اولویت همواره با «رسانه ارجاعی» به منبع اصلی است. حالت «رسانه
            میزبانی‌شده» صرفاً برای فایل‌های دارای مجوز روشن و توجیه فنی در
            مراحل زیرساختی آینده پیش‌بینی شده است.
          </p>
        </div>
      </section>

      <MediaFilters
        filters={filters}
        totalCount={items.length}
        filteredCount={filteredItems.length}
        hasActiveFilters={hasActiveFilters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      <MediaList
        items={filteredItems}
        hasActiveFilters={hasActiveFilters}
        onView={(item) => {
          setFeedbackMessage(null);
          setViewMode({ kind: 'detail', mediaId: item.id });
        }}
        onEdit={(item) => {
          setFeedbackMessage(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'edit', mediaId: item.id });
        }}
        onCreateNew={() => {
          setFeedbackMessage(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'create' });
        }}
        onResetFilters={() => setFilters(INITIAL_FILTERS)}
      />

      <MediaConfirmDialog
        open={dialogState !== null}
        kind={dialogState?.kind ?? 'archive'}
        item={dialogItem}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogState(null)}
      />
    </div>
  );
}
