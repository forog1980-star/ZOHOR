import { computeBannerDisplayStatus } from '../admin/banners/metadata';
import type { BannerItem } from '../admin/banners/types';
import type { ContentItem, ContentStatus } from '../admin/content/types';
import type {
  GlossaryPublishStatus,
  GlossaryTerm,
} from '../admin/glossary/types';
import type {
  CommentItem,
  CommentReplyItem,
  QuestionItem,
} from '../admin/interactions/types';
import type {
  LearningPath,
  LearningPublishStatus,
} from '../admin/learning/types';
import type {
  ScientificSource,
  SourceVerificationStatus,
} from '../admin/sources/types';
import type { ScientificTopic, TopicStatus } from '../admin/topics/types';

/**
 * Explicit public visibility allowlists derived directly from ZOHOR domain enums.
 * Public pages MUST NEVER display records solely because they lack a forbidden status;
 * every entity must explicitly match its approved public allowlist.
 */
export const PUBLIC_ALLOWED_CONTENT_STATUSES: ReadonlySet<ContentStatus> =
  new Set<ContentStatus>(['published']);

export const PUBLIC_ALLOWED_SOURCE_STATUSES: ReadonlySet<SourceVerificationStatus> =
  new Set<SourceVerificationStatus>(['approved_for_use']);

export const PUBLIC_ALLOWED_TOPIC_STATUSES: ReadonlySet<TopicStatus> =
  new Set<TopicStatus>(['active']);

export const PUBLIC_ALLOWED_LEARNING_STATUSES: ReadonlySet<LearningPublishStatus> =
  new Set<LearningPublishStatus>(['published_demo']);

export const PUBLIC_ALLOWED_GLOSSARY_STATUSES: ReadonlySet<GlossaryPublishStatus> =
  new Set<GlossaryPublishStatus>(['published_demo']);

export function isContentPubliclyVisible(item: ContentItem): boolean {
  return PUBLIC_ALLOWED_CONTENT_STATUSES.has(item.status);
}

export function isSourcePubliclyVisible(source: ScientificSource): boolean {
  return PUBLIC_ALLOWED_SOURCE_STATUSES.has(source.verificationStatus);
}

export function isTopicPubliclyVisible(topic: ScientificTopic): boolean {
  return PUBLIC_ALLOWED_TOPIC_STATUSES.has(topic.status);
}

export function isLearningPathPubliclyVisible(path: LearningPath): boolean {
  return PUBLIC_ALLOWED_LEARNING_STATUSES.has(path.status);
}

export function isGlossaryTermPubliclyVisible(term: GlossaryTerm): boolean {
  return PUBLIC_ALLOWED_GLOSSARY_STATUSES.has(term.status);
}

export function isBannerPubliclyVisible(banner: BannerItem): boolean {
  return computeBannerDisplayStatus(banner) === 'active';
}

export function isCommentPubliclyVisible(comment: CommentItem): boolean {
  return (
    comment.moderationStatus === 'approved' &&
    comment.publishStatus === 'published'
  );
}

export function isCommentReplyPubliclyVisible(
  reply: CommentReplyItem,
): boolean {
  return (
    reply.moderationStatus === 'approved' &&
    reply.publishStatus === 'published'
  );
}

export function isQuestionPubliclyVisible(question: QuestionItem): boolean {
  return (
    question.moderationStatus === 'approved' &&
    question.publishStatus === 'published'
  );
}

export function isOfficialReplyPubliclyVisible(
  question: QuestionItem,
): boolean {
  return Boolean(
    question.officialReply && question.officialReply.status === 'published',
  );
}
