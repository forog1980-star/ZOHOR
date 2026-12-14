export type SupportedLocale = 'fa' | 'ar' | 'en';
export type TextDirection = 'rtl' | 'ltr';

export type AdminRouteId =
  | 'dashboard'
  | 'content'
  | 'topics'
  | 'sources'
  | 'media'
  | 'banners'
  | 'comments'
  | 'users'
  | 'research_workflow'
  | 'learning'
  | 'glossary'
  | 'settings';

export type ContentWorkflowStatus =
  | 'draft'
  | 'pending_review'
  | 'needs_revision'
  | 'approved'
  | 'published';

export type ActivityKind =
  | 'content_created'
  | 'content_edited'
  | 'comment_approved'
  | 'review_submitted'
  | 'banner_updated';

export interface AdminNavItem {
  id: AdminRouteId;
  label: string;
  description: string;
  icon: 'dashboard' | 'content' | 'banners' | 'comments' | 'settings';
}

export interface DashboardStatItem {
  id: string;
  label: string;
  value: number;
  contextNote: string;
  icon: 'published' | 'review' | 'comments' | 'banners';
  targetRoute: AdminRouteId;
}

export interface ActivityRecord {
  id: string;
  kind: ActivityKind;
  title: string;
  subject: string;
  actor: string;
  timeLabel: string;
}

export interface ContentStatusItem {
  status: ContentWorkflowStatus;
  label: string;
  count: number;
  toneToken: string;
  description: string;
}

export interface QuickActionItem {
  id: string;
  title: string;
  description: string;
  icon: 'add_content' | 'manage_banners' | 'review_comments' | 'view_published';
  targetRoute: AdminRouteId;
  actionContextNote: string;
}
