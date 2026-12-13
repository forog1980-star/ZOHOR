import type {
  BannerAdminState,
  BannerDisplayStatus,
  BannerItem,
  BannerLinkType,
  BannerSortOption,
} from './types';

export interface BannerStatusMeta {
  id: BannerDisplayStatus;
  label: string;
  colorVar: string;
  surfaceClass: string;
  borderClass: string;
}

export const BANNER_DISPLAY_STATUSES: BannerStatusMeta[] = [
  {
    id: 'draft',
    label: 'پیش‌نویس',
    colorVar: 'var(--zohor-status-draft)',
    surfaceClass: 'bg-[#F3F0EB]',
    borderClass: 'border-[#DDD6CC]',
  },
  {
    id: 'scheduled',
    label: 'زمان‌بندی‌شده',
    colorVar: 'var(--zohor-status-scheduled)',
    surfaceClass: 'bg-[#EFF2F7]',
    borderClass: 'border-[#CFD7E5]',
  },
  {
    id: 'active',
    label: 'فعال',
    colorVar: 'var(--zohor-status-published)',
    surfaceClass: 'bg-[#EEF4F0]',
    borderClass: 'border-[#CCE0D3]',
  },
  {
    id: 'inactive',
    label: 'غیرفعال',
    colorVar: 'var(--zohor-status-archived)',
    surfaceClass: 'bg-[#F2F0EE]',
    borderClass: 'border-[#DBD7D2]',
  },
  {
    id: 'expired',
    label: 'پایان‌یافته',
    colorVar: 'var(--zohor-status-revision)',
    surfaceClass: 'bg-[#FAF0ED]',
    borderClass: 'border-[#E8CFC9]',
  },
];

export const BANNER_DISPLAY_STATUS_MAP: Record<
  BannerDisplayStatus,
  BannerStatusMeta
> = BANNER_DISPLAY_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BannerDisplayStatus, BannerStatusMeta>,
);

export const BANNER_ADMIN_STATES: {
  id: BannerAdminState;
  label: string;
  hint: string;
}[] = [
  {
    id: 'draft',
    label: 'پیش‌نویس',
    hint: 'در حال آماده‌سازی؛ بدون نمایش عمومی',
  },
  {
    id: 'enabled',
    label: 'فعال (تابع بازه زمانی)',
    hint: 'براساس تاریخ شروع و پایان در وضعیت زمان‌بندی‌شده، فعال یا پایان‌یافته قرار می‌گیرد',
  },
  {
    id: 'disabled',
    label: 'غیرفعال',
    hint: 'به‌صورت دستی غیرفعال شده است',
  },
];

export const BANNER_ADMIN_STATE_LABELS: Record<BannerAdminState, string> = {
  draft: 'پیش‌نویس',
  enabled: 'فعال (تنظیم مدیر)',
  disabled: 'غیرفعال (تنظیم مدیر)',
};

export const BANNER_LINK_TYPES: { id: BannerLinkType; label: string }[] = [
  { id: 'internal', label: 'لینک داخلی' },
  { id: 'external', label: 'لینک خارجی' },
];

export const BANNER_LINK_TYPE_LABELS: Record<BannerLinkType, string> = {
  internal: 'داخلی',
  external: 'خارجی',
};

export const BANNER_SORT_OPTIONS: { id: BannerSortOption; label: string }[] = [
  { id: 'order_asc', label: 'ترتیب نمایش (صعودی)' },
  { id: 'order_desc', label: 'ترتیب نمایش (نزولی)' },
  { id: 'start_desc', label: 'جدیدترین تاریخ شروع' },
  { id: 'start_asc', label: 'قدیمی‌ترین تاریخ شروع' },
  { id: 'updated_desc', label: 'آخرین ویرایش' },
];

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_BANNER_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export function computeBannerDisplayStatus(
  banner: Pick<BannerItem, 'adminState' | 'startAt' | 'endAt'>,
  referenceNow: Date = new Date(),
): BannerDisplayStatus {
  if (banner.adminState === 'draft') {
    return 'draft';
  }
  if (banner.adminState === 'disabled') {
    return 'inactive';
  }

  const nowMs = referenceNow.getTime();
  if (banner.startAt) {
    const startMs = new Date(banner.startAt).getTime();
    if (!Number.isNaN(startMs) && nowMs < startMs) {
      return 'scheduled';
    }
  }

  if (banner.endAt) {
    const endMs = new Date(banner.endAt).getTime();
    if (!Number.isNaN(endMs) && nowMs > endMs) {
      return 'expired';
    }
  }

  return 'active';
}

export function validateBannerImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return 'فرمت فایل مجاز نیست. لطفاً تصویر با فرمت JPG، PNG یا WebP انتخاب کنید.';
  }
  if (file.size > MAX_BANNER_IMAGE_BYTES) {
    return 'حجم تصویر بیش از حد مجاز (۲ مگابایت) است. لطفاً فایل سبک‌تری انتخاب کنید.';
  }
  return null;
}

export function validateBannerTargetUrl(
  linkType: BannerLinkType,
  rawUrl: string,
): string | null {
  const value = rawUrl.trim();
  if (!value) {
    return null;
  }

  if (linkType === 'external') {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'در لینک خارجی، آدرس مقصد باید با http:// یا https:// آغاز شود.';
      }
      return null;
    } catch {
      return 'در لینک خارجی، آدرس مقصد باید با http:// یا https:// آغاز شود.';
    }
  }

  // Internal path validation: must start with '/', no protocol, no whitespace, no traversal
  if (!value.startsWith('/')) {
    return 'مسیر داخلی باید با «/» آغاز شود (مثال: /articles/mahdaviat).';
  }
  if (/^\/\//.test(value) || /\s/.test(value) || value.includes('..') || /:/i.test(value)) {
    return 'مسیر داخلی نامعتبر است؛ از فاصله، پروتکل بیرونی یا کاراکترهای غیرمجاز استفاده نکنید.';
  }
  return null;
}

export function formatBannerDateTime(dateTimeStr: string): string {
  if (!dateTimeStr) return 'تعیین نشده';
  const parsed = new Date(dateTimeStr);
  if (Number.isNaN(parsed.getTime())) return 'تعیین نشده';

  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(parsed)
    .replace(/\s*[,،]\s*/, ' · ');
}

export function formatFileSizeFa(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) {
    return `${new Intl.NumberFormat('fa-IR').format(bytes)} بایت`;
  }
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) {
    return `${new Intl.NumberFormat('fa-IR').format(kb)} کیلوبایت`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(1);
  return `${new Intl.NumberFormat('fa-IR').format(Number(mb))} مگابایت`;
}
