/**
 * Only two active roles are permitted in ZOHOR v1 (UI/architectural preview only).
 */
export type AdminRolePreview = 'super_admin' | 'content_manager';

export type InteractionTabId = 'comments' | 'questions';

export type SubmitterType = 'registered' | 'guest';

/**
 * Editorial review/moderation status — strictly separated from publish status.
 */
export type ModerationStatus =
  | 'pending_review'
  | 'approved'
  | 'needs_revision'
  | 'rejected'
  | 'archived';

/**
 * Publication visibility status — strictly separated from review status.
 */
export type PublishStatus = 'unpublished' | 'ready_to_publish' | 'published';

/**
 * Lifecycle status of the official answer attached to a user question.
 */
export type QuestionAnswerStatus =
  | 'unanswered'
  | 'drafting'
  | 'ready_for_review'
  | 'approved'
  | 'published';

/**
 * Internal workflow status of the official ZOHOR reply record.
 */
export type OfficialReplyStatus =
  | 'draft'
  | 'ready_for_review'
  | 'approved'
  | 'published';

export type InteractionSortOption = 'newest' | 'oldest';

export interface CommentReplyItem {
  id: string;
  parentCommentId: string;
  body: string;
  authorDisplayName: string;
  submitterType: SubmitterType;
  createdAt: string;
  moderationStatus: ModerationStatus;
  publishStatus: PublishStatus;
  moderationNote?: string;
  isSampleData: boolean;
}

export interface CommentItem {
  id: string;
  body: string;
  authorDisplayName: string;
  submitterType: SubmitterType;
  relatedContentTitle: string;
  relatedTopic: string;
  createdAt: string;
  moderationStatus: ModerationStatus;
  publishStatus: PublishStatus;
  moderationNote?: string;
  replies: CommentReplyItem[];
  isSampleData: boolean;
}

export interface OfficialReplyRecord {
  id: string;
  body: string;
  relatedTopic: string;
  /** Internal manager note — never shown publicly */
  internalNote: string;
  status: OfficialReplyStatus;
  createdAt: string;
  updatedAt: string;
  authorRoleLabel: string;
  isSampleData: boolean;
}

export interface QuestionItem {
  id: string;
  title: string;
  body: string;
  authorDisplayName: string;
  submitterType: SubmitterType;
  relatedTopic: string;
  createdAt: string;
  moderationStatus: ModerationStatus;
  answerStatus: QuestionAnswerStatus;
  publishStatus: PublishStatus;
  isFeatured: boolean;
  moderationNote?: string;
  officialReply: OfficialReplyRecord | null;
  isSampleData: boolean;
}

export interface CommentFilterState {
  query: string;
  moderationStatus: ModerationStatus | 'all';
  publishStatus: PublishStatus | 'all';
  submitterType: SubmitterType | 'all';
  topic: string;
  sortBy: InteractionSortOption;
}

export interface QuestionFilterState {
  query: string;
  moderationStatus: ModerationStatus | 'all';
  answerStatus: QuestionAnswerStatus | 'all';
  topic: string;
  sortBy: InteractionSortOption;
}
