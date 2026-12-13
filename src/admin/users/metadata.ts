import type {
  ActiveAdminRoleId,
  AdminRoleId,
  AdminUserRecord,
  RoleDefinition,
  UserAccountStatus,
} from './types';

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    id: 'super_admin',
    label: 'مدیر کل',
    englishKey: 'super_admin',
    isActiveInV1: true,
    availabilityLabel: 'فعال در نسخه اول',
    description:
      'دارای دسترسی کامل نمایشی به تمام بخش‌های پنل از جمله مدیریت کاربران، نقش‌ها، محتوا، منابع، رسانه، گردش کار و تنظیمات.',
    allowedAreas: [
      'داشبورد و شاخص‌های کلان',
      'مدیریت محتوا، موضوعات، منابع و رسانه',
      'گردش کار پژوهش و تصمیم نهایی',
      'مدیریت بنرها و تعاملات کاربران',
      'مدیریت کاربران، نقش‌ها و تنظیمات سامانه',
    ],
    restrictedAreas: [],
    toneToken: 'var(--zohor-primary)',
  },
  {
    id: 'content_manager',
    label: 'مدیر محتوا',
    englishKey: 'content_manager',
    isActiveInV1: true,
    availabilityLabel: 'فعال در نسخه اول',
    description:
      'دارای دسترسی نمایشی به عملیات محتوایی و تحریریه بدون دسترسی به کاربران، نقش‌ها، تنظیمات امنیتی و تنظیمات زیرساختی.',
    allowedAreas: [
      'داشبورد مدیریت',
      'مدیریت محتوا، موضوعات علمی و منابع علمی',
      'مدیریت رسانه و بنرهای صفحه اصلی',
      'بررسی نظرات و پرسش‌ها و گردش کار پژوهش',
    ],
    restrictedAreas: [
      'مدیریت کاربران',
      'مدیریت نقش‌ها و سطوح دسترسی',
      'تنظیمات امنیتی',
      'اطلاعات اصلی سامانه',
      'تنظیمات زیرساختی',
    ],
    toneToken: 'var(--zohor-status-approved)',
  },
  {
    id: 'researcher',
    label: 'پژوهشگر',
    englishKey: 'researcher',
    isActiveInV1: false,
    availabilityLabel: 'غیرفعال · در انتظار راه‌اندازی',
    description:
      'پیش‌بینی‌شده در معماری برای ثبت پیش‌نویس‌های پژوهشی، مستندسازی منابع و پاسخ به درخواست‌های اصلاح در فازهای آینده.',
    allowedAreas: ['ثبت پیش‌نویس پژوهشی (آینده)', 'پیگیری بازخورد ارزیابی (آینده)'],
    restrictedAreas: ['انتشار مستقیم', 'مدیریت کاربران و تنظیمات'],
    toneToken: 'var(--zohor-status-draft)',
  },
  {
    id: 'independent_reviewer',
    label: 'بازبین علمی',
    englishKey: 'independent_reviewer',
    isActiveInV1: false,
    availabilityLabel: 'غیرفعال · در انتظار راه‌اندازی',
    description:
      'پیش‌بینی‌شده برای داوری مستقل علمی، ثبت ارزیابی سند/متن/منبع و ثبت اختلاف نظر علمی بدون امکان انتشار خودکار.',
    allowedAreas: ['بازبینی مستقل علمی (آینده)', 'ثبت نظر و اختلاف علمی (آینده)'],
    restrictedAreas: ['انتشار نهایی', 'مدیریت کاربران و تنظیمات'],
    toneToken: 'var(--zohor-status-independent)',
  },
  {
    id: 'comment_moderator',
    label: 'ناظر نظرات',
    englishKey: 'comment_moderator',
    isActiveInV1: false,
    availabilityLabel: 'غیرفعال · در انتظار راه‌اندازی',
    description:
      'پیش‌بینی‌شده برای پالایش دیدگاه‌های کاربران و تفکیک پرسش‌های نیازمند پاسخ رسمی در فازهای آینده.',
    allowedAreas: ['بررسی صف نظرات کاربران (آینده)'],
    restrictedAreas: ['انتشار مدخل‌های علمی', 'مدیریت کاربران و تنظیمات'],
    toneToken: 'var(--zohor-status-review)',
  },
  {
    id: 'media_manager',
    label: 'مدیر رسانه',
    englishKey: 'media_manager',
    isActiveInV1: false,
    availabilityLabel: 'غیرفعال · در انتظار راه‌اندازی',
    description:
      'پیش‌بینی‌شده برای سامان‌دهی کتابخانه رسانه، بررسی وضعیت حقوق نشر فایل‌ها و مدیریت ارجاعات چندرسانه‌ای.',
    allowedAreas: ['مدیریت کتابخانه رسانه و حقوق نشر فایل‌ها (آینده)'],
    restrictedAreas: ['تأیید علمی محتوا', 'مدیریت کاربران و تنظیمات'],
    toneToken: 'var(--zohor-status-scheduled)',
  },
];

export const ROLE_DEFINITION_MAP: Record<AdminRoleId, RoleDefinition> =
  ROLE_DEFINITIONS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<AdminRoleId, RoleDefinition>);

export const ACTIVE_ROLES: RoleDefinition[] = ROLE_DEFINITIONS.filter(
  (r) => r.isActiveInV1,
);

export const FUTURE_ROLES: RoleDefinition[] = ROLE_DEFINITIONS.filter(
  (r) => !r.isActiveInV1,
);

export interface UserStatusMeta {
  id: UserAccountStatus;
  label: string;
  toneToken: string;
}

export const USER_STATUSES: UserStatusMeta[] = [
  { id: 'active', label: 'فعال', toneToken: 'var(--zohor-status-published)' },
  { id: 'inactive', label: 'غیرفعال', toneToken: 'var(--zohor-status-revision)' },
  { id: 'archived', label: 'آرشیوشده', toneToken: 'var(--zohor-status-archived)' },
];

export const USER_STATUS_MAP: Record<UserAccountStatus, UserStatusMeta> = {
  active: USER_STATUSES[0],
  inactive: USER_STATUSES[1],
  archived: USER_STATUSES[2],
};

export function isActiveV1Role(role: string): role is ActiveAdminRoleId {
  return role === 'super_admin' || role === 'content_manager';
}

export function isValidUserIdFormat(id: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id.trim());
}

export function isDuplicateUserId(
  users: AdminUserRecord[],
  candidateId: string,
  excludeId?: string,
): boolean {
  const normalized = candidateId.trim().toLowerCase();
  if (!normalized) return false;
  return users.some(
    (u) => u.id.trim().toLowerCase() === normalized && u.id !== excludeId,
  );
}

export function formatUserTimestamp(date: Date): string {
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
