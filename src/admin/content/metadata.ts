import { SAMPLE_SCIENTIFIC_TOPICS } from '../topics/sampleTopicData';
import type {
  ContentDepthLevel,
  ContentLanguage,
  ContentSortOption,
  ContentStatus,
  ContentType,
  LectureMediaType,
} from './types';

export interface ContentTypeMeta {
  id: ContentType;
  label: string;
  shortLabel: string;
  description: string;
  formSubtitle: string;
}

export interface ContentStatusMeta {
  id: ContentStatus;
  label: string;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export const CONTENT_TYPES: ContentTypeMeta[] = [
  {
    id: 'quran_ref',
    label: 'آیه یا ارجاع قرآنی',
    shortLabel: 'ارجاع قرآنی',
    description: 'ثبت مشخصات شناسایی آیه، توضیح کوتاه موضوعی و لینک منبع بیرونی بدون ذخیره متن کامل قرآن',
    formSubtitle: 'در نسخه اولیه ZOHOR متن کامل آیات ذخیره یا بازنشر نمی‌شود؛ صرفاً اطلاعات ارجاعی ثبت می‌گردد.',
  },
  {
    id: 'hadith',
    label: 'روایت',
    shortLabel: 'روایت',
    description: 'ثبت متن عربی، ترجمه فارسی، شناسنامه کامل منبع، سند و فیلدهای آزمایشی ارزیابی علمی',
    formSubtitle: 'فیلدهای ارزیابی علمی در این مرحله صرفاً آزمایشی و ثبت‌شونده هستند و به معنای تأیید علمی نیستند.',
  },
  {
    id: 'article',
    label: 'مقاله و پژوهش',
    shortLabel: 'مقاله و پژوهش',
    description: 'نگارش مدخل یا مقاله علمی همراه با خلاصه، منابع، سطح محتوا و موضوعات مرتبط',
    formSubtitle: 'ساختار مقاله برای اتصال آینده به مدل پژوهشی چندزبانه و نظام ارجاعات ZOHOR طراحی شده است.',
  },
  {
    id: 'book',
    label: 'کتاب و معرفی اثر',
    shortLabel: 'کتاب و معرفی اثر',
    description: 'ثبت شناسنامه کتاب، معرفی کوتاه، شابک، پیش‌نمایش نمایشی جلد و وضعیت حقوق استفاده',
    formSubtitle: 'بارگذاری واقعی تصویر جلد در مرحله دوم انجام نمی‌شود و صرفاً مشخصات نمایشی ثبت می‌گردد.',
  },
  {
    id: 'lecture',
    label: 'سخنرانی و محتوای صوتی/تصویری',
    shortLabel: 'سخنرانی / رسانه',
    description: 'ثبت مشخصات سخنرانی، نوع رسانه، مدت زمان، لینک منبع اصلی و وضعیت مجوز استفاده',
    formSubtitle: 'در این مرحله میزبانی یا بارگذاری فایل صوتی و تصویری انجام نمی‌شود.',
  },
];

export const CONTENT_TYPE_MAP: Record<ContentType, ContentTypeMeta> = CONTENT_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ContentType, ContentTypeMeta>,
);

export const CONTENT_STATUSES: ContentStatusMeta[] = [
  {
    id: 'draft',
    label: 'پیش‌نویس',
    colorVar: 'var(--zohor-status-draft)',
    surfaceClass: 'bg-[#F3F0EB]',
    borderClass: 'border-[#DDD6CC]',
  },
  {
    id: 'pending_review',
    label: 'در انتظار بررسی',
    colorVar: 'var(--zohor-status-review)',
    surfaceClass: 'bg-[#F8F3E8]',
    borderClass: 'border-[#E7D8B8]',
  },
  {
    id: 'needs_revision',
    label: 'نیازمند اصلاح',
    colorVar: 'var(--zohor-status-revision)',
    surfaceClass: 'bg-[#FAF0ED]',
    borderClass: 'border-[#E8CFC9]',
  },
  {
    id: 'pending_independent_review',
    label: 'در انتظار بازبینی مستقل',
    colorVar: 'var(--zohor-status-independent)',
    surfaceClass: 'bg-[#F4F0F7]',
    borderClass: 'border-[#DDD2E4]',
  },
  {
    id: 'approved',
    label: 'تأییدشده',
    colorVar: 'var(--zohor-status-approved)',
    surfaceClass: 'bg-[#EEF3F6]',
    borderClass: 'border-[#CEDAE2]',
  },
  {
    id: 'scheduled',
    label: 'زمان‌بندی‌شده',
    colorVar: 'var(--zohor-status-scheduled)',
    surfaceClass: 'bg-[#EFF2F7]',
    borderClass: 'border-[#CFD7E5]',
  },
  {
    id: 'published',
    label: 'منتشرشده',
    colorVar: 'var(--zohor-status-published)',
    surfaceClass: 'bg-[#EEF4F0]',
    borderClass: 'border-[#CCE0D3]',
  },
  {
    id: 'archived',
    label: 'بایگانی‌شده',
    colorVar: 'var(--zohor-status-archived)',
    surfaceClass: 'bg-[#F2F0EE]',
    borderClass: 'border-[#DBD7D2]',
  },
  {
    id: 'withdrawn',
    label: 'پس‌گرفته‌شده',
    colorVar: 'var(--zohor-status-withdrawn)',
    surfaceClass: 'bg-[#F9EFEF]',
    borderClass: 'border-[#E5CCCC]',
  },
];

export const CONTENT_STATUS_MAP: Record<ContentStatus, ContentStatusMeta> = CONTENT_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ContentStatus, ContentStatusMeta>,
);

export const CONTENT_DEPTH_LEVELS: { id: ContentDepthLevel; label: string }[] = [
  { id: 'general', label: 'عمومی' },
  { id: 'intermediate', label: 'میانی' },
  { id: 'research', label: 'پژوهشی' },
];

export const CONTENT_DEPTH_MAP: Record<ContentDepthLevel, string> = {
  general: 'عمومی',
  intermediate: 'میانی',
  research: 'پژوهشی',
};

const LEGACY_PHASE2_TOPIC_BRIDGE: Record<string, string> = {
  'مبانی اعتقادی و انتظار': 'topic-waiting',
  'معارف قرآنی مهدویت': 'topic-mahdaviyat',
  'تاریخ غیبت و نواب اربعه': 'topic-occultation',
  'علائم و شرایط ظهور': 'topic-signs',
  'عدالت و جامعه مهدوی': 'topic-global-governance',
  'کتاب‌شناسی و منابع مهدویت': 'topic-sunni-sources',
};

const CANONICAL_ACTIVE_TOPIC_TITLES = SAMPLE_SCIENTIFIC_TOPICS.filter(
  (t) => t.status === 'active',
).map((t) => t.persianTitle);

/**
 * Unified scientific topic labels derived from the canonical Phase 5 taxonomy,
 * preserving backward-compatible Phase 2 sample labels without duplication.
 */
export const SCIENTIFIC_TOPICS: string[] = Array.from(
  new Set([
    ...CANONICAL_ACTIVE_TOPIC_TITLES,
    ...Object.keys(LEGACY_PHASE2_TOPIC_BRIDGE),
  ]),
);

/** Resolves any Phase 2 content topic label (canonical or legacy bridge) to a stable Phase 5 topic ID. */
export function resolveCanonicalTopicId(topicLabel: string): string | null {
  const exact = SAMPLE_SCIENTIFIC_TOPICS.find(
    (t) => t.persianTitle === topicLabel,
  );
  if (exact) return exact.id;
  return LEGACY_PHASE2_TOPIC_BRIDGE[topicLabel] ?? null;
}

export const CONTENT_LANGUAGES: ContentLanguage[] = ['فارسی', 'عربی', 'انگلیسی'];

export const LECTURE_MEDIA_TYPES: LectureMediaType[] = [
  'صوتی',
  'تصویری',
  'صوتی و تصویری',
];

export const RIGHTS_STATUS_OPTIONS: string[] = [
  'در دست بررسی حقوقی (آزمایشی)',
  'دارای مجوز نشر معرفی و تصویر جلد',
  'استفاده استنادی و معرفی علمی',
  'نیازمند اخذ اجازه از ناشر',
];

export const LECTURE_LICENSE_OPTIONS: string[] = [
  'در دست بررسی مجوز (آزمایشی)',
  'انتشار با ارجاع به منبع اصلی مجاز است',
  'دارای مجوز کتبی از صاحب اثر',
  'محدود به لینک ارجاع بیرونی',
];

export const SORT_OPTIONS: { id: ContentSortOption; label: string }[] = [
  { id: 'updated_desc', label: 'جدیدترین ویرایش' },
  { id: 'updated_asc', label: 'قدیمی‌ترین ویرایش' },
  { id: 'created_desc', label: 'جدیدترین تاریخ ثبت' },
  { id: 'created_asc', label: 'قدیمی‌ترین تاریخ ثبت' },
];
