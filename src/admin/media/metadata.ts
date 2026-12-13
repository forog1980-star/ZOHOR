import { RIGHTS_LICENSE_MAP, RIGHTS_LICENSE_STATUSES } from '../sources/metadata';
import type { RightsLicenseStatus } from '../sources/types';
import { formatPersianNumber } from '../i18n/fa';
import type {
  LocalFileValidationResult,
  MediaHostingMode,
  MediaItem,
  MediaPublishStatus,
  MediaSortOption,
  MediaType,
} from './types';

export interface MediaTypeMeta {
  id: MediaType;
  label: string;
  shortLabel: string;
  allowedExtensions: string[];
  maxSizeBytes: number;
  maxSizeLabel: string;
  acceptAttr: string;
}

export const MEDIA_TYPES: MediaTypeMeta[] = [
  {
    id: 'image',
    label: 'تصویر',
    shortLabel: 'تصویر',
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeLabel: '۵ مگابایت',
    acceptAttr: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
  },
  {
    id: 'audio',
    label: 'فایل صوتی',
    shortLabel: 'صوتی',
    allowedExtensions: ['mp3', 'm4a', 'ogg', 'wav'],
    maxSizeBytes: 25 * 1024 * 1024,
    maxSizeLabel: '۲۵ مگابایت',
    acceptAttr: '.mp3,.m4a,.ogg,.wav,audio/mpeg,audio/mp4,audio/ogg,audio/wav',
  },
  {
    id: 'video',
    label: 'ویدئو',
    shortLabel: 'ویدئو',
    allowedExtensions: ['mp4', 'webm'],
    maxSizeBytes: 50 * 1024 * 1024,
    maxSizeLabel: '۵۰ مگابایت',
    acceptAttr: '.mp4,.webm,video/mp4,video/webm',
  },
  {
    id: 'pdf',
    label: 'سند PDF',
    shortLabel: 'سند PDF',
    allowedExtensions: ['pdf'],
    maxSizeBytes: 15 * 1024 * 1024,
    maxSizeLabel: '۱۵ مگابایت',
    acceptAttr: '.pdf,application/pdf',
  },
  {
    id: 'other_allowed',
    label: 'سایر فایل‌های مجاز',
    shortLabel: 'سایر مجاز',
    allowedExtensions: ['txt', 'epub', 'docx', 'csv'],
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeLabel: '۱۰ مگابایت',
    acceptAttr: '.txt,.epub,.docx,.csv,text/plain,text/csv,application/epub+zip',
  },
];

export const MEDIA_TYPE_MAP: Record<MediaType, MediaTypeMeta> = MEDIA_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MediaType, MediaTypeMeta>,
);

/**
 * Dangerous/executable extensions explicitly blocked in experimental file preview.
 */
export const BLOCKED_EXTENSIONS: ReadonlySet<string> = new Set([
  'exe',
  'msi',
  'bat',
  'cmd',
  'sh',
  'bash',
  'zsh',
  'ps1',
  'vbs',
  'js',
  'mjs',
  'cjs',
  'ts',
  'jsx',
  'tsx',
  'html',
  'htm',
  'xhtml',
  'svg',
  'php',
  'phtml',
  'py',
  'rb',
  'pl',
  'jar',
  'war',
  'dll',
  'so',
  'dylib',
  'scr',
  'com',
  'pif',
  'apk',
  'dmg',
  'iso',
  'zip',
  'rar',
  '7z',
  'tar',
  'gz',
]);

export interface HostingModeMeta {
  id: MediaHostingMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const MEDIA_HOSTING_MODES: HostingModeMeta[] = [
  {
    id: 'referenced',
    label: 'رسانه ارجاعی (اولویت ZOHOR)',
    shortLabel: 'ارجاعی به منبع اصلی',
    description:
      'فایل در منبع اصلی باقی می‌ماند و ZOHOR صرفاً شناسنامه، وضعیت حقوقی و پیوند ارجاعی آن را نگهداری می‌کند.',
  },
  {
    id: 'hosted',
    label: 'رسانه میزبانی‌شده (آینده با مجوز)',
    shortLabel: 'میزبانی‌شده در ZOHOR',
    description:
      'فایلی که در آینده صرفاً با مجوز معتبر و توجیه فنی در زیرساخت ZOHOR نگهداری می‌شود (در این مرحله آپلود سرور انجام نمی‌شود).',
  },
];

export const MEDIA_HOSTING_MAP: Record<MediaHostingMode, HostingModeMeta> = {
  referenced: MEDIA_HOSTING_MODES[0],
  hosted: MEDIA_HOSTING_MODES[1],
};

export interface MediaPublishStatusMeta {
  id: MediaPublishStatus;
  label: string;
  toneToken: string;
}

export const MEDIA_PUBLISH_STATUSES: MediaPublishStatusMeta[] = [
  { id: 'draft', label: 'پیش‌نویس', toneToken: 'var(--zohor-status-draft)' },
  {
    id: 'ready_for_publish',
    label: 'آماده انتشار',
    toneToken: 'var(--zohor-status-approved)',
  },
  { id: 'published', label: 'منتشرشده', toneToken: 'var(--zohor-status-published)' },
  { id: 'archived', label: 'آرشیوشده', toneToken: 'var(--zohor-status-archived)' },
];

export const MEDIA_PUBLISH_STATUS_MAP: Record<
  MediaPublishStatus,
  MediaPublishStatusMeta
> = MEDIA_PUBLISH_STATUSES.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<MediaPublishStatus, MediaPublishStatusMeta>);

export const MEDIA_RIGHTS_STATUSES = RIGHTS_LICENSE_STATUSES;
export const MEDIA_RIGHTS_MAP = RIGHTS_LICENSE_MAP;

export const MEDIA_SORT_OPTIONS: Array<{ id: MediaSortOption; label: string }> = [
  { id: 'updated_desc', label: 'جدیدترین ویرایش' },
  { id: 'updated_asc', label: 'قدیمی‌ترین ویرایش' },
  { id: 'created_desc', label: 'جدیدترین تاریخ ثبت' },
  { id: 'size_desc', label: 'بیشترین حجم فایل' },
  { id: 'title_asc', label: 'مرتب‌سازی الفبایی عنوان' },
];

export function sanitizeFileName(rawName: string): string {
  const base = rawName.split(/[\\/]/).pop() ?? '';
  return base.replace(/[\u0000-\u001f\u007f]/g, '').trim();
}

export function extractFileExtension(fileName: string): string {
  const clean = sanitizeFileName(fileName);
  const idx = clean.lastIndexOf('.');
  if (idx <= 0 || idx === clean.length - 1) return '';
  return clean.slice(idx + 1).toLowerCase();
}

export function detectMediaTypeByExtension(ext: string): MediaType | null {
  const normalized = ext.trim().toLowerCase();
  for (const meta of MEDIA_TYPES) {
    if (meta.allowedExtensions.includes(normalized)) {
      return meta.id;
    }
  }
  return null;
}

export function validateLocalExperimentalFile(
  file: Pick<File, 'name' | 'size' | 'type'>,
  expectedType?: MediaType,
): LocalFileValidationResult {
  const cleanName = sanitizeFileName(file.name);
  if (!cleanName) {
    return { valid: false, error: 'نام فایل انتخاب‌شده معتبر نیست.' };
  }

  const ext = extractFileExtension(cleanName);
  if (!ext) {
    return {
      valid: false,
      error: 'فایل انتخاب‌شده فاقد پسوند معتبر است و پذیرفته نمی‌شود.',
    };
  }

  if (BLOCKED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: `پسوند «.${ext}» در فهرست فایل‌های اجرایی یا پرخطر قرار دارد و مجاز نیست.`,
    };
  }

  const detected = detectMediaTypeByExtension(ext);
  if (!detected) {
    return {
      valid: false,
      error: `فرمت «.${ext}» در فهرست فرمت‌های مجاز کتابخانه رسانه ZOHOR نیست.`,
    };
  }

  if (expectedType && detected !== expectedType) {
    const expectedMeta = MEDIA_TYPE_MAP[expectedType];
    return {
      valid: false,
      error: `فایل انتخاب‌شده با نوع «${expectedMeta.label}» مطابقت ندارد. پسوندهای مجاز: ${expectedMeta.allowedExtensions.join('، ')}`,
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'حجم فایل انتخاب‌شده صفر است و قابل پیش‌نمایش نیست.' };
  }

  const typeMeta = MEDIA_TYPE_MAP[detected];
  if (file.size > typeMeta.maxSizeBytes) {
    return {
      valid: false,
      error: `حجم فایل (${formatFileSizePersian(file.size)}) از سقف مجاز نوع «${typeMeta.label}» (${typeMeta.maxSizeLabel}) بیشتر است.`,
    };
  }

  return {
    valid: true,
    sanitizedFileName: cleanName,
    extension: ext,
    detectedType: detected,
    fileSizeBytes: file.size,
    mimeType: file.type || guessMimeType(ext),
  };
}

export function guessMimeType(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'mp3':
      return 'audio/mpeg';
    case 'm4a':
      return 'audio/mp4';
    case 'ogg':
      return 'audio/ogg';
    case 'wav':
      return 'audio/wav';
    case 'mp4':
      return 'video/mp4';
    case 'webm':
      return 'video/webm';
    case 'pdf':
      return 'application/pdf';
    case 'txt':
      return 'text/plain';
    case 'csv':
      return 'text/csv';
    case 'epub':
      return 'application/epub+zip';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    default:
      return 'application/octet-stream';
  }
}

export function formatFileSizePersian(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'نامشخص';
  if (bytes < 1024) return `${formatPersianNumber(bytes)} بایت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${formatPersianNumber(Math.round(kb))} کیلوبایت`;
  const mb = kb / 1024;
  return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(mb)} مگابایت`;
}

export function isValidMediaIdFormat(id: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id.trim());
}

export function isDuplicateMediaId(
  items: MediaItem[],
  candidateId: string,
  excludeId?: string,
): boolean {
  const normalized = candidateId.trim().toLowerCase();
  if (!normalized) return false;
  return items.some(
    (item) => item.id.trim().toLowerCase() === normalized && item.id !== excludeId,
  );
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hasMediaRightsRestriction(status: RightsLicenseStatus): boolean {
  return RIGHTS_LICENSE_MAP[status].isRestricted;
}

export function formatMediaTimestamp(date: Date): string {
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
