import type {
  ScientificTopic,
  SelectableTopicOption,
  TopicContentReviewStatus,
  TopicDependencySummary,
  TopicRelatedContentType,
  TopicRelatedSampleContent,
  TopicStatus,
  TopicTreeNode,
} from './types';

export interface TopicStatusMeta {
  id: TopicStatus;
  label: string;
  description: string;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export const TOPIC_STATUSES: TopicStatusMeta[] = [
  {
    id: 'active',
    label: 'فعال',
    description: 'در ساختار علمی و فهرست انتخاب موضوع برای محتوای جدید قابل استفاده است.',
    colorVar: 'var(--zohor-status-published)',
    surfaceClass: 'bg-[#EEF4F0]',
    borderClass: 'border-[#CCE0D3]',
  },
  {
    id: 'inactive',
    label: 'غیرفعال',
    description:
      'از فهرست انتخاب موضوع برای محتوای جدید حذف می‌شود، اما سوابق و محتواهای تاریخی مرتبط محفوظ می‌مانند.',
    colorVar: 'var(--zohor-status-review)',
    surfaceClass: 'bg-[#F8F3E8]',
    borderClass: 'border-[#E7D8B8]',
  },
  {
    id: 'archived',
    label: 'آرشیوشده',
    description:
      'بایگانی‌شده بدون حذف فیزیکی؛ از انتخاب برای محتوای جدید کنار گذاشته شده و سابقه علمی آن حفظ شده است.',
    colorVar: 'var(--zohor-status-archived)',
    surfaceClass: 'bg-[#F2F0EE]',
    borderClass: 'border-[#DBD7D2]',
  },
];

export const TOPIC_STATUS_MAP: Record<TopicStatus, TopicStatusMeta> = TOPIC_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TopicStatus, TopicStatusMeta>,
);

export const TOPIC_CONTENT_TYPE_LABELS: Record<TopicRelatedContentType, string> = {
  quran_ref: 'ارجاع قرآنی',
  hadith: 'روایت',
  article: 'مقاله و پژوهش',
  book: 'کتاب و معرفی اثر',
  lecture: 'سخنرانی و رسانه',
  question: 'پرسش کاربر',
};

export const TOPIC_REVIEW_STATUS_LABELS: Record<
  TopicContentReviewStatus,
  { label: string; colorVar: string }
> = {
  draft: { label: 'پیش‌نویس', colorVar: 'var(--zohor-status-draft)' },
  pending_review: { label: 'در انتظار بررسی علمی', colorVar: 'var(--zohor-status-review)' },
  pending_independent_review: {
    label: 'در انتظار بازبینی مستقل',
    colorVar: 'var(--zohor-status-independent)',
  },
  needs_revision: { label: 'نیازمند اصلاح', colorVar: 'var(--zohor-status-revision)' },
  approved: { label: 'تأییدشده', colorVar: 'var(--zohor-status-approved)' },
  published: { label: 'منتشرشده', colorVar: 'var(--zohor-status-published)' },
};

export function formatPersianTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return formatted.replace(/\s*[,،]\s*/, ' · ');
}

export function sortSiblings(list: ScientificTopic[]): ScientificTopic[] {
  return [...list].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return a.persianTitle.localeCompare(b.persianTitle, 'fa');
  });
}

/**
 * Returns all descendant IDs of a topic recursively (with cycle safety).
 */
export function getDescendantIds(
  topics: ScientificTopic[],
  topicId: string,
): Set<string> {
  const childrenByParent = new Map<string, string[]>();
  for (const topic of topics) {
    if (topic.parentId) {
      const existing = childrenByParent.get(topic.parentId) ?? [];
      existing.push(topic.id);
      childrenByParent.set(topic.parentId, existing);
    }
  }

  const descendants = new Set<string>();
  const stack = [...(childrenByParent.get(topicId) ?? [])];

  while (stack.length > 0) {
    const currentId = stack.pop()!;
    if (descendants.has(currentId)) continue;
    descendants.add(currentId);
    const nextChildren = childrenByParent.get(currentId);
    if (nextChildren) {
      for (const childId of nextChildren) {
        if (!descendants.has(childId)) {
          stack.push(childId);
        }
      }
    }
  }

  return descendants;
}

/**
 * Prevents circular hierarchy: a topic cannot be its own parent or the child of any of its descendants.
 */
export function wouldCreateCycle(
  topics: ScientificTopic[],
  topicId: string,
  candidateParentId: string | null,
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === topicId) return true;
  const descendants = getDescendantIds(topics, topicId);
  return descendants.has(candidateParentId);
}

/**
 * Checks whether a candidate stable ID already exists (case-insensitive, trimmed).
 */
export function isDuplicateTopicId(
  topics: ScientificTopic[],
  candidateId: string,
  excludeTopicId?: string,
): boolean {
  const normalized = candidateId.trim().toLowerCase();
  if (!normalized) return false;
  return topics.some(
    (item) =>
      item.id.trim().toLowerCase() === normalized &&
      item.id !== excludeTopicId,
  );
}

/**
 * Stable ID format: lowercase letters, digits, and hyphens (e.g. topic-mahdaviyat-01).
 */
export function isValidTopicIdFormat(candidateId: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidateId.trim());
}

/**
 * Optional slug format validation when user fills slug field.
 */
export function isValidTopicSlugFormat(slug: string): boolean {
  const trimmed = slug.trim();
  if (!trimmed) return true;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed);
}

/**
 * Suggests a clean stable ID from English title or slug when creating a new topic.
 */
export function suggestTopicIdFromText(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('topic-') ? cleaned : `topic-${cleaned}`;
}

/**
 * Returns full hierarchical breadcrumb path from root down to topicId.
 */
export function getTopicBreadcrumbPath(
  topics: ScientificTopic[],
  topicId: string,
): ScientificTopic[] {
  const byId = new Map(topics.map((item) => [item.id, item]));
  const path: ScientificTopic[] = [];
  const visited = new Set<string>();

  let current = byId.get(topicId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return path;
}

export function formatTopicPath(topics: ScientificTopic[], topicId: string): string {
  return getTopicBreadcrumbPath(topics, topicId)
    .map((item) => item.persianTitle)
    .join(' / ');
}

/**
 * Builds unlimited-depth recursive tree sorted by displayOrder.
 */
export function buildTopicTree(
  topics: ScientificTopic[],
  relatedContent: TopicRelatedSampleContent[],
): TopicTreeNode[] {
  const contentCountByTopic = new Map<string, number>();
  for (const entry of relatedContent) {
    contentCountByTopic.set(
      entry.topicId,
      (contentCountByTopic.get(entry.topicId) ?? 0) + 1,
    );
  }

  const byId = new Map(topics.map((t) => [t.id, t]));
  const childrenByParent = new Map<string | null, ScientificTopic[]>();

  for (const topic of topics) {
    const safeParentId =
      topic.parentId && byId.has(topic.parentId) && topic.parentId !== topic.id
        ? topic.parentId
        : null;
    const bucket = childrenByParent.get(safeParentId) ?? [];
    bucket.push(topic);
    childrenByParent.set(safeParentId, bucket);
  }

  const buildNodes = (
    parentId: string | null,
    depth: number,
    ancestors: Set<string>,
  ): TopicTreeNode[] => {
    const siblings = sortSiblings(childrenByParent.get(parentId) ?? []);
    const nodes: TopicTreeNode[] = [];

    for (const topic of siblings) {
      if (ancestors.has(topic.id)) continue;
      const nextAncestors = new Set(ancestors);
      nextAncestors.add(topic.id);

      const children = buildNodes(topic.id, depth + 1, nextAncestors);
      const directChildrenCount = children.length;
      const totalDescendantsCount = children.reduce(
        (sum, child) => sum + 1 + child.totalDescendantsCount,
        0,
      );
      const directContentCount = contentCountByTopic.get(topic.id) ?? 0;
      const totalContentCount =
        directContentCount +
        children.reduce((sum, child) => sum + child.totalContentCount, 0);

      nodes.push({
        topic,
        depth,
        children,
        directChildrenCount,
        totalDescendantsCount,
        directContentCount,
        totalContentCount,
      });
    }

    return nodes;
  };

  return buildNodes(null, 0, new Set());
}

/**
 * Flattens a topic tree in visual hierarchy order for dropdown selectors.
 */
export function flattenTopicTree(
  nodes: TopicTreeNode[],
  topics: ScientificTopic[],
): SelectableTopicOption[] {
  const result: SelectableTopicOption[] = [];

  const visit = (list: TopicTreeNode[]) => {
    for (const node of list) {
      result.push({
        id: node.topic.id,
        persianTitle: node.topic.persianTitle,
        pathLabel: formatTopicPath(topics, node.topic.id),
        depth: node.depth,
        parentId: node.topic.parentId,
      });
      visit(node.children);
    }
  };

  visit(nodes);
  return result;
}

/**
 * Active-topic selector helper for new content registration.
 * Strictly excludes inactive and archived topics while leaving historical records untouched.
 */
export function getSelectableActiveTopics(
  topics: ScientificTopic[],
  relatedContent: TopicRelatedSampleContent[] = [],
): SelectableTopicOption[] {
  const tree = buildTopicTree(topics, relatedContent);
  const byId = new Map(topics.map((t) => [t.id, t]));
  return flattenTopicTree(tree, topics).filter(
    (option) => byId.get(option.id)?.status === 'active',
  );
}

/**
 * Computes direct and nested dependencies of a topic prior to archive, deactivate, or reparenting.
 */
export function getTopicDependencies(
  topics: ScientificTopic[],
  relatedContent: TopicRelatedSampleContent[],
  topicId: string,
): TopicDependencySummary {
  const directChildren = sortSiblings(
    topics.filter((item) => item.parentId === topicId),
  );
  const descendantIds = getDescendantIds(topics, topicId);
  const directContent = relatedContent.filter((item) => item.topicId === topicId);
  const descendantContentCount = relatedContent.filter((item) =>
    descendantIds.has(item.topicId),
  ).length;
  const totalContentCount = directContent.length + descendantContentCount;

  return {
    directChildren,
    totalDescendantsCount: descendantIds.size,
    directContent,
    descendantContentCount,
    totalContentCount,
    hasDependencies: directChildren.length > 0 || totalContentCount > 0,
  };
}

/**
 * Searches and filters the tree while keeping ancestor paths visible and auto-expanded.
 */
export function filterTopicsForTree(
  topics: ScientificTopic[],
  query: string,
  statusFilter: TopicStatus | 'all',
): {
  visibleIds: Set<string>;
  matchedIds: Set<string>;
  autoExpandIds: Set<string>;
  isFiltering: boolean;
} {
  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0 || statusFilter !== 'all';

  if (!isFiltering) {
    const allIds = new Set(topics.map((t) => t.id));
    return {
      visibleIds: allIds,
      matchedIds: allIds,
      autoExpandIds: new Set(),
      isFiltering: false,
    };
  }

  const matchedIds = new Set<string>();
  const visibleIds = new Set<string>();
  const autoExpandIds = new Set<string>();

  for (const topic of topics) {
    if (statusFilter !== 'all' && topic.status !== statusFilter) {
      continue;
    }

    if (normalizedQuery) {
      const haystack = [
        topic.persianTitle,
        topic.id,
        topic.slug,
        topic.englishTitle,
        topic.arabicTitle,
        topic.description,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        continue;
      }
    }

    matchedIds.add(topic.id);
    const breadcrumb = getTopicBreadcrumbPath(topics, topic.id);
    for (let i = 0; i < breadcrumb.length; i += 1) {
      visibleIds.add(breadcrumb[i].id);
      if (i < breadcrumb.length - 1) {
        autoExpandIds.add(breadcrumb[i].id);
      }
    }
  }

  return { visibleIds, matchedIds, autoExpandIds, isFiltering };
}

export function getNextDisplayOrder(
  topics: ScientificTopic[],
  parentId: string | null,
): number {
  const siblings = topics.filter((item) => item.parentId === parentId);
  if (siblings.length === 0) return 1;
  return Math.max(...siblings.map((item) => item.displayOrder)) + 1;
}

/**
 * Moves a topic up or down among siblings sharing the same parentId.
 */
export function reorderSiblingTopics(
  topics: ScientificTopic[],
  topicId: string,
  direction: 'up' | 'down',
): ScientificTopic[] {
  const target = topics.find((item) => item.id === topicId);
  if (!target) return topics;

  const siblings = sortSiblings(
    topics.filter((item) => item.parentId === target.parentId),
  );
  const currentIndex = siblings.findIndex((item) => item.id === topicId);
  if (currentIndex === -1) return topics;

  const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (swapIndex < 0 || swapIndex >= siblings.length) return topics;

  const reordered = [...siblings];
  const [moved] = reordered.splice(currentIndex, 1);
  reordered.splice(swapIndex, 0, moved);

  const nextOrderById = new Map<string, number>();
  reordered.forEach((item, index) => {
    nextOrderById.set(item.id, index + 1);
  });

  const nowIso = new Date().toISOString();
  const nowLabel = formatPersianTimestamp(new Date());

  return topics.map((item) => {
    const updatedOrder = nextOrderById.get(item.id);
    if (updatedOrder === undefined) return item;
    if (item.displayOrder === updatedOrder) return item;
    return {
      ...item,
      displayOrder: updatedOrder,
      updatedAt: nowIso,
      updatedAtLabel: nowLabel,
    };
  });
}
