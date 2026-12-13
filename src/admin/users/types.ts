/**
 * Active roles in ZOHOR v1 (UI preview only — aligned with Phase 4 AdminRolePreview).
 */
export type ActiveAdminRoleId = 'super_admin' | 'content_manager';

/**
 * Future roles prepared in architecture but strictly inactive / pending launch in v1.
 */
export type FutureAdminRoleId =
  | 'researcher'
  | 'independent_reviewer'
  | 'comment_moderator'
  | 'media_manager';

export type AdminRoleId = ActiveAdminRoleId | FutureAdminRoleId;

export type UserAccountStatus = 'active' | 'inactive' | 'archived';

export interface RoleDefinition {
  id: AdminRoleId;
  label: string;
  englishKey: string;
  isActiveInV1: boolean;
  availabilityLabel: string;
  description: string;
  allowedAreas: string[];
  restrictedAreas: string[];
  toneToken: string;
}

export interface AdminUserRecord {
  /** Stable unique identifier (immutable after creation, referenced by Phase 9 workflow) */
  id: string;
  displayName: string;
  fullName: string;
  /** Strictly experimental username/email — never real personal data */
  usernameOrEmail: string;
  role: ActiveAdminRoleId;
  /** Optional planned future scholarly specialty label (purely informational for Phase 9 display) */
  scholarlyTag?: string;
  status: UserAccountStatus;
  createdAt: string;
  createdAtLabel: string;
  lastActivityLabel: string;
  adminNotes: string;
  isSampleData: boolean;
}

export interface UserFilterState {
  query: string;
  role: ActiveAdminRoleId | 'all';
  status: UserAccountStatus | 'all';
}
