export type SiteLanguageCode = 'fa' | 'ar' | 'en' | 'fr';

export type SiteLinkType = 'internal' | 'external';

export interface SiteSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  enabled: boolean;
}

export interface SiteIdentitySettings {
  siteName: string;
  persianTitle: string;
  shortDescription: string;
  fullDescription: string;
  /** Primary brand logo asset from existing workspace files */
  selectedLogoAsset: string;
  /** Preserved secondary logo asset (never deleted or overwritten) */
  secondaryLogoAsset: string;
  /** Temporary Welcome Splash asset from existing workspace files */
  welcomeSplashAsset: string;
  welcomeSplashEnabled: boolean;
  /** External Quran Kareem reference link — empty means pending setup (never fake URL) */
  quranExternalUrl: string;
  quranSectionTitle: string;
  contactEmail: string;
  contactAddress: string;
  socialLinks: SiteSocialLink[];
  defaultLanguage: SiteLanguageCode;
  activeLanguages: SiteLanguageCode[];
  plannedLanguages: SiteLanguageCode[];
}

export interface SiteSubMenuItem {
  id: string;
  title: string;
  href: string;
  linkType: SiteLinkType;
  enabled: boolean;
}

export interface SiteMenuItem {
  id: string;
  title: string;
  href: string;
  linkType: SiteLinkType;
  order: number;
  enabled: boolean;
  children: SiteSubMenuItem[];
}

export interface FooterLinkItem {
  id: string;
  label: string;
  href: string;
  linkType: SiteLinkType;
  enabled: boolean;
}

export interface FooterColumnSection {
  id: string;
  title: string;
  order: number;
  enabled: boolean;
  links: FooterLinkItem[];
}

export interface FooterSettings {
  title: string;
  description: string;
  copyrightNotice: string;
  legalNotice: string;
  contactNote: string;
  sections: FooterColumnSection[];
}

export type HomeSectionKey =
  | 'narrations'
  | 'articles'
  | 'lectures'
  | 'library'
  | 'topics'
  | 'learning'
  | 'glossary'
  | 'claims'
  | 'discussions'
  | 'activities'
  | 'latest';

export interface HomeSectionConfig {
  id: HomeSectionKey;
  title: string;
  subtitle: string;
  enabled: boolean;
  order: number;
  itemCount: number;
}

export interface SeoPageOverride {
  id: string;
  routePath: string;
  pageLabel: string;
  metaTitle: string;
  metaDescription: string;
}

export interface SeoDemoSettings {
  defaultTitleTemplate: string;
  defaultMetaDescription: string;
  defaultShareImage: string;
  languageCode: SiteLanguageCode;
  textDirection: 'rtl' | 'ltr';
  pageOverrides: SeoPageOverride[];
}

export interface SiteSettingsState {
  identity: SiteIdentitySettings;
  menu: SiteMenuItem[];
  footer: FooterSettings;
  homeSections: HomeSectionConfig[];
  seo: SeoDemoSettings;
  updatedAtLabel: string;
  isSampleData: true;
}

export type SiteSettingsTabId =
  | 'identity'
  | 'menu'
  | 'footer'
  | 'home_sections'
  | 'seo';
