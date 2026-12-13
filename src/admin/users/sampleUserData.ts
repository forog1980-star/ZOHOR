import type { AdminUserRecord } from './types';

/**
 * Experimental in-memory sample user records for ZOHOR Phase 8.
 * Strictly fictional display profiles — zero real credentials, emails, or personal info.
 */
export const SAMPLE_ADMIN_USERS: AdminUserRecord[] = [
  {
    id: 'usr-super-01',
    displayName: 'مدیر کل سامانه (نمونه ۱)',
    fullName: 'حساب مدیریتی کل — نمونه الف',
    usernameOrEmail: 'superadmin.demo@zohor-sample.local',
    role: 'super_admin',
    scholarlyTag: 'مسئول تصمیم نهایی و نظارت کلان (نمونه)',
    status: 'active',
    createdAt: '2026-10-01T08:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۷/۰۹ · ۱۱:۳۰',
    lastActivityLabel: 'امروز · ۱۰:۲۰ (نمایشی)',
    adminNotes:
      'حساب اصلی نمونه جهت ارزیابی دسترسی کامل پنل، مدیریت نقش‌ها و تصمیم‌گیری نهایی گردش کار.',
    isSampleData: true,
  },
  {
    id: 'usr-content-02',
    displayName: 'مدیر محتوای پژوهشی (نمونه ۲)',
    fullName: 'حساب مدیریت محتوا — نمونه ب',
    usernameOrEmail: 'content.lead@zohor-sample.local',
    role: 'content_manager',
    scholarlyTag: 'پژوهشگر و مسئول هماهنگی تحریریه (نمونه)',
    status: 'active',
    createdAt: '2026-10-12T09:30:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۷/۲۰ · ۱۳:۰۰',
    lastActivityLabel: 'امروز · ۰۹:۰۵ (نمایشی)',
    adminNotes:
      'مسئول آزمایشی ساماندهی مدخل‌ها، موضوعات علمی، کتابخانه منابع و رسانه؛ بدون دسترسی به کاربران و تنظیمات.',
    isSampleData: true,
  },
  {
    id: 'usr-content-03',
    displayName: 'هماهنگ‌کننده ارزیابی علمی (نمونه ۳)',
    fullName: 'حساب تحریریه و ارزیابی — نمونه ج',
    usernameOrEmail: 'editorial.review@zohor-sample.local',
    role: 'content_manager',
    scholarlyTag: 'ارزیاب اولیه متون و روایات (نمونه)',
    status: 'active',
    createdAt: '2026-10-25T10:15:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۰۳ · ۱۳:۴۵',
    lastActivityLabel: 'دیروز · ۱۷:۴۰ (نمایشی)',
    adminNotes:
      'حساب آزمایشی با نقش مدیر محتوا برای بررسی اولیه متون و پیگیری اصلاحات؛ در فاز آینده به نقش پژوهشگر/بازبین تفکیک خواهد شد.',
    isSampleData: true,
  },
  {
    id: 'usr-content-04',
    displayName: 'همکار بازبینی مستقل (نمونه ۴)',
    fullName: 'حساب بازبینی علمی — نمونه د',
    usernameOrEmail: 'independent.peer@zohor-sample.local',
    role: 'content_manager',
    scholarlyTag: 'بازبین مستقل علمی (نمونه)',
    status: 'active',
    createdAt: '2026-11-02T07:50:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۱۱ · ۱۱:۲۰',
    lastActivityLabel: '۲ روز پیش · ۱۴:۱۰ (نمایشی)',
    adminNotes:
      'حساب مجزا برای نمایش تفکیک مسئولیت بازبین مستقل از ثبت‌کننده و ارزیاب اولیه در گردش کار مرحله ۹.',
    isSampleData: true,
  },
  {
    id: 'usr-content-05',
    displayName: 'همکار موقت فهرست‌نگاری (نمونه ۵)',
    fullName: 'حساب تحریریه موقت — نمونه ه',
    usernameOrEmail: 'catalog.temp@zohor-sample.local',
    role: 'content_manager',
    scholarlyTag: 'ثبت‌کننده اولیه منابع (نمونه)',
    status: 'inactive',
    createdAt: '2026-11-10T11:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۱۹ · ۱۴:۳۰',
    lastActivityLabel: '۱۲ روز پیش (نمایشی)',
    adminNotes: 'حساب آزمایشی در وضعیت غیرفعال موقت جهت بررسی فیلتر وضعیت حساب.',
    isSampleData: true,
  },
  {
    id: 'usr-content-06',
    displayName: 'حساب آزمایشی بایگانی‌شده (نمونه ۶)',
    fullName: 'حساب همکار سابق — نمونه و',
    usernameOrEmail: 'former.editor@zohor-sample.local',
    role: 'content_manager',
    scholarlyTag: 'سابقه تحریریه (آرشیو)',
    status: 'archived',
    createdAt: '2026-09-15T06:30:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۶/۲۴ · ۱۰:۰۰',
    lastActivityLabel: '۴۵ روز پیش (نمایشی)',
    adminNotes:
      'حساب آرشیوشده بدون حذف دائمی برای حفظ تمامیت تاریخچه فعالیت‌ها و سوابق ویرایش.',
    isSampleData: true,
  },
];
