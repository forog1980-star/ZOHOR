import type { ContentType } from '../content/types';

export type SourceType =
  | 'book'
  | 'research_article'
  | 'web_article'
  | 'website'
  | 'thesis'
  | 'manuscript_edition'
  | 'audio_video'
  | 'encyclopedia'
  | 'historical_document'
  | 'other';

export type SourceDetailGroup =
  | 'book'
  | 'article'
  | 'web'
  | 'audio_video'
  | 'thesis'
  | 'manuscript'
  | 'encyclopedia'
  | 'historical'
  | 'other';

export type SourceLanguage = 'فارسی' | 'عربی' | 'انگلیسی' | 'چندزبانه' | 'سایر';

/**
 * Independent scholarly verification status for a library source.
 * Strictly decoupled from content publication and content scientific evaluation.
 */
export type SourceVerificationStatus =
  | 'initial_entry'
  | 'pending_review'
  | 'reviewed'
  | 'approved_for_use'
  | 'restricted_or_uncertain'
  | 'rejected'
  | 'archived';

export type RightsLicenseStatus =
  | 'unspecified'
  | 'attribution_allowed'
  | 'permission_required'
  | 'licensed_for_publication'
  | 'reference_only'
  | 'uncertain';

export type PermissionFlag =
  | 'allowed'
  | 'restricted'
  | 'not_allowed'
  | 'unspecified';

export interface SourceRightsInfo {
  rightsHolder: string;
  licenseType: string;
  usagePermissionStatus: RightsLicenseStatus;
  canQuote: PermissionFlag;
  canRepublish: PermissionFlag;
  canTranslate: PermissionFlag;
  canHostFile: PermissionFlag;
  usageRestrictions: string;
  legalNotes: string;
}

export interface BookSourceDetails {
  authors: string;
  translator: string;
  editorOrResearcher: string;
  publisher: string;
  publishPlace: string;
  publishYear: string;
  editionNumber: string;
  volumeCount: string;
  isbn: string;
}

export interface ArticleSourceDetails {
  articleTitle: string;
  authors: string;
  journalName: string;
  volumeAndIssue: string;
  publishYear: string;
  pageNumbers: string;
  doi: string;
  url: string;
}

export interface WebSourceDetails {
  websiteTitle: string;
  organizationOrPublisher: string;
  url: string;
  publishDate: string;
  lastAccessedDate: string;
  credibilityAndTypeNote: string;
}

export interface AudioVideoSourceDetails {
  workTitle: string;
  speakerOrProducer: string;
  recordOrPublishDate: string;
  duration: string;
  primaryOrigin: string;
  accessUrl: string;
  licenseAndNotes: string;
}

export interface ThesisSourceDetails {
  author: string;
  supervisor: string;
  degreeLevel: string;
  universityOrInstitution: string;
  defenseYear: string;
  url: string;
}

export interface ManuscriptEditionDetails {
  author: string;
  scribeOrEditor: string;
  repositoryOrLibrary: string;
  catalogNumber: string;
  eraOrDate: string;
  editionNote: string;
}

export interface EncyclopediaDetails {
  encyclopediaName: string;
  entryAuthorOrEditor: string;
  volumeNumber: string;
  publisher: string;
  publishYear: string;
  url: string;
}

export interface HistoricalDocumentDetails {
  documentOrigin: string;
  archiveOrCollection: string;
  documentDate: string;
  documentCode: string;
  preservationNote: string;
}

export interface OtherSourceDetails {
  creatorOrOrigin: string;
  identifierOrReference: string;
  publishOrCreationDate: string;
  url: string;
  additionalNote: string;
}

export interface SourceContentLink {
  contentId: string;
  title: string;
  contentType: ContentType | 'question';
  contentReviewStatusLabel: string;
  relationNote: string;
}

export interface ScientificSource {
  /** Stable unique identifier (immutable after creation for citation integrity) */
  id: string;
  persianTitle: string;
  originalTitle: string;
  arabicTitle: string;
  englishTitle: string;
  type: SourceType;
  /** Connected via Phase 5 stable scientific topic IDs */
  topicIds: string[];
  /** Experimental relations to sample content items */
  relatedContents: SourceContentLink[];
  shortDescription: string;
  language: SourceLanguage;
  verificationStatus: SourceVerificationStatus;
  /** Mandatory or optional rationale explaining approval, rejection, restriction, or review */
  verificationNote: string;
  rights: SourceRightsInfo;
  bookDetails?: BookSourceDetails;
  articleDetails?: ArticleSourceDetails;
  webDetails?: WebSourceDetails;
  audioVideoDetails?: AudioVideoSourceDetails;
  thesisDetails?: ThesisSourceDetails;
  manuscriptDetails?: ManuscriptEditionDetails;
  encyclopediaDetails?: EncyclopediaDetails;
  historicalDetails?: HistoricalDocumentDetails;
  otherDetails?: OtherSourceDetails;
  isSampleData: boolean;
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
}

export type SourceSortOption =
  | 'updated_desc'
  | 'updated_asc'
  | 'created_desc'
  | 'title_asc';

export interface SourceFilterState {
  query: string;
  type: SourceType | 'all';
  language: SourceLanguage | 'all';
  verificationStatus: SourceVerificationStatus | 'all';
  licenseStatus: RightsLicenseStatus | 'all';
  sortBy: SourceSortOption;
}
