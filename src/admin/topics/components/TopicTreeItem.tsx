import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, Plus } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import type { TopicTreeNode } from '../types';
import { TopicStatusBadge } from './TopicStatusBadge';

interface TopicTreeItemProps {
  node: TopicTreeNode;
  siblingIndex: number;
  siblingCount: number;
  selectedTopicId: string | null;
  expandedIds: Set<string>;
  visibleIds: Set<string>;
  matchedIds: Set<string>;
  isFiltering: boolean;
  onSelect: (topicId: string) => void;
  onToggleExpand: (topicId: string) => void;
  onAddSubtopic: (parentId: string) => void;
  onReorder: (topicId: string, direction: 'up' | 'down') => void;
}

const DEPTH_PADDING_CLASSES = [
  'pr-3',
  'pr-7 sm:pr-8',
  'pr-10 sm:pr-13',
  'pr-13 sm:pr-18',
  'pr-16 sm:pr-22',
  'pr-18 sm:pr-26',
];

export function TopicTreeItem({
  node,
  siblingIndex,
  siblingCount,
  selectedTopicId,
  expandedIds,
  visibleIds,
  matchedIds,
  isFiltering,
  onSelect,
  onToggleExpand,
  onAddSubtopic,
  onReorder,
}: TopicTreeItemProps) {
  if (!visibleIds.has(node.topic.id)) {
    return null;
  }

  const visibleChildren = node.children.filter((child) =>
    visibleIds.has(child.topic.id),
  );
  const hasAnyChildren = node.children.length > 0;
  const isExpanded = expandedIds.has(node.topic.id);
  const isSelected = selectedTopicId === node.topic.id;
  const isSearchMatch = isFiltering && matchedIds.has(node.topic.id);
  const isDimmed = node.topic.status !== 'active';

  const depthClass =
    DEPTH_PADDING_CLASSES[Math.min(node.depth, DEPTH_PADDING_CLASSES.length - 1)];

  return (
    <li className="border-b border-zohor-border/70 last:border-b-0">
      <div
        data-testid={`topic-tree-row-${node.topic.id}`}
        data-depth={node.depth}
        data-status={node.topic.status}
        className={`group flex items-start justify-between gap-2 py-3 pl-3 transition-colors duration-150 ${depthClass} ${
          isSelected
            ? 'bg-zohor-cream/80'
            : isSearchMatch
              ? 'bg-zohor-cream-subtle/90 hover:bg-zohor-cream/60'
              : 'hover:bg-zohor-cream-subtle/60'
        }`}
      >
        {/* Expand/Collapse + Selectable Topic Body */}
        <div className="flex min-w-0 flex-1 items-start gap-2">
          {hasAnyChildren ? (
            <button
              type="button"
              onClick={() => onToggleExpand(node.topic.id)}
              aria-expanded={isExpanded}
              aria-label={
                isExpanded
                  ? `جمع‌کردن زیرموضوعات ${node.topic.persianTitle}`
                  : `بازکردن زیرموضوعات ${node.topic.persianTitle}`
              }
              data-testid={`topic-toggle-${node.topic.id}`}
              className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream hover:text-zohor-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zohor-primary"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" strokeWidth={1.85} />
              ) : (
                <ChevronLeft className="h-4 w-4" strokeWidth={1.85} />
              )}
            </button>
          ) : (
            <span
              className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center text-zohor-border-strong select-none"
              aria-hidden="true"
            >
              –
            </span>
          )}

          <button
            type="button"
            onClick={() => onSelect(node.topic.id)}
            data-testid={`topic-select-${node.topic.id}`}
            aria-current={isSelected ? 'true' : undefined}
            className="flex min-w-0 flex-1 flex-col items-start text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary rounded-md"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={`text-[13.5px] leading-snug ${
                  isSelected
                    ? 'font-semibold text-zohor-text'
                    : isDimmed
                      ? 'font-medium text-zohor-secondary'
                      : 'font-medium text-zohor-text'
                }`}
              >
                {node.topic.persianTitle}
              </span>
              <TopicStatusBadge status={node.topic.status} compact />
              {node.depth >= 3 && (
                <span className="zohor-numerals text-[11px] text-zohor-secondary">
                  سطح {formatPersianNumber(node.depth + 1)}
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zohor-secondary">
              <span dir="ltr" className="font-mono text-[11px] text-zohor-secondary/90">
                {node.topic.id}
              </span>
              <span aria-hidden="true">·</span>
              <span className="zohor-numerals">
                {formatPersianNumber(node.directChildrenCount)} زیرموضوع
              </span>
              <span aria-hidden="true">·</span>
              <span className="zohor-numerals">
                {formatPersianNumber(node.directContentCount)} محتوای نمونه
              </span>
              {node.totalContentCount > node.directContentCount && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="zohor-numerals">
                    کل شاخه: {formatPersianNumber(node.totalContentCount)}
                  </span>
                </>
              )}
            </div>
          </button>
        </div>

        {/* Row Quick Actions: Sibling Reorder + Add Subtopic */}
        <div className="flex shrink-0 items-center gap-1 pt-0.5">
          <button
            type="button"
            onClick={() => onReorder(node.topic.id, 'up')}
            disabled={siblingIndex === 0}
            title={`انتقال «${node.topic.persianTitle}» به بالا`}
            aria-label={`انتقال ${node.topic.persianTitle} به بالا`}
            data-testid={`topic-move-up-${node.topic.id}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-zohor-secondary transition-colors duration-150 hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => onReorder(node.topic.id, 'down')}
            disabled={siblingIndex === siblingCount - 1}
            title={`انتقال «${node.topic.persianTitle}» به پایین`}
            aria-label={`انتقال ${node.topic.persianTitle} به پایین`}
            data-testid={`topic-move-down-${node.topic.id}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-zohor-secondary transition-colors duration-150 hover:border-zohor-border hover:bg-zohor-surface hover:text-zohor-text disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => onAddSubtopic(node.topic.id)}
            title={`افزودن زیرموضوع برای «${node.topic.persianTitle}»`}
            aria-label={`افزودن زیرموضوع برای ${node.topic.persianTitle}`}
            data-testid={`topic-add-child-${node.topic.id}`}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-zohor-border bg-zohor-surface px-2 text-[11.5px] font-medium text-zohor-primary whitespace-nowrap transition-colors duration-150 hover:border-zohor-primary/40 hover:bg-zohor-cream-subtle"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span className="hidden sm:inline">زیرموضوع</span>
          </button>
        </div>
      </div>

      {hasAnyChildren && isExpanded && visibleChildren.length > 0 && (
        <ul
          role="group"
          aria-label={`زیرموضوعات ${node.topic.persianTitle}`}
          className="border-t border-zohor-border/60 bg-zohor-surface"
        >
          {visibleChildren.map((childNode, idx) => (
            <TopicTreeItem
              key={childNode.topic.id}
              node={childNode}
              siblingIndex={idx}
              siblingCount={visibleChildren.length}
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
      )}
    </li>
  );
}
