import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { BannerManagementPage } from '../banners/pages/BannerManagementPage';
import type { BannerItem } from '../banners/types';
import { ContentManagementPage } from '../content/pages/ContentManagementPage';
import type { ContentItem } from '../content/types';
import { GlossaryPage } from '../glossary/pages/GlossaryPage';
import type { GlossaryTerm } from '../glossary/types';
import type { AdminLocaleDictionary } from '../i18n/fa';
import { InteractionManagementPage } from '../interactions/pages/InteractionManagementPage';
import type {
  AdminRolePreview,
  CommentItem,
  QuestionItem,
} from '../interactions/types';
import { LearningPathsPage } from '../learning/pages/LearningPathsPage';
import type { LearningPath } from '../learning/types';
import { MediaManagementPage } from '../media/pages/MediaManagementPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ResearchWorkflowPage } from '../research-workflow/pages/ResearchWorkflowPage';
import { SiteSettingsPage } from '../site-settings/pages/SiteSettingsPage';
import type { SiteSettingsState } from '../site-settings/types';
import { SourceManagementPage } from '../sources/pages/SourceManagementPage';
import type { ScientificSource } from '../sources/types';
import { TopicManagementPage } from '../topics/pages/TopicManagementPage';
import type { ScientificTopic } from '../topics/types';
import type { AdminRouteId } from '../types/admin';
import { UserManagementPage } from '../users/pages/UserManagementPage';

export const ADMIN_VALID_ROUTES: ReadonlySet<string> = new Set<AdminRouteId>([
  'dashboard',
  'content',
  'topics',
  'sources',
  'media',
  'banners',
  'comments',
  'users',
  'research_workflow',
  'learning',
  'glossary',
  'settings',
]);

export interface AdminRouteRenderContext {
  activeRoute: AdminRouteId;
  activeRole: AdminRolePreview;
  roleDictionary: AdminLocaleDictionary;
  actionContextNote: string | null;
  onSelectRoute: (route: AdminRouteId, contextNote?: string) => void;
  onChangeRole: (nextRole: AdminRolePreview) => void;
  /** Optional shared transient state hooks for live Admin <-> Public Website preview */
  banners?: BannerItem[];
  onBannersChange?: Dispatch<SetStateAction<BannerItem[]>>;
  contents?: ContentItem[];
  onContentsChange?: Dispatch<SetStateAction<ContentItem[]>>;
  topics?: ScientificTopic[];
  onTopicsChange?: Dispatch<SetStateAction<ScientificTopic[]>>;
  sources?: ScientificSource[];
  onSourcesChange?: Dispatch<SetStateAction<ScientificSource[]>>;
  comments?: CommentItem[];
  onCommentsChange?: Dispatch<SetStateAction<CommentItem[]>>;
  questions?: QuestionItem[];
  onQuestionsChange?: Dispatch<SetStateAction<QuestionItem[]>>;
  learningPaths?: LearningPath[];
  onLearningPathsChange?: (next: LearningPath[]) => void;
  glossaryTerms?: GlossaryTerm[];
  onGlossaryTermsChange?: (next: GlossaryTerm[]) => void;
  siteSettings?: SiteSettingsState;
  onSiteSettingsChange?: (next: SiteSettingsState) => void;
  renderSettingsPage?: () => ReactNode;
}

/**
 * Modular Admin Route Registry — keeps AdminApp.tsx focused on shell & UI role preview
 * without growing monolithic conditional branches.
 */
export function renderAdminRoute(ctx: AdminRouteRenderContext): ReactNode {
  switch (ctx.activeRoute) {
    case 'dashboard':
      return (
        <DashboardPage
          dictionary={ctx.roleDictionary}
          onNavigate={ctx.onSelectRoute}
        />
      );
    case 'content':
      return (
        <ContentManagementPage
          externalItems={ctx.contents}
          onItemsChange={ctx.onContentsChange}
        />
      );
    case 'topics':
      return (
        <TopicManagementPage
          externalTopics={ctx.topics}
          onTopicsChange={ctx.onTopicsChange}
        />
      );
    case 'sources':
      return (
        <SourceManagementPage
          externalSources={ctx.sources}
          onSourcesChange={ctx.onSourcesChange}
        />
      );
    case 'media':
      return <MediaManagementPage />;
    case 'banners':
      return (
        <BannerManagementPage
          externalBanners={ctx.banners}
          onBannersChange={ctx.onBannersChange}
        />
      );
    case 'comments':
      return (
        <InteractionManagementPage
          activeRole={ctx.activeRole}
          onChangeRole={ctx.onChangeRole}
          externalComments={ctx.comments}
          onCommentsChange={ctx.onCommentsChange}
          externalQuestions={ctx.questions}
          onQuestionsChange={ctx.onQuestionsChange}
        />
      );
    case 'users':
      return (
        <UserManagementPage
          activeRole={ctx.activeRole}
          onChangeActiveRole={ctx.onChangeRole}
        />
      );
    case 'research_workflow':
      return <ResearchWorkflowPage />;
    case 'learning':
      return (
        <LearningPathsPage
          externalPaths={ctx.learningPaths}
          onPathsChange={ctx.onLearningPathsChange}
        />
      );
    case 'glossary':
      return (
        <GlossaryPage
          externalTerms={ctx.glossaryTerms}
          onTermsChange={ctx.onGlossaryTermsChange}
        />
      );
    case 'settings':
      if (ctx.renderSettingsPage) {
        return ctx.renderSettingsPage();
      }
      return (
        <SiteSettingsPage
          externalSettings={ctx.siteSettings}
          onSettingsChange={ctx.onSiteSettingsChange}
          activeRole={ctx.activeRole}
        />
      );
  }
}
