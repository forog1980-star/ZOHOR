import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { CheckCircle2, Info, Plus, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  TopicArchiveDialog,
  type TopicDialogKind,
} from '../components/TopicArchiveDialog';
import { TopicDetailView } from '../components/TopicDetailView';
import { TopicFilters } from '../components/TopicFilters';
import { TopicForm } from '../components/TopicForm';
import { TopicTree } from '../components/TopicTree';
import {
  buildTopicTree,
  filterTopicsForTree,
  formatPersianTimestamp,
  formatTopicPath,
  getSelectableActiveTopics,
  getTopicBreadcrumbPath,
  getTopicDependencies,
  reorderSiblingTopics,
  wouldCreateCycle,
} from '../metadata';
import {
  SAMPLE_SCIENTIFIC_TOPICS,
  SAMPLE_TOPIC_RELATED_CONTENT,
} from '../sampleTopicData';
import type {
  ScientificTopic,
  TopicFilterState,
  TopicFormValues,
} from '../types';

type PanelMode =
  | { kind: 'detail' }
  | { kind: 'create'; parentId: string | null }
  | { kind: 'edit'; topicId: string };

interface PendingDialogState {
  kind: TopicDialogKind;
  topicId?: string;
  pendingFormValues?: TopicFormValues;
  targetParentLabel?: string;
  afterUnsavedAction?: () => void;
}

const INITIAL_FILTERS: TopicFilterState = {
  query: '',
  status: 'all',
};

const INITIAL_EXPANDED_IDS = [
  'topic-mahdaviyat',
  'topic-imam-mahdi',
  'topic-occultation',
];

export interface TopicManagementPageProps {
  externalTopics?: ScientificTopic[];
  onTopicsChange?: Dispatch<SetStateAction<ScientificTopic[]>>;
}

export function TopicManagementPage({
  externalTopics,
  onTopicsChange,
}: TopicManagementPageProps = {}) {
  const [localTopics, setLocalTopics] = useState<ScientificTopic[]>(
    SAMPLE_SCIENTIFIC_TOPICS,
  );
  const topics = externalTopics ?? localTopics;
  const setTopics = onTopicsChange ?? setLocalTopics;
  const [relatedContent] = useState(SAMPLE_TOPIC_RELATED_CONTENT);
  const [filters, setFilters] = useState<TopicFilterState>(INITIAL_FILTERS);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    SAMPLE_SCIENTIFIC_TOPICS[0]?.id ?? null,
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(INITIAL_EXPANDED_IDS),
  );
  const [panelMode, setPanelMode] = useState<PanelMode>({ kind: 'detail' });
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [dialogState, setDialogState] = useState<PendingDialogState | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [pickerPreviewValue, setPickerPreviewValue] = useState<string>('');

  const treeNodes = useMemo(
    () => buildTopicTree(topics, relatedContent),
    [topics, relatedContent],
  );

  const filterResult = useMemo(
    () => filterTopicsForTree(topics, filters.query, filters.status),
    [topics, filters.query, filters.status],
  );

  const effectiveExpandedIds = useMemo(() => {
    if (!filterResult.isFiltering) return expandedIds;
    const merged = new Set(expandedIds);
    for (const id of filterResult.autoExpandIds) {
      merged.add(id);
    }
    return merged;
  }, [expandedIds, filterResult.autoExpandIds, filterResult.isFiltering]);

  const selectableActiveTopics = useMemo(
    () => getSelectableActiveTopics(topics, relatedContent),
    [topics, relatedContent],
  );

  const stats = useMemo(() => {
    let active = 0;
    let inactive = 0;
    let archived = 0;
    for (const item of topics) {
      if (item.status === 'active') active += 1;
      else if (item.status === 'inactive') inactive += 1;
      else archived += 1;
    }
    return { total: topics.length, active, inactive, archived };
  }, [topics]);

  const selectedTopic = useMemo(
    () => topics.find((item) => item.id === selectedTopicId) ?? null,
    [topics, selectedTopicId],
  );

  const editingTopic = useMemo(() => {
    if (panelMode.kind !== 'edit') return null;
    return topics.find((item) => item.id === panelMode.topicId) ?? null;
  }, [panelMode, topics]);

  const dialogTopic = useMemo(() => {
    if (!dialogState?.topicId) return null;
    return topics.find((item) => item.id === dialogState.topicId) ?? null;
  }, [dialogState, topics]);

  const dialogDependencies = useMemo(() => {
    if (!dialogState?.topicId) return null;
    return getTopicDependencies(topics, relatedContent, dialogState.topicId);
  }, [dialogState, topics, relatedContent]);

  const runWithUnsavedGuard = (action: () => void) => {
    if (panelMode.kind !== 'detail' && isFormDirty) {
      setDialogState({
        kind: 'unsaved',
        afterUnsavedAction: action,
      });
      return;
    }
    action();
  };

  const expandAncestorsFor = (
    topicList: ScientificTopic[],
    targetId: string,
  ) => {
    const path = getTopicBreadcrumbPath(topicList, targetId);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const item of path) {
        next.add(item.id);
      }
      return next;
    });
  };

  const handleToggleExpand = (topicId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setExpandedIds(new Set(topics.map((item) => item.id)));
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  const handleSelectTopic = (topicId: string) => {
    runWithUnsavedGuard(() => {
      setSelectedTopicId(topicId);
      setPanelMode({ kind: 'detail' });
      setIsFormDirty(false);
    });
  };

  const handleOpenCreateRoot = () => {
    runWithUnsavedGuard(() => {
      setFeedbackMessage(null);
      setIsFormDirty(false);
      setPanelMode({ kind: 'create', parentId: null });
    });
  };

  const handleOpenCreateSubtopic = (parentId: string) => {
    runWithUnsavedGuard(() => {
      setFeedbackMessage(null);
      setSelectedTopicId(parentId);
      setIsFormDirty(false);
      setPanelMode({ kind: 'create', parentId });
    });
  };

  const handleOpenEdit = (topic: ScientificTopic) => {
    runWithUnsavedGuard(() => {
      setFeedbackMessage(null);
      setSelectedTopicId(topic.id);
      setIsFormDirty(false);
      setPanelMode({ kind: 'edit', topicId: topic.id });
    });
  };

  const handleCancelForm = () => {
    runWithUnsavedGuard(() => {
      setIsFormDirty(false);
      setPanelMode({ kind: 'detail' });
    });
  };

  const commitFormValues = (values: TopicFormValues) => {
    const nowIso = new Date().toISOString();
    const nowLabel = formatPersianTimestamp(new Date());

    if (panelMode.kind === 'create') {
      const newTopic: ScientificTopic = {
        id: values.id,
        persianTitle: values.persianTitle,
        englishTitle: values.englishTitle,
        arabicTitle: values.arabicTitle,
        slug: values.slug,
        description: values.description,
        parentId: values.parentId,
        displayOrder: values.displayOrder,
        status: values.status,
        isSampleData: true,
        createdAt: nowIso,
        updatedAt: nowIso,
        updatedAtLabel: nowLabel,
      };

      const nextTopics = [...topics, newTopic];
      setTopics(nextTopics);
      expandAncestorsFor(nextTopics, newTopic.id);
      setSelectedTopicId(newTopic.id);
      setPanelMode({ kind: 'detail' });
      setIsFormDirty(false);
      setFeedbackMessage(
        `موضوع علمی «${newTopic.persianTitle}» با شناسه ${newTopic.id} به‌صورت آزمایشی در حافظه موقت ثبت شد.`,
      );
      return;
    }

    if (panelMode.kind === 'edit') {
      const targetId = panelMode.topicId;
      if (wouldCreateCycle(topics, targetId, values.parentId)) {
        return;
      }

      const nextTopics = topics.map((item) =>
        item.id === targetId
          ? {
              ...item,
              persianTitle: values.persianTitle,
              englishTitle: values.englishTitle,
              arabicTitle: values.arabicTitle,
              slug: values.slug,
              description: values.description,
              parentId: values.parentId,
              displayOrder: values.displayOrder,
              status: values.status,
              updatedAt: nowIso,
              updatedAtLabel: nowLabel,
            }
          : item,
      );

      setTopics(nextTopics);
      expandAncestorsFor(nextTopics, targetId);
      setSelectedTopicId(targetId);
      setPanelMode({ kind: 'detail' });
      setIsFormDirty(false);
      if (pickerPreviewValue === targetId && values.status !== 'active') {
        setPickerPreviewValue('');
      }
      setFeedbackMessage(
        `تغییرات موضوع علمی «${values.persianTitle}» بدون ایجاد رکورد تکراری ذخیره شد.`,
      );
    }
  };

  const handleFormSubmit = (values: TopicFormValues) => {
    if (panelMode.kind === 'edit' && editingTopic) {
      const parentChanged = editingTopic.parentId !== values.parentId;
      if (parentChanged) {
        const deps = getTopicDependencies(topics, relatedContent, editingTopic.id);
        if (deps.hasDependencies) {
          const targetParentLabel = values.parentId
            ? formatTopicPath(topics, values.parentId)
            : 'موضوع اصلی (بدون والد)';
          setDialogState({
            kind: 'reparent',
            topicId: editingTopic.id,
            pendingFormValues: values,
            targetParentLabel,
          });
          return;
        }
      }
    }

    commitFormValues(values);
  };

  const handleReorder = (topicId: string, direction: 'up' | 'down') => {
    const movedTopic = topics.find((item) => item.id === topicId);
    const nextTopics = reorderSiblingTopics(topics, topicId, direction);
    setTopics(nextTopics);
    if (movedTopic) {
      setFeedbackMessage(
        `ترتیب نمایش موضوع «${movedTopic.persianTitle}» در میان هم‌سطح‌ها بروزرسانی شد.`,
      );
    }
  };

  const handleRequestToggleStatus = (topic: ScientificTopic) => {
    setDialogState({
      kind: topic.status === 'active' ? 'deactivate' : 'activate',
      topicId: topic.id,
    });
  };

  const handleRequestArchive = (topic: ScientificTopic) => {
    setDialogState({
      kind: 'archive',
      topicId: topic.id,
    });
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

    if (dialogState.kind === 'reparent' && dialogState.pendingFormValues) {
      const pendingValues = dialogState.pendingFormValues;
      setDialogState(null);
      commitFormValues(pendingValues);
      return;
    }

    if (dialogState.topicId) {
      const targetTopic = topics.find((item) => item.id === dialogState.topicId);
      if (targetTopic) {
        const nextStatus =
          dialogState.kind === 'archive'
            ? 'archived'
            : dialogState.kind === 'deactivate'
              ? 'inactive'
              : 'active';

        const nowIso = new Date().toISOString();
        const nowLabel = formatPersianTimestamp(new Date());

        setTopics((prev) =>
          prev.map((item) =>
            item.id === targetTopic.id
              ? {
                  ...item,
                  status: nextStatus,
                  updatedAt: nowIso,
                  updatedAtLabel: nowLabel,
                }
              : item,
          ),
        );

        if (pickerPreviewValue === targetTopic.id && nextStatus !== 'active') {
          setPickerPreviewValue('');
        }

        const statusLabel =
          nextStatus === 'archived'
            ? 'آرشیوشده (بدون حذف فیزیکی)'
            : nextStatus === 'inactive'
              ? 'غیرفعال (حذف‌شده از انتخاب محتوای جدید با حفظ سوابق)'
              : 'فعال';

        setFeedbackMessage(
          `وضعیت موضوع «${targetTopic.persianTitle}» به «${statusLabel}» تغییر یافت.`,
        );
      }
    }

    setDialogState(null);
  };

  const activePickerOptionsCount = selectableActiveTopics.length;
  const activePickerStillValid = selectableActiveTopics.some(
    (option) => option.id === pickerPreviewValue,
  );
  const safePickerValue = activePickerStillValid ? pickerPreviewValue : '';

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[21px] sm:text-[24px] font-semibold tracking-tight text-zohor-text leading-snug">
            موضوعات علمی و دسته‌بندی محتوا
          </h1>
          <p className="mt-1.5 text-[13.5px] text-zohor-secondary">
            ساختار درختی، سلسله‌مراتبی و توسعه‌پذیر موضوعات دانش‌نامه پژوهشی ZOHOR
          </p>
          <p className="mt-2 text-[12px] text-zohor-secondary/90">
            ساختار موضوعی فعلی صرفاً نمونه آزمایشی برای ارزیابی رابط کاربری است، دسته‌بندی نهایی علمی محسوب نمی‌شود و تغییرات فقط در حافظه موقت نگهداری می‌شوند.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateRoot}
          data-testid="topic-add-root-btn"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>افزودن موضوع اصلی</span>
        </button>
      </div>

      {/* Transient Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          data-testid="topic-feedback-banner"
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
      )}

      {/* Taxonomy Summary & Live Active-Topics Picker Preview */}
      <section
        aria-label="خلاصه وضعیت ساختار موضوعی و پیش‌نمایش فهرست انتخاب محتوای جدید"
        className="zohor-card p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-zohor-border">
          <div className="sm:pl-4">
            <div className="text-[12px] text-zohor-secondary">مجموع موضوعات</div>
            <div
              data-testid="topic-stat-total"
              className="zohor-numerals mt-1 text-[20px] font-semibold text-zohor-text leading-none"
            >
              {formatPersianNumber(stats.total)}
            </div>
          </div>
          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">فعال (قابل انتخاب)</div>
            <div
              data-testid="topic-stat-active"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-published)' }}
            >
              {formatPersianNumber(stats.active)}
            </div>
          </div>
          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">غیرفعال</div>
            <div
              data-testid="topic-stat-inactive"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-review)' }}
            >
              {formatPersianNumber(stats.inactive)}
            </div>
          </div>
          <div className="sm:pr-4">
            <div className="text-[12px] text-zohor-secondary">آرشیوشده</div>
            <div
              data-testid="topic-stat-archived"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-archived)' }}
            >
              {formatPersianNumber(stats.archived)}
            </div>
          </div>
        </div>

        {/* Live Rule Verification: Selectable Active Topics for New Content + Conceptual Separation */}
        <div className="flex flex-col gap-3 border-t border-zohor-border pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5 text-[12px] leading-6 text-zohor-secondary max-w-2xl">
            <Info
              className="mt-1 h-4 w-4 shrink-0 text-zohor-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p>
              <strong className="font-medium text-zohor-text">تفکیک مفهومی:</strong>{' '}
              موضوع علمی از «نوع محتوا» (قرآنی، روایت، مقاله، کتاب، سخنرانی، پرسش) و «وضعیت ارزیابی علمی» مستقل است. موضوعات غیرفعال و آرشیوشده از فهرست انتخاب محتوای جدید کنار گذاشته می‌شوند و سوابق تاریخی آن‌ها محفوظ می‌ماند.
            </p>
          </div>

          <div className="w-full lg:w-[320px] shrink-0">
            <label
              htmlFor="active-topic-picker-preview"
              className="block text-[11.5px] font-medium text-zohor-secondary"
            >
              پیش‌نمایش انتخابگر موضوع برای محتوای جدید (فقط {formatPersianNumber(activePickerOptionsCount)} موضوع فعال)
            </label>
            <select
              id="active-topic-picker-preview"
              data-testid="active-topic-picker-preview"
              value={safePickerValue}
              onChange={(event) => setPickerPreviewValue(event.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="">
                انتخاب از میان موضوعات فعال ({formatPersianNumber(activePickerOptionsCount)} مورد)
              </option>
              {selectableActiveTopics.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.pathLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Search, Filter & Expand/Collapse Bar */}
      <TopicFilters
        filters={filters}
        totalCount={topics.length}
        matchedCount={filterResult.matchedIds.size}
        hasActiveFilters={filterResult.isFiltering}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
      />

      {/* Main Two-Column Editorial Workspace */}
      <div className="grid grid-cols-1 gap-6 items-start xl:grid-cols-12">
        <div className="xl:col-span-7 min-w-0">
          <TopicTree
            nodes={treeNodes}
            selectedTopicId={selectedTopicId}
            expandedIds={effectiveExpandedIds}
            visibleIds={filterResult.visibleIds}
            matchedIds={filterResult.matchedIds}
            isFiltering={filterResult.isFiltering}
            onSelect={handleSelectTopic}
            onToggleExpand={handleToggleExpand}
            onAddRootTopic={handleOpenCreateRoot}
            onAddSubtopic={handleOpenCreateSubtopic}
            onReorder={handleReorder}
            onResetFilters={() => setFilters(INITIAL_FILTERS)}
          />
        </div>

        <div className="xl:col-span-5 min-w-0 xl:sticky xl:top-20">
          {panelMode.kind === 'create' ? (
            <TopicForm
              key={`create-${panelMode.parentId ?? 'root'}`}
              mode="create"
              initialParentId={panelMode.parentId}
              allTopics={topics}
              relatedContent={relatedContent}
              onDirtyChange={setIsFormDirty}
              onSubmit={handleFormSubmit}
              onCancel={handleCancelForm}
            />
          ) : panelMode.kind === 'edit' && editingTopic ? (
            <TopicForm
              key={`edit-${editingTopic.id}`}
              mode="edit"
              initialParentId={editingTopic.parentId}
              initialTopic={editingTopic}
              allTopics={topics}
              relatedContent={relatedContent}
              onDirtyChange={setIsFormDirty}
              onSubmit={handleFormSubmit}
              onCancel={handleCancelForm}
            />
          ) : selectedTopic ? (
            <TopicDetailView
              topic={selectedTopic}
              allTopics={topics}
              relatedContent={relatedContent}
              onSelectTopic={handleSelectTopic}
              onEdit={handleOpenEdit}
              onAddSubtopic={handleOpenCreateSubtopic}
              onRequestToggleStatus={handleRequestToggleStatus}
              onRequestArchive={handleRequestArchive}
            />
          ) : (
            <section className="zohor-card p-6 text-center text-[13px] text-zohor-secondary">
              برای مشاهده جزئیات، یکی از موضوعات درخت را انتخاب کنید.
            </section>
          )}
        </div>
      </div>

      {/* Dependency-Aware Archive, Deactivate, Reparent & Unsaved Guard Dialog */}
      <TopicArchiveDialog
        open={dialogState !== null}
        kind={dialogState?.kind ?? 'archive'}
        topic={dialogTopic}
        dependencies={dialogDependencies}
        targetParentLabel={dialogState?.targetParentLabel}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogState(null)}
      />
    </div>
  );
}
