export type LearningLevel = 'beginner' | 'intermediate' | 'research';

export type LearningPublishStatus =
  | 'draft'
  | 'published_demo'
  | 'inactive'
  | 'archived';

export interface LearningStep {
  id: string;
  order: number;
  title: string;
  summary: string;
  estimatedMinutes?: number;
  /** References stable Phase 2 ContentItem IDs */
  contentIds: string[];
}

/**
 * Independent LearningPath entity — strictly separate from ScientificTopic and ContentType.
 */
export interface LearningPath {
  id: string;
  persianTitle: string;
  arabicTitle?: string;
  englishTitle?: string;
  shortDescription: string;
  /** Optional existing local visual asset path or icon key */
  coverAssetPath?: string;
  level: LearningLevel;
  displayOrder: number;
  status: LearningPublishStatus;
  /** References stable Phase 5 ScientificTopic IDs */
  topicIds: string[];
  /** Direct related Phase 2 ContentItem IDs (in addition to step-level links) */
  relatedContentIds: string[];
  estimatedStudyMinutes?: number;
  steps: LearningStep[];
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export interface LearningFilterState {
  query: string;
  level: LearningLevel | 'all';
  status: LearningPublishStatus | 'all';
  topicId: string;
  sortBy: 'order_asc' | 'updated_desc' | 'title_asc';
}
