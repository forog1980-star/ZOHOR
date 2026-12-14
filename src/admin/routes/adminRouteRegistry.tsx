import type { ReactNode } from 'react';
import { BannerManagementPage } from '../banners/pages/BannerManagementPage';
import { ContentManagementPage } from '../content/pages/ContentManagementPage';
import { GlossaryPage } from '../glossary/pages/GlossaryPage';
import type { GlossaryTerm } from '../glossary/types';
import type { AdminLocaleDictionary } from '../i18n/fa';
import { InteractionManagementPage } from '../interactions/pages/InteractionManagementPage';
import type { AdminRolePreview } from '../interactions/types';
import { LearningPathsPage } from '../learning/pages/LearningPathsPage';
import type { LearningPath } from '../learning/types';
import { MediaManagementPage } from '../media/pages/MediaManagementPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ResearchWorkflowPage } from '../research-workflow/pages/ResearchWorkflowPage';
import { SiteSettingsPage } from '../site-settings/pages/SiteSettingsPage';
import type { SiteSettingsState } from '../site-settings/types';
import { SourceManagementPage } from '../sources/pages/SourceManagementPage';
import { TopicManagementPage } from '../topics/pages/TopicManagementPage';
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
      return <ContentManagementPage />;
    case 'topics':
      return <TopicManagementPage />;
    case 'sources':
      return <SourceManagementPage />;
    case 'media':
      return <MediaManagementPage />;
    case 'banners':
      return <BannerManagementPage />;
    case 'comments':
      return (
        <InteractionManagementPage
          activeRole={ctx.activeRole}
          onChangeRole={ctx.onChangeRole}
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
