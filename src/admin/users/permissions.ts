import type { AdminRouteId } from '../types/admin';
import type { ActiveAdminRoleId } from './types';

/**
 * Routes restricted from Content Manager in ZOHOR v1 UI preview.
 * IMPORTANT: UI-level display guard only — never a substitute for server-side Authentication / RBAC.
 */
export const CONTENT_MANAGER_RESTRICTED_ROUTES: ReadonlySet<AdminRouteId> =
  new Set<AdminRouteId>(['users', 'settings']);

export interface PermissionMatrixRow {
  area: string;
  superAdmin: boolean;
  contentManager: boolean;
  note: string;
}

export const V1_PERMISSION_MATRIX: PermissionMatrixRow[] = [
  {
    area: 'داشبورد و نمای کلی',
    superAdmin: true,
    contentManager: true,
    note: 'دسترسی نمایشی به خلاصه فعالیت‌ها',
  },
  {
    area: 'مدیریت محتوا، موضوعات علمی و منابع',
    superAdmin: true,
    contentManager: true,
    note: 'عملیات تحریریه و کتاب‌شناختی مجاز',
  },
  {
    area: 'مدیریت رسانه، بنرها و تعاملات کاربران',
    superAdmin: true,
    contentManager: true,
    note: 'مدیریت دارایی‌های رسانه‌ای و بررسی دیدگاه‌ها',
  },
  {
    area: 'گردش کار پژوهش و اعتبارسنجی علمی',
    superAdmin: true,
    contentManager: true,
    note: 'تفکیک مسئولیت‌ها و ثبت ارزیابی‌ها',
  },
  {
    area: 'مدیریت کاربران و نقش‌ها',
    superAdmin: true,
    contentManager: false,
    note: 'در نسخه اول صرفاً برای مدیر کل قابل مشاهده است',
  },
  {
    area: 'تنظیمات امنیتی، اطلاعات اصلی و زیرساخت سامانه',
    superAdmin: true,
    contentManager: false,
    note: 'خارج از محدوده مدیر محتوا در رابط کاربری',
  },
];

export function canRoleAccessRoute(
  role: ActiveAdminRoleId,
  route: AdminRouteId,
): boolean {
  if (role === 'super_admin') return true;
  return !CONTENT_MANAGER_RESTRICTED_ROUTES.has(route);
}

export function getRestrictedRouteReason(route: AdminRouteId): string {
  if (route === 'users') {
    return 'بخش «مدیریت کاربران و نقش‌ها» در محدوده دسترسی نمایشی نقش «مدیر محتوا» نیست و صرفاً برای «مدیر کل» نمایش داده می‌شود.';
  }
  if (route === 'settings') {
    return 'بخش «تنظیمات امنیتی، اطلاعات اصلی و زیرساخت سامانه» در محدوده دسترسی نمایشی نقش «مدیر محتوا» قرار ندارد.';
  }
  return 'این مسیر خارج از محدوده دسترسی نمایشی نقش انتخاب‌شده است.';
}
