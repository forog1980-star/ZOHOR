import { FolderTree, Plus, RotateCcw } from 'lucide-react';
import type { TopicTreeNode } from '../types';
import { TopicTreeItem } from './TopicTreeItem';

interface TopicTreeProps {
  nodes: TopicTreeNode[];
  selectedTopicId: string | null;
  expandedIds: Set<string>;
  visibleIds: Set<string>;
  matchedIds: Set<string>;
  isFiltering: boolean;
  onSelect: (topicId: string) => void;
  onToggleExpand: (topicId: string) => void;
  onAddRootTopic: () => void;
  onAddSubtopic: (parentId: string) => void;
  onReorder: (topicId: string, direction: 'up' | 'down') => void;
  onResetFilters: () => void;
}

export function TopicTree({
  nodes,
  selectedTopicId,
  expandedIds,
  visibleIds,
  matchedIds,
  isFiltering,
  onSelect,
  onToggleExpand,
  onAddRootTopic,
  onAddSubtopic,
  onReorder,
  onResetFilters,
}: TopicTreeProps) {
  const visibleRoots = nodes.filter((node) => visibleIds.has(node.topic.id));

  if (visibleRoots.length === 0) {
    return (
      <section className="zohor-card p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
          <FolderTree className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <h2 className="mt-4 text-[15px] font-semibold text-zohor-text">
          {isFiltering
            ? 'هیچ موضوعی مطابق جست‌وجو یا فیلتر انتخاب‌شده یافت نشد'
            : 'هنوز هیچ موضوع علمی ثبت نشده است'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-6 text-zohor-secondary">
          {isFiltering
            ? 'عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید تا شاخه‌های ساختار موضوعی دوباره نمایش داده شوند.'
            : 'برای آغاز ساختار سلسله‌مراتبی دانش‌نامه، اولین موضوع اصلی را اضافه کنید.'}
        </p>
        <div className="mt-5 flex justify-center">
          {isFiltering ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              <RotateCcw className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
              <span>پاک‌کردن همه فیلترها</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onAddRootTopic}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              <span>افزودن موضوع اصلی</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="ساختار درختی موضوعات علمی"
      className="zohor-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zohor-border bg-zohor-cream-subtle/50 px-4 py-3">
        <div>
          <h2 className="text-[14px] font-semibold text-zohor-text">
            ساختار درختی موضوعات علمی
          </h2>
          <p className="mt-0.5 text-[11.5px] text-zohor-secondary">
            پشتیبانی از عمق نامحدود · روی هر موضوع برای مشاهده جزئیات و محتوای مرتبط کلیک کنید
          </p>
        </div>
      </div>

      <ul role="tree" aria-label="درخت موضوعات علمی ZOHOR">
        {visibleRoots.map((rootNode, idx) => (
          <TopicTreeItem
            key={rootNode.topic.id}
            node={rootNode}
            siblingIndex={idx}
            siblingCount={visibleRoots.length}
            selectedTopicId={selectedTopicId}
            expandedIds={expandedIds}
            visibleIds={visibleIds}
            matchedIds={matchedIds}
            isFiltering={isFiltering}
            onSelect={onSelect}
            onToggleExpand={onToggleExpand}
            onAddSubtopic={onAddSubtopic}
            onReorder={onReorder}
          />
        ))}
      </ul>
    </section>
  );
}
