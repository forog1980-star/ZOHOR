import type { LearningLevel, LearningPublishStatus } from './types';

export interface LearningLevelMeta {
  id: LearningLevel;
  label: string;
  description: string;
  toneToken: string;
}

export const LEARNING_LEVELS: LearningLevelMeta[] = [
  {
    id: 'beginner',
    label: 'مقدماتی',
    description: 'ورود منظم به مبانی و مفاهیم پایه برای مخاطب عمومی و پژوهشگر تازه‌کار',
    toneToken: 'var(--zohor-status-published)',
  },
  {
    id: 'intermediate',
    label: 'میانی',
    description: 'مطالعه ساختاری منابع، ادوار تاریخی و مباحث تحلیلی میانی',
    toneToken: 'var(--zohor-status-review)',
  },
  {
    id: 'research',
    label: 'پژوهشی',
    description: 'بررسی روشمند، نقد سندی و تطبیق منابع متقدم در سطح تخصصی',
    toneToken: 'var(--zohor-status-independent)',
  },
];

export const LEARNING_LEVEL_MAP: Record<LearningLevel, LearningLevelMeta> =
  LEARNING_LEVELS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<LearningLevel, LearningLevelMeta>);

export interface LearningStatusMeta {
  id: LearningPublishStatus;
  label: string;
  toneToken: string;
}

export const LEARNING_STATUSES: LearningStatusMeta[] = [
  { id: 'published_demo', label: 'منتشرشده (نمایشی)', toneToken: 'var(--zohor-status-published)' },
  { id: 'draft', label: 'پیش‌نویس', toneToken: 'var(--zohor-status-draft)' },
  { id: 'inactive', label: 'غیرفعال', toneToken: 'var(--zohor-status-review)' },
  { id: 'archived', label: 'آرشیوشده', toneToken: 'var(--zohor-status-archived)' },
];

export const LEARNING_STATUS_MAP: Record<LearningPublishStatus, LearningStatusMeta> =
  LEARNING_STATUSES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<LearningPublishStatus, LearningStatusMeta>);

export const AVAILABLE_LEARNING_COVERS: Array<{ path: string; label: string }> = [
  { path: '', label: 'بدون تصویر (نمای تایپوگرافی آرام)' },
  {
    path: '/assets/aistudio/3889_272_1c100f9a.jpg',
    label: 'تصویر موجود: نمای مسجد جمکران (دارایی موقت)',
  },
  {
    path: '/assets/aistudio/081c7d12-5ec9-4b13-b013-f3b5d07cfc7f-bayad_barkhast-1405_4_19-NegareStock_ir__2__03f6bed5.jpg',
    label: 'تصویر موجود: اثر گرافیکی انتظار (دارایی موجود)',
  },
];

export function formatLearningTimestamp(date: Date): string {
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
