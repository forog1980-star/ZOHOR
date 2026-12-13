export type ContentType =
  | 'quran_ref'
  | 'hadith'
  | 'article'
  | 'book'
  | 'lecture';

export type ContentStatus =
  | 'draft'
  | 'pending_review'
  | 'needs_revision'
  | 'pending_independent_review'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'archived'
  | 'withdrawn';

export type ContentDepthLevel = 'general' | 'intermediate' | 'research';

export type ContentLanguage = 'فارسی' | 'عربی' | 'انگلیسی';

export type LectureMediaType = 'صوتی' | 'تصویری' | 'صوتی و تصویری';

export interface QuranRefPayload {
  surahName: string;
  ayahRange: string;
  externalSourceUrl: string;
  internalNote: string;
}

export interface HadithPayload {
  arabicText: string;
  persianTranslation: string;
  primarySource: string;
  bookName: string;
  authorName: string;
  volume: string;
  page: string;
  chapterOrHadithNumber: string;
  numberingMethod: string;
  narrators: string;
  chainInfo: string;
  scholarlyEvaluation: string;
  evaluationBasis: string;
  relatedTopics: string;
  additionalNotes: string;
}

export interface ArticlePayload {
  body: string;
  author: string;
  references: string;
  relatedTopics: string;
  language: ContentLanguage;
  writtenDate: string;
  internalNote: string;
}

export interface BookPayload {
  author: string;
  translator: string;
  publisher: string;
  publishYear: string;
  language: ContentLanguage;
  isbn: string;
  relatedTopics: string;
  coverPreviewLabel: string;
  externalLink: string;
  rightsStatus: string;
}

export interface LecturePayload {
  speakerName: string;
  eventOrPublishDate: string;
  mediaType: LectureMediaType;
  primarySourceUrl: string;
  duration: string;
  language: ContentLanguage;
  additionalNotes: string;
  licenseStatus: string;
}

export interface ContentItemBase {
  id: string;
  title: string;
  summary: string;
  topic: string;
  depthLevel: ContentDepthLevel;
  status: ContentStatus;
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export type ContentItem =
  | (ContentItemBase & { type: 'quran_ref'; payload: QuranRefPayload })
  | (ContentItemBase & { type: 'hadith'; payload: HadithPayload })
  | (ContentItemBase & { type: 'article'; payload: ArticlePayload })
  | (ContentItemBase & { type: 'book'; payload: BookPayload })
  | (ContentItemBase & { type: 'lecture'; payload: LecturePayload });

export type ContentSortOption =
  | 'updated_desc'
  | 'updated_asc'
  | 'created_desc'
  | 'created_asc';

export interface ContentFilterState {
  query: string;
  type: ContentType | 'all';
  status: ContentStatus | 'all';
  topic: string | 'all';
  sortBy: ContentSortOption;
}
