import type { RightsLicenseStatus } from '../sources/types';

export type MediaType = 'image' | 'audio' | 'video' | 'pdf' | 'other_allowed';

/**
 * ZOHOR media hosting policy:
 * - referenced: primary default policy — file stays on its original source and ZOHOR only references it.
 * - hosted: future ZOHOR-hosted file requiring explicit legal permission and technical justification.
 */
export type MediaHostingMode = 'referenced' | 'hosted';

export type MediaPublishStatus =
  | 'draft'
  | 'ready_for_publish'
  | 'published'
  | 'archived';

export interface MediaRightsInfo {
  owner: string;
  licenseType: string;
  rightsStatus: RightsLicenseStatus;
  legalNote: string;
}

export interface MediaDimensions {
  width: number;
  height: number;
}

export interface MediaItem {
  /** Stable unique identifier (immutable after creation) */
  id: string;
  title: string;
  description: string;
  mediaType: MediaType;
  hostingMode: MediaHostingMode;
  hostingJustification: string;
  /** Sanitized basename only — never stores or displays local filesystem paths */
  fileName: string;
  extension: string;
  mimeType: string;
  fileSizeBytes: number;
  dimensions?: MediaDimensions;
  duration?: string;
  /** Optional stable reference to Phase 6 ScientificSource ID */
  primarySourceId: string | null;
  primarySourceLabel: string;
  referenceUrl: string;
  rights: MediaRightsInfo;
  publishStatus: MediaPublishStatus;
  /** Connected via Phase 5 stable scientific topic IDs */
  topicIds: string[];
  /** Connected via Phase 2 sample content IDs */
  relatedContentIds: string[];
  /** Ephemeral in-memory preview URL for locally selected experimental files (never persisted or uploaded) */
  localPreviewUrl?: string;
  /** Clean inline visual swatch key for sample visual previews without external network requests */
  samplePreviewTheme?: 'manuscript' | 'architecture' | 'calligraphy' | 'diagram';
  createdAt: string;
  createdAtLabel: string;
  updatedAt: string;
  updatedAtLabel: string;
  isSampleData: boolean;
}

export type MediaSortOption =
  | 'updated_desc'
  | 'updated_asc'
  | 'created_desc'
  | 'size_desc'
  | 'title_asc';

export interface MediaFilterState {
  query: string;
  mediaType: MediaType | 'all';
  hostingMode: MediaHostingMode | 'all';
  rightsStatus: RightsLicenseStatus | 'all';
  publishStatus: MediaPublishStatus | 'all';
  sortBy: MediaSortOption;
}

export interface LocalFileValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFileName?: string;
  extension?: string;
  detectedType?: MediaType;
  fileSizeBytes?: number;
  mimeType?: string;
}
