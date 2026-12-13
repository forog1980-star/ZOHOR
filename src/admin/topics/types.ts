export type TopicStatus = 'active' | 'inactive' | 'archived';

/**
 * Independent content types (aligned with Phase 2 Content Management & Phase 4 Interactions).
 * Kept strictly decoupled from ScientificTopic so one topic can connect to multiple content types.
 */
export type TopicRelatedContentType =
  | 'quran_ref'
  | 'hadith'
  | 'article'
  | 'book'
  | 'lecture'
  | 'question';

/**
 * Independent scientific / editorial review status of linked sample content.
 * Completely separate from TopicStatus.
 */
export type TopicContentReviewStatus =
  | 'draft'
  | 'pending_review'
  | 'pending_independent_review'
  | 'needs_revision'
  | 'approved'
  | 'published';

export interface ScientificTopic {
  /** Stable unique identifier (immutable after creation for reference integrity) */
  id: string;
  persianTitle: string;
  /** Optional multilingual fields prepared for future localization */
  englishTitle: string;
  arabicTitle: string;
  slug: string;
  description: string;
  /** Explicit parent reference; null indicates a root topic. Unlimited depth supported. */
  parentId: string | null;
  /** Explicit sibling ordering (1-based integer within the same parentId group) */
  displayOrder: number;
  status: TopicStatus;
  isSampleData: boolean;
  createdAt: string;
  updatedAt: string;
  updatedAtLabel: string;
}

export interface TopicRelatedSampleContent {
  id: string;
  topicId: string;
  title: string;
  contentType: TopicRelatedContentType;
  reviewStatus: TopicContentReviewStatus;
  isSampleData: boolean;
}

export interface TopicTreeNode {
  topic: ScientificTopic;
  depth: number;
  children: TopicTreeNode[];
  directChildrenCount: number;
  totalDescendantsCount: number;
  directContentCount: number;
  totalContentCount: number;
}

export interface TopicFilterState {
  query: string;
  status: TopicStatus | 'all';
}

export interface SelectableTopicOption {
  id: string;
  persianTitle: string;
  pathLabel: string;
  depth: number;
  parentId: string | null;
}

export interface TopicDependencySummary {
  directChildren: ScientificTopic[];
  totalDescendantsCount: number;
  directContent: TopicRelatedSampleContent[];
  descendantContentCount: number;
  totalContentCount: number;
  hasDependencies: boolean;
}

export interface TopicFormValues {
  id: string;
  persianTitle: string;
  englishTitle: string;
  arabicTitle: string;
  slug: string;
  description: string;
  parentId: string | null;
  displayOrder: number;
  status: TopicStatus;
}
