export type GlossaryPublishStatus = 'published_demo' | 'draft' | 'archived';

/**
 * Independent specialized GlossaryTerm entity for ZOHOR.
 * Sample definitions must always remain transparent as experimental placeholders until scholarly sign-off.
 */
export interface GlossaryTerm {
  id: string;
  persianTerm: string;
  arabicEquivalents: string[];
  englishEquivalents: string[];
  shortDefinition: string;
  detailedDefinition: string;
  researchNote?: string;
  /** References stable Phase 5 ScientificTopic IDs */
  topicIds: string[];
  /** References stable Phase 6 ScientificSource IDs */
  sourceIds: string[];
  /** References other GlossaryTerm IDs */
  relatedTermIds: string[];
  status: GlossaryPublishStatus;
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export interface GlossaryFilterState {
  query: string;
  letter: string;
  topicId: string;
  status: GlossaryPublishStatus | 'all';
}
