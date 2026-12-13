import type {
  ActivityRecord,
  ContentStatusItem,
  DashboardStatItem,
  QuickActionItem,
} from '../types/admin';

/**
 * Sample / Placeholder data for Phase 1 UI evaluation only.
 * Not connected to any database, API, or live record store.
 */
export const SAMPLE_DASHBOARD_STATS: DashboardStatItem[] = [
  {
    id: 'published-articles',
    label: 'مطالب منتشرشده',
    value: 128,
    contextNote: 'مدخل‌ها و مقالات دانش‌نامه',
    icon: 'published',
    targetRoute: 'content',
  },
  {
    id: 'pending-review',
    label: 'مطالب در انتظار بررسی',
    value: 14,
    contextNote: 'صف ارزیابی و ویراستاری',
    icon: 'review',
    targetRoute: 'content',
  },
  {
    id: 'pending-comments',
    label: 'نظرات در انتظار تأیید',
    value: 23,
    contextNote: 'دیدگاه‌ها و پرسش‌های تازه',
    icon: 'comments',
    targetRoute: 'comments',
  },
  {
    id: 'active-banners',
    label: 'بنرهای فعال',
    value: 4,
    contextNote: 'جایگاه‌های صفحه اصلی',
    icon: 'banners',
    targetRoute: 'banners',
  },
];

export const SAMPLE_RECENT_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-1',
    kind: 'content_created',
    title: 'ثبت پیش‌نویس مطلب جدید',
    subject: 'بازخوانی مفهوم انتظار سازنده در متون روایی قرن چهارم',
    actor: 'تحریریه دانش‌نامه',
    timeLabel: '۲۵ دقیقه پیش',
  },
  {
    id: 'act-2',
    kind: 'content_edited',
    title: 'ویرایش و تکمیل ارجاعات محتوا',
    subject: 'مدخل «غیبت صغری و نقش نواب اربعه» (نسخه دوم)',
    actor: 'مدیر کل',
    timeLabel: '۲ ساعت پیش',
  },
  {
    id: 'act-3',
    kind: 'comment_approved',
    title: 'تأیید دیدگاه پژوهشی مخاطب',
    subject: 'پرسش درباره تفاوت منابع متقدم در نشانه صیحه آسمانی',
    actor: 'مدیر کل',
    timeLabel: '۴ ساعت پیش',
  },
  {
    id: 'act-4',
    kind: 'review_submitted',
    title: 'ارسال مدخل برای بررسی علمی',
    subject: 'مؤلفه‌های عدالت اجتماعی در عصر ظهور از منظر تفاسیر معاصر',
    actor: 'بخش ویراستاری',
    timeLabel: 'دیروز · ۱۶:۴۰',
  },
  {
    id: 'act-5',
    kind: 'banner_updated',
    title: 'تنظیم زمان‌بندی بنر صفحه اصلی',
    subject: 'ویژه‌نامه مطالعات کتاب‌شناسی مهدویت',
    actor: 'مدیر کل',
    timeLabel: '۲ روز پیش',
  },
];

export const SAMPLE_CONTENT_STATUSES: ContentStatusItem[] = [
  {
    status: 'draft',
    label: 'پیش‌نویس',
    count: 19,
    toneToken: 'var(--zohor-status-draft)',
    description: 'در دست نگارش اولیه',
  },
  {
    status: 'pending_review',
    label: 'در انتظار بررسی',
    count: 14,
    toneToken: 'var(--zohor-status-review)',
    description: 'ارسال‌شده به صف بازبینی',
  },
  {
    status: 'needs_revision',
    label: 'نیازمند اصلاح',
    count: 6,
    toneToken: 'var(--zohor-status-revision)',
    description: 'بازگشت‌داده‌شده برای تکمیل',
  },
  {
    status: 'approved',
    label: 'تأییدشده',
    count: 11,
    toneToken: 'var(--zohor-status-approved)',
    description: 'آماده زمان‌بندی انتشار',
  },
  {
    status: 'published',
    label: 'منتشرشده',
    count: 128,
    toneToken: 'var(--zohor-status-published)',
    description: 'در دسترس در دانش‌نامه',
  },
];

export const SAMPLE_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'qa-add-content',
    title: 'افزودن محتوای جدید',
    description: 'شروع نگارش مدخل یا مقاله پژوهشی تازه در بخش محتوا',
    icon: 'add_content',
    targetRoute: 'content',
    actionContextNote: 'میانبر «افزودن محتوای جدید» در مرحله دوم به ویرایشگر مدخل متصل خواهد شد.',
  },
  {
    id: 'qa-manage-banners',
    title: 'مدیریت بنرهای صفحه اصلی',
    description: 'مرور جایگاه‌ها و ترتیب نمایش بنرهای ویژه دانش‌نامه',
    icon: 'manage_banners',
    targetRoute: 'banners',
    actionContextNote: 'میانبر «مدیریت بنرهای صفحه اصلی» در مراحل بعدی به تنظیمات واقعی بنرها متصل خواهد شد.',
  },
  {
    id: 'qa-review-comments',
    title: 'بررسی نظرات',
    description: 'مشاهده صف دیدگاه‌ها و پرسش‌های علمی در انتظار تأیید',
    icon: 'review_comments',
    targetRoute: 'comments',
    actionContextNote: 'میانبر «بررسی نظرات» پس از اتصال پایگاه داده به صف واقعی نظرات هدایت می‌شود.',
  },
  {
    id: 'qa-view-published',
    title: 'مشاهده مطالب منتشرشده',
    description: 'دسترسی به آرشیو مدخل‌ها و مقالات منتشرشده سامانه',
    icon: 'view_published',
    targetRoute: 'content',
    actionContextNote: 'میانبر «مشاهده مطالب منتشرشده» در مرحله بعدی با فیلتر «منتشرشده» باز خواهد شد.',
  },
];
