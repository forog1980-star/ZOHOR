import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';
import { ContentDetailView } from '../components/ContentDetailView';
import { ContentFilters } from '../components/ContentFilters';
import { ContentForm } from '../components/ContentForm';
import { ContentList } from '../components/ContentList';
import { ContentTypeSelector } from '../components/ContentTypeSelector';
import { SAMPLE_CONTENT_ITEMS } from '../sampleContentData';
import type {
  ContentFilterState,
  ContentItem,
  ContentStatus,
  ContentType,
} from '../types';

type ContentViewMode =
  | { kind: 'list' }
  | { kind: 'select_type' }
  | { kind: 'create'; type: ContentType }
  | { kind: 'detail'; itemId: string }
  | { kind: 'edit'; itemId: string };

const INITIAL_FILTERS: ContentFilterState = {
  query: '',
  type: 'all',
  status: 'all',
  topic: 'all',
  sortBy: 'updated_desc',
};

const PAGE_SIZE = 6;

export interface ContentManagementPageProps {
  externalItems?: ContentItem[];
  onItemsChange?: Dispatch<SetStateAction<ContentItem[]>>;
}

export function ContentManagementPage({
  externalItems,
  onItemsChange,
}: ContentManagementPageProps = {}) {
  const [localItems, setLocalItems] =
    useState<ContentItem[]>(SAMPLE_CONTENT_ITEMS);
  const items = externalItems ?? localItems;
  const setItems = onItemsChange ?? setLocalItems;
  const [filters, setFilters] = useState<ContentFilterState>(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<ContentViewMode>({ kind: 'list' });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.type !== 'all' ||
    filters.status !== 'all' ||
    filters.topic !== 'all' ||
    filters.sortBy !== 'updated_desc';

  const filteredItems = useMemo(() => {
    const normalizedQuery = filters.query.trim().toLowerCase();

    const matched = items.filter((item) => {
      if (filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.status !== 'all' && item.status !== filters.status) return false;
      if (filters.topic !== 'all' && item.topic !== filters.topic) return false;

      if (normalizedQuery) {
        const inTitle = item.title.toLowerCase().includes(normalizedQuery);
        const inSummary = item.summary.toLowerCase().includes(normalizedQuery);
        if (!inTitle && !inSummary) return false;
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
        case 'created_asc':
          return a.createdAt.localeCompare(b.createdAt);
      }
    });
  }, [items, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const handleFilterChange = (next: ContentFilterState) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleSaveDraft = (savedItem: ContentItem) => {
    setItems((prev) => {
      const exists = prev.some((entry) => entry.id === savedItem.id);
      if (exists) {
        return prev.map((entry) => (entry.id === savedItem.id ? savedItem : entry));
      }
      return [savedItem, ...prev];
    });
    setCurrentPage(1);
    setViewMode({ kind: 'list' });
    setFeedbackMessage(
      `«${savedItem.title}» به‌صورت آزمایشی در حافظه موقت رابط کاربری ذخیره شد.`,
    );
  };

  const handleExperimentalStatusChange = (
    itemId: string,
    nextStatus: ContentStatus,
  ) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.id === itemId ? { ...entry, status: nextStatus } : entry,
      ),
    );
  };

  if (viewMode.kind === 'select_type') {
    return (
      <ContentTypeSelector
        onSelectType={(type) => setViewMode({ kind: 'create', type })}
        onCancel={() => setViewMode({ kind: 'list' })}
      />
    );
  }

  if (viewMode.kind === 'create') {
    return (
      <ContentForm
        mode="create"
        contentType={viewMode.type}
        onSaveDraft={handleSaveDraft}
        onCancel={() => setViewMode({ kind: 'list' })}
        onChangeType={() => setViewMode({ kind: 'select_type' })}
      />
    );
  }

  if (viewMode.kind === 'edit') {
    const targetItem = items.find((entry) => entry.id === viewMode.itemId);
    if (!targetItem) {
      return null;
    }
    return (
      <ContentForm
        mode="edit"
        contentType={targetItem.type}
        initialItem={targetItem}
        onSaveDraft={handleSaveDraft}
        onCancel={() => setViewMode({ kind: 'list' })}
      />
    );
  }

  if (viewMode.kind === 'detail') {
    const targetItem = items.find((entry) => entry.id === viewMode.itemId);
    if (!targetItem) {
      return null;
    }
    return (
      <ContentDetailView
        item={targetItem}
        onBack={() => setViewMode({ kind: 'list' })}
        onEdit={(item) => setViewMode({ kind: 'edit', itemId: item.id })}
        onExperimentalStatusChange={handleExperimentalStatusChange}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[21px] sm:text-[24px] font-semibold tracking-tight text-zohor-text leading-snug">
            مدیریت محتوا
          </h1>
          <p className="mt-1.5 text-[13.5px] text-zohor-secondary">
            مدیریت، ثبت و پیگیری محتوای دانش‌نامه ZOHOR
          </p>
          <p className="mt-2 text-[12px] text-zohor-secondary/90">
            اطلاعات فهرست زیر صرفاً داده آزمایشی برای ارزیابی رابط کاربری است و تغییرات فقط در حافظه موقت نگهداری می‌شوند.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedbackMessage(null);
            setViewMode({ kind: 'select_type' });
          }}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>افزودن محتوای جدید</span>
        </button>
      </div>

      {/* Transient Draft Saved Feedback */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#CCE0D3] bg-[#EEF4F0] px-4 py-3 text-[12.5px] text-[#3F5C48]"
        >
          <div className="flex items-center gap-2.5">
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
      )}

      {/* Search, Filters & Sort */}
      <ContentFilters
        filters={filters}
        totalCount={items.length}
        filteredCount={filteredItems.length}
        hasActiveFilters={hasActiveFilters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Unified Content List */}
      <ContentList
        items={paginatedItems}
        currentPage={safePage}
        totalPages={totalPages}
        hasActiveFilters={hasActiveFilters}
        onPageChange={setCurrentPage}
        onView={(item) => {
          setFeedbackMessage(null);
          setViewMode({ kind: 'detail', itemId: item.id });
        }}
        onEdit={(item) => {
          setFeedbackMessage(null);
          setViewMode({ kind: 'edit', itemId: item.id });
        }}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
