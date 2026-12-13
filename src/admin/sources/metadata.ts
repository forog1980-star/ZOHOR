import type {
  ArticleSourceDetails,
  AudioVideoSourceDetails,
  BookSourceDetails,
  EncyclopediaDetails,
  HistoricalDocumentDetails,
  ManuscriptEditionDetails,
  OtherSourceDetails,
  PermissionFlag,
  RightsLicenseStatus,
  ScientificSource,
  SourceDetailGroup,
  SourceLanguage,
  SourceRightsInfo,
  SourceSortOption,
  SourceType,
  SourceVerificationStatus,
  ThesisSourceDetails,
  WebSourceDetails,
} from './types';

export interface SourceTypeMeta {
  id: SourceType;
  label: string;
  shortLabel: string;
  detailGroup: SourceDetailGroup;
  description: string;
}

export interface SourceVerificationMeta {
  id: SourceVerificationStatus;
  label: string;
  description: string;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export interface RightsLicenseMeta {
  id: RightsLicenseStatus;
  label: string;
  isRestricted: boolean;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export const SOURCE_TYPES: SourceTypeMeta[] = [
  {
    id: 'book',
    label: 'کتاب',
    shortLabel: 'کتاب',
    detailGroup: 'book',
    description: 'کتب روایی، تاریخی، کلامی و پژوهشی با مشخصات کامل نشر و شابک',
  },
  {
    id: 'research_article',
    label: 'مقاله علمی و پژوهشی',
    shortLabel: 'مقاله علمی',
    detailGroup: 'article',
    description: 'مقالات نشریات علمی، فصلنامه‌های تخصصی و مجموعه‌مقالات با مشخصات نشریه و DOI',
  },
  {
    id: 'web_article',
    label: 'مقاله و مطلب اینترنتی',
    shortLabel: 'مطلب اینترنتی',
    detailGroup: 'web',
    description: 'یادداشت‌ها و مقالات منتشرشده در وب همراه با نشانی اینترنتی و تاریخ آخرین دسترسی',
  },
  {
    id: 'website',
    label: 'پایگاه اینترنتی و وب‌سایت تخصصی',
    shortLabel: 'پایگاه اینترنتی',
    detailGroup: 'web',
    description: 'پورتال‌ها، پایگاه‌های پژوهشی و سامانه‌های مرجع اینترنتی با توضیح نوع و اعتبار منبع',
  },
  {
    id: 'thesis',
    label: 'پایان‌نامه و رساله',
    shortLabel: 'پایان‌نامه / رساله',
    detailGroup: 'thesis',
    description: 'پایان‌نامه‌های دانشگاهی و رساله‌های حوزوی همراه با مقطع، استاد راهنما و مؤسسه',
  },
  {
    id: 'manuscript_edition',
    label: 'نسخه خطی و نسخه چاپی',
    shortLabel: 'نسخه خطی / چاپی',
    detailGroup: 'manuscript',
    description: 'نسخ خطی، چاپ سنگی و چاپ‌های محققانه با مشخصات مخزن، شماره نسخه و مصحح',
  },
  {
    id: 'audio_video',
    label: 'سخنرانی و فایل صوتی/تصویری',
    shortLabel: 'صوتی / تصویری',
    detailGroup: 'audio_video',
    description: 'نشست‌های علمی، دروس و سخنرانی‌ها همراه با مشخصات سخنران، مدت زمان و لینک منبع اصلی',
  },
  {
    id: 'encyclopedia',
    label: 'دانشنامه و فرهنگ‌نامه',
    shortLabel: 'دانشنامه',
    detailGroup: 'encyclopedia',
    description: 'مدخل‌های دانشنامه‌ای، دایرةالمعارف‌ها و فرهنگ‌های تخصصی',
  },
  {
    id: 'historical_document',
    label: 'اسناد و مدارک تاریخی',
    shortLabel: 'سند تاریخی',
    detailGroup: 'historical',
    description: 'اسناد آرشیوی، مکاتبات و گزارش‌های تاریخی با مشخصات مرکز نگهداری و کد سند',
  },
  {
    id: 'other',
    label: 'سایر منابع',
    shortLabel: 'سایر منابع',
    detailGroup: 'other',
    description: 'سایر انواع منابع علمی و ارجاعی قابل توسعه در کتابخانه ZOHOR',
  },
];

export const SOURCE_TYPE_MAP: Record<SourceType, SourceTypeMeta> = SOURCE_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SourceType, SourceTypeMeta>,
);

export const SOURCE_VERIFICATION_STATUSES: SourceVerificationMeta[] = [
  {
    id: 'initial_entry',
    label: 'ثبت اولیه',
    description: 'منبع به تازگی در کتابخانه ثبت شده و هنوز بررسی علمی روی آن انجام نشده است.',
    colorVar: 'var(--zohor-status-draft)',
    surfaceClass: 'bg-[#F3F0EB]',
    borderClass: 'border-[#DDD6CC]',
  },
  {
    id: 'pending_review',
    label: 'در انتظار بررسی',
    description: 'مشخصات اولیه تکمیل شده و منبع در صف ارزیابی و بررسی اعتبار قرار دارد.',
    colorVar: 'var(--zohor-status-review)',
    surfaceClass: 'bg-[#F8F3E8]',
    borderClass: 'border-[#E7D8B8]',
  },
  {
    id: 'reviewed',
    label: 'بررسی‌شده',
    description: 'بررسی اولیه کتاب‌شناختی انجام شده؛ برای تأیید نهایی جهت استفاده منتظر جمع‌بندی است.',
    colorVar: 'var(--zohor-status-approved)',
    surfaceClass: 'bg-[#EEF3F6]',
    borderClass: 'border-[#CEDAE2]',
  },
  {
    id: 'approved_for_use',
    label: 'تأییدشده برای استفاده',
    description: 'منبع برای استناد و ارجاع در پژوهش‌های سامانه تأیید شده است (مستقل از ارزیابی علمی هر محتوا).',
    colorVar: 'var(--zohor-status-published)',
    surfaceClass: 'bg-[#EEF4F0]',
    borderClass: 'border-[#CCE0D3]',
  },
  {
    id: 'restricted_or_uncertain',
    label: 'دارای محدودیت یا ابهام',
    description: 'استفاده از منبع دارای ملاحظات علمی، نسخه‌ای یا حقوقی است و نیازمند دقت ویژه می‌باشد.',
    colorVar: 'var(--zohor-status-independent)',
    surfaceClass: 'bg-[#F4F0F7]',
    borderClass: 'border-[#DDD2E4]',
  },
  {
    id: 'rejected',
    label: 'ردشده',
    description: 'منبع به علت عدم احراز اعتبار یا نارسایی مستندات برای استناد در سامانه رد شده است.',
    colorVar: 'var(--zohor-status-withdrawn)',
    surfaceClass: 'bg-[#F9EFEF]',
    borderClass: 'border-[#E5CCCC]',
  },
  {
    id: 'archived',
    label: 'آرشیوشده',
    description: 'بدون حذف فیزیکی بایگانی شده است؛ سوابق ارجاعات تاریخی مرتبط با آن محفوظ می‌مانند.',
    colorVar: 'var(--zohor-status-archived)',
    surfaceClass: 'bg-[#F2F0EE]',
    borderClass: 'border-[#DBD7D2]',
  },
];

export const SOURCE_VERIFICATION_MAP: Record<
  SourceVerificationStatus,
  SourceVerificationMeta
> = SOURCE_VERIFICATION_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SourceVerificationStatus, SourceVerificationMeta>,
);

export const RIGHTS_LICENSE_STATUSES: RightsLicenseMeta[] = [
  {
    id: 'unspecified',
    label: 'مجوز مشخص نشده',
    isRestricted: true,
    colorVar: 'var(--zohor-status-draft)',
    surfaceClass: 'bg-[#F3F0EB]',
    borderClass: 'border-[#DDD6CC]',
  },
  {
    id: 'attribution_allowed',
    label: 'استفاده با ذکر منبع',
    isRestricted: false,
    colorVar: 'var(--zohor-status-approved)',
    surfaceClass: 'bg-[#EEF3F6]',
    borderClass: 'border-[#CEDAE2]',
  },
  {
    id: 'permission_required',
    label: 'نیازمند اجازه صاحب اثر',
    isRestricted: true,
    colorVar: 'var(--zohor-status-revision)',
    surfaceClass: 'bg-[#FAF0ED]',
    borderClass: 'border-[#E8CFC9]',
  },
  {
    id: 'licensed_for_publication',
    label: 'دارای مجوز انتشار',
    isRestricted: false,
    colorVar: 'var(--zohor-status-published)',
    surfaceClass: 'bg-[#EEF4F0]',
    borderClass: 'border-[#CCE0D3]',
  },
  {
    id: 'reference_only',
    label: 'فقط ارجاع به منبع اصلی',
    isRestricted: true,
    colorVar: 'var(--zohor-status-review)',
    surfaceClass: 'bg-[#F8F3E8]',
    borderClass: 'border-[#E7D8B8]',
  },
  {
    id: 'uncertain',
    label: 'وضعیت حقوقی نامشخص',
    isRestricted: true,
    colorVar: 'var(--zohor-status-withdrawn)',
    surfaceClass: 'bg-[#F9EFEF]',
    borderClass: 'border-[#E5CCCC]',
  },
];

export const RIGHTS_LICENSE_MAP: Record<RightsLicenseStatus, RightsLicenseMeta> =
  RIGHTS_LICENSE_STATUSES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<RightsLicenseStatus, RightsLicenseMeta>,
  );

export const PERMISSION_FLAG_OPTIONS: Array<{ id: PermissionFlag; label: string }> = [
  { id: 'unspecified', label: 'نامشخص' },
  { id: 'allowed', label: 'مجاز' },
  { id: 'restricted', label: 'مشروط / با اجازه' },
  { id: 'not_allowed', label: 'غیرمجاز' },
];

export const PERMISSION_FLAG_LABELS: Record<PermissionFlag, string> = {
  unspecified: 'نامشخص',
  allowed: 'مجاز',
  restricted: 'مشروط / با اجازه',
  not_allowed: 'غیرمجاز',
};

export const SOURCE_LANGUAGES: SourceLanguage[] = [
  'فارسی',
  'عربی',
  'انگلیسی',
  'چندزبانه',
  'سایر',
];

export const SOURCE_SORT_OPTIONS: Array<{ id: SourceSortOption; label: string }> = [
  { id: 'updated_desc', label: 'جدیدترین ویرایش' },
  { id: 'updated_asc', label: 'قدیمی‌ترین ویرایش' },
  { id: 'created_desc', label: 'جدیدترین تاریخ ثبت' },
  { id: 'title_asc', label: 'مرتب‌سازی الفبایی عنوان' },
];

export const THESIS_DEGREE_OPTIONS: string[] = [
  'کارشناسی ارشد',
  'دکتری تخصصی',
  'سطح ۳ و ۴ حوزوی',
  'پژوهش مستقل دانشگاهی/حوزوی',
];

export function formatPersianTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return formatted.replace(/\s*[,،]\s*/, ' · ');
}

export function isValidSourceIdFormat(candidateId: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidateId.trim());
}

export function isDuplicateSourceId(
  sources: ScientificSource[],
  candidateId: string,
  excludeId?: string,
): boolean {
  const normalized = candidateId.trim().toLowerCase();
  if (!normalized) return false;
  return sources.some(
    (item) =>
      item.id.trim().toLowerCase() === normalized && item.id !== excludeId,
  );
}

export function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function suggestSourceIdFromText(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('src-') ? cleaned : `src-${cleaned}`;
}

export function getSourceDetailGroup(type: SourceType): SourceDetailGroup {
  return SOURCE_TYPE_MAP[type].detailGroup;
}

export function hasRightsRestriction(source: ScientificSource): boolean {
  return RIGHTS_LICENSE_MAP[source.rights.usagePermissionStatus].isRestricted;
}

/**
 * Extracts primary author / speaker / publisher / origin string for table display and search.
 */
export function getSourcePrimaryCreator(source: ScientificSource): string {
  switch (getSourceDetailGroup(source.type)) {
    case 'book':
      return source.bookDetails?.authors || source.bookDetails?.publisher || '—';
    case 'article':
      return source.articleDetails?.authors || source.articleDetails?.journalName || '—';
    case 'web':
      return (
        source.webDetails?.organizationOrPublisher ||
        source.webDetails?.websiteTitle ||
        '—'
      );
    case 'audio_video':
      return (
        source.audioVideoDetails?.speakerOrProducer ||
        source.audioVideoDetails?.primaryOrigin ||
        '—'
      );
    case 'thesis':
      return (
        source.thesisDetails?.author ||
        source.thesisDetails?.universityOrInstitution ||
        '—'
      );
    case 'manuscript':
      return (
        source.manuscriptDetails?.author ||
        source.manuscriptDetails?.repositoryOrLibrary ||
        '—'
      );
    case 'encyclopedia':
      return (
        source.encyclopediaDetails?.encyclopediaName ||
        source.encyclopediaDetails?.entryAuthorOrEditor ||
        '—'
      );
    case 'historical':
      return (
        source.historicalDetails?.documentOrigin ||
        source.historicalDetails?.archiveOrCollection ||
        '—'
      );
    case 'other':
      return source.otherDetails?.creatorOrOrigin || '—';
  }
}

export function createDefaultRights(): SourceRightsInfo {
  return {
    rightsHolder: '',
    licenseType: '',
    usagePermissionStatus: 'unspecified',
    canQuote: 'unspecified',
    canRepublish: 'not_allowed',
    canTranslate: 'unspecified',
    canHostFile: 'not_allowed',
    usageRestrictions: '',
    legalNotes: '',
  };
}

export function createEmptyBookDetails(): BookSourceDetails {
  return {
    authors: '',
    translator: '',
    editorOrResearcher: '',
    publisher: '',
    publishPlace: '',
    publishYear: '',
    editionNumber: '',
    volumeCount: '',
    isbn: '',
  };
}

export function createEmptyArticleDetails(): ArticleSourceDetails {
  return {
    articleTitle: '',
    authors: '',
    journalName: '',
    volumeAndIssue: '',
    publishYear: '',
    pageNumbers: '',
    doi: '',
    url: '',
  };
}

export function createEmptyWebDetails(): WebSourceDetails {
  return {
    websiteTitle: '',
    organizationOrPublisher: '',
    url: '',
    publishDate: '',
    lastAccessedDate: '',
    credibilityAndTypeNote: '',
  };
}

export function createEmptyAudioVideoDetails(): AudioVideoSourceDetails {
  return {
    workTitle: '',
    speakerOrProducer: '',
    recordOrPublishDate: '',
    duration: '',
    primaryOrigin: '',
    accessUrl: '',
    licenseAndNotes: '',
  };
}

export function createEmptyThesisDetails(): ThesisSourceDetails {
  return {
    author: '',
    supervisor: '',
    degreeLevel: THESIS_DEGREE_OPTIONS[0],
    universityOrInstitution: '',
    defenseYear: '',
    url: '',
  };
}

export function createEmptyManuscriptDetails(): ManuscriptEditionDetails {
  return {
    author: '',
    scribeOrEditor: '',
    repositoryOrLibrary: '',
    catalogNumber: '',
    eraOrDate: '',
    editionNote: '',
  };
}

export function createEmptyEncyclopediaDetails(): EncyclopediaDetails {
  return {
    encyclopediaName: '',
    entryAuthorOrEditor: '',
    volumeNumber: '',
    publisher: '',
    publishYear: '',
    url: '',
  };
}

export function createEmptyHistoricalDetails(): HistoricalDocumentDetails {
  return {
    documentOrigin: '',
    archiveOrCollection: '',
    documentDate: '',
    documentCode: '',
    preservationNote: '',
  };
}

export function createEmptyOtherDetails(): OtherSourceDetails {
  return {
    creatorOrOrigin: '',
    identifierOrReference: '',
    publishOrCreationDate: '',
    url: '',
    additionalNote: '',
  };
}
