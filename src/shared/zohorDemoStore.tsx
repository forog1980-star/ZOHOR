import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { SAMPLE_BANNERS } from '../admin/banners/sampleBannerData';
import type { BannerItem } from '../admin/banners/types';
import { SAMPLE_CONTENT_ITEMS } from '../admin/content/sampleContentData';
import type { ContentItem } from '../admin/content/types';
import { SAMPLE_GLOSSARY_TERMS } from '../admin/glossary/sampleGlossaryData';
import type { GlossaryTerm } from '../admin/glossary/types';
import {
  SAMPLE_COMMENTS,
  SAMPLE_QUESTIONS,
} from '../admin/interactions/sampleInteractionData';
import type {
  CommentItem,
  QuestionItem,
  SubmitterType,
} from '../admin/interactions/types';
import { SAMPLE_LEARNING_PATHS } from '../admin/learning/sampleLearningData';
import type { LearningPath } from '../admin/learning/types';
import { INITIAL_SITE_SETTINGS } from '../admin/site-settings/sampleSiteSettings';
import type { SiteSettingsState } from '../admin/site-settings/types';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../admin/sources/sampleSourceData';
import type { ScientificSource } from '../admin/sources/types';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../admin/topics/sampleTopicData';
import type { ScientificTopic } from '../admin/topics/types';
import {
  SAMPLE_CLAIM_REVIEWS,
  type ClaimReviewRecord,
} from '../public-site/data/sampleClaimsData';

export interface PublicQuestionSubmission {
  title: string;
  body: string;
  authorDisplayName: string;
  submitterType: SubmitterType;
  relatedTopic: string;
}

export interface PublicCommentSubmission {
  body: string;
  authorDisplayName: string;
  submitterType: SubmitterType;
  relatedContentTitle: string;
  relatedTopic: string;
}

export interface ZohorDemoStoreValue {
  siteSettings: SiteSettingsState;
  setSiteSettings: Dispatch<SetStateAction<SiteSettingsState>>;
  learningPaths: LearningPath[];
  setLearningPaths: Dispatch<SetStateAction<LearningPath[]>>;
  glossaryTerms: GlossaryTerm[];
  setGlossaryTerms: Dispatch<SetStateAction<GlossaryTerm[]>>;
  banners: BannerItem[];
  setBanners: Dispatch<SetStateAction<BannerItem[]>>;
  topics: ScientificTopic[];
  setTopics: Dispatch<SetStateAction<ScientificTopic[]>>;
  contents: ContentItem[];
  setContents: Dispatch<SetStateAction<ContentItem[]>>;
  sources: ScientificSource[];
  setSources: Dispatch<SetStateAction<ScientificSource[]>>;
  comments: CommentItem[];
  setComments: Dispatch<SetStateAction<CommentItem[]>>;
  questions: QuestionItem[];
  setQuestions: Dispatch<SetStateAction<QuestionItem[]>>;
  claims: ClaimReviewRecord[];
  submitPublicQuestion: (input: PublicQuestionSubmission) => QuestionItem;
  submitPublicComment: (input: PublicCommentSubmission) => CommentItem;
  /** Strictly in-memory session flag (ZERO sessionStorage/localStorage) */
  hasDismissedWelcomeSplash: boolean;
  dismissWelcomeSplash: () => void;
}

function cloneInitialComments(): CommentItem[] {
  return SAMPLE_COMMENTS.map((c) => ({
    ...c,
    replies: c.replies.map((r) => ({ ...r })),
  }));
}

function cloneInitialQuestions(): QuestionItem[] {
  return SAMPLE_QUESTIONS.map((q) => ({
    ...q,
    officialReply: q.officialReply ? { ...q.officialReply } : null,
  }));
}

const ZohorDemoStoreContext = createContext<ZohorDemoStoreValue | null>(null);

export function ZohorDemoStoreProvider({ children }: { children: ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettingsState>(
    INITIAL_SITE_SETTINGS,
  );
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>(
    SAMPLE_LEARNING_PATHS,
  );
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>(
    SAMPLE_GLOSSARY_TERMS,
  );
  const [banners, setBanners] = useState<BannerItem[]>(() =>
    SAMPLE_BANNERS.map((item) => ({ ...item })),
  );
  const [topics, setTopics] = useState<ScientificTopic[]>(
    SAMPLE_SCIENTIFIC_TOPICS,
  );
  const [contents, setContents] = useState<ContentItem[]>(SAMPLE_CONTENT_ITEMS);
  const [sources, setSources] = useState<ScientificSource[]>(
    SAMPLE_SCIENTIFIC_SOURCES,
  );
  const [comments, setComments] = useState<CommentItem[]>(cloneInitialComments);
  const [questions, setQuestions] = useState<QuestionItem[]>(
    cloneInitialQuestions,
  );
  const [hasDismissedWelcomeSplash, setHasDismissedWelcomeSplash] =
    useState<boolean>(false);

  const value = useMemo<ZohorDemoStoreValue>(
    () => ({
      siteSettings,
      setSiteSettings,
      learningPaths,
      setLearningPaths,
      glossaryTerms,
      setGlossaryTerms,
      banners,
      setBanners,
      topics,
      setTopics,
      contents,
      setContents,
      sources,
      setSources,
      comments,
      setComments,
      questions,
      setQuestions,
      claims: SAMPLE_CLAIM_REVIEWS,
      submitPublicQuestion: (input) => {
        const record: QuestionItem = {
          id: `q-public-${Date.now()}`,
          title: input.title.trim(),
          body: input.body.trim(),
          authorDisplayName:
            input.authorDisplayName.trim() || 'کاربر مهمان (نمایشی)',
          submitterType: input.submitterType,
          relatedTopic: input.relatedTopic || 'مبانی مهدویت',
          createdAt: new Date().toISOString().slice(0, 16),
          moderationStatus: 'pending_review',
          answerStatus: 'unanswered',
          publishStatus: 'unpublished',
          isFeatured: false,
          moderationNote:
            'ثبت‌شده از سایت عمومی — در انتظار بررسی و تأیید تحریریه پیش از انتشار.',
          officialReply: null,
          isSampleData: true,
        };
        setQuestions((prev) => [record, ...prev]);
        return record;
      },
      submitPublicComment: (input) => {
        const record: CommentItem = {
          id: `c-public-${Date.now()}`,
          body: input.body.trim(),
          authorDisplayName:
            input.authorDisplayName.trim() || 'کاربر مهمان (نمایشی)',
          submitterType: input.submitterType,
          relatedContentTitle: input.relatedContentTitle || 'صفحه گفت‌وگوی عمومی',
          relatedTopic: input.relatedTopic || 'مبانی مهدویت',
          createdAt: new Date().toISOString().slice(0, 16),
          moderationStatus: 'pending_review',
          publishStatus: 'unpublished',
          moderationNote:
            'ثبت‌شده از سایت عمومی — بدون تأیید تحریریه منتشر نمی‌شود.',
          replies: [],
          isSampleData: true,
        };
        setComments((prev) => [record, ...prev]);
        return record;
      },
      hasDismissedWelcomeSplash,
      dismissWelcomeSplash: () => setHasDismissedWelcomeSplash(true),
    }),
    [
      siteSettings,
      learningPaths,
      glossaryTerms,
      banners,
      topics,
      contents,
      sources,
      comments,
      questions,
      hasDismissedWelcomeSplash,
    ],
  );

  return (
    <ZohorDemoStoreContext.Provider value={value}>
      {children}
    </ZohorDemoStoreContext.Provider>
  );
}

export function useZohorDemoStore(): ZohorDemoStoreValue {
  const ctx = useContext(ZohorDemoStoreContext);
  if (!ctx) {
    throw new Error(
      'useZohorDemoStore must be used inside ZohorDemoStoreProvider',
    );
  }
  return ctx;
}
