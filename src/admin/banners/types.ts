/**
 * Stored administrative state selected by the editor/manager.
 * Kept intentionally separate from the computed display status.
 */
export type BannerAdminState = 'draft' | 'enabled' | 'disabled';

/**
 * Computed effective display status derived from adminState + schedule window.
 */
export type BannerDisplayStatus =
  | 'draft'
  | 'scheduled'
  | 'active'
  | 'inactive'
  | 'expired';

export type BannerLinkType = 'internal' | 'external';

export interface BannerImageAsset {
  url: string;
  fileName: string;
  fileSizeBytes?: number;
  mimeType?: string;
  isSample?: boolean;
  isObjectUrl?: boolean;
}

export interface BannerItem {
  id: string;
  title: string;
  description: string;
  desktopImage: BannerImageAsset | null;
  mobileImage: BannerImageAsset | null;
  ctaText: string;
  linkType: BannerLinkType;
  targetUrl: string;
  displayOrder: number;
  /** Local datetime string YYYY-MM-DDTHH:mm or empty string */
  startAt: string;
  /** Local datetime string YYYY-MM-DDTHH:mm or empty string */
  endAt: string;
  /** Stored management state (separate from computed display status) */
  adminState: BannerAdminState;
  updatedAt: string;
  isSampleData: boolean;
}

export type BannerSortOption =
  | 'order_asc'
  | 'order_desc'
  | 'start_desc'
  | 'start_asc'
  | 'updated_desc';

export interface BannerFilterState {
  query: string;
  status: BannerDisplayStatus | 'all';
  sortBy: BannerSortOption;
}
