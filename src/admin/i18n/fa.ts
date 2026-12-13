import type { AdminNavItem, AdminRouteId, SupportedLocale, TextDirection } from '../types/admin';

export interface AdminLocaleDictionary {
  locale: SupportedLocale;
  dir: TextDirection;
  brand: {
    wordmark: string;
    subtitle: string;
    encyclopediaTitle: string;
  };
  sidebar: {
    collapseLabel: string;
    expandLabel: string;
    closeDrawerLabel: string;
    openDrawerLabel: string;
    navigationAriaLabel: string;
    phaseFootnote: string;
  };
  topbar: {
    rootBreadcrumb: string;
    sampleUserName: string;
    sampleUserRole: string;
    viewPublicSite: string;
    notificationsLabel: string;
    notificationsDisabledHint: string;
  };
  navItems: AdminNavItem[];
  dashboard: {
    title: string;
    subtitle: string;
    sampleDataNotice: string;
    statsRegionLabel: string;
    sampleFigurePrefix: string;
    recentActivitiesTitle: string;
    recentActivitiesSubtitle: string;
    contentStatusTitle: string;
    contentStatusSubtitle: string;
    totalRecordsLabel: string;
    recordsUnit: string;
    quickActionsTitle: string;
    quickActionsSubtitle: string;
    quickActionStatusHint: string;
  };
  placeholderPages: {
    developmentLabel: string;
    backToDashboard: string;
    phaseNotice: string;
    sections: Record<
      Exclude<AdminRouteId, 'dashboard'>,
      {
        title: string;
        subtitle: string;
        summary: string;
        plannedScope: string[];
      }
    >;
  };
  publicSiteModal: {
    title: string;
    description: string;
    phaseDetail: string;
    closeLabel: string;
  };
}

export const faLocale: AdminLocaleDictionary = {
  locale: 'fa',
  dir: 'rtl',
  brand: {
    wordmark: 'ZOHOR',
    subtitle: 'پنل مدیریت',
    encyclopediaTitle: 'دانش‌نامه پژوهشی مهدویت و ظهور',
  },
  sidebar: {
    collapseLabel: 'جمع‌کردن نوار کناری',
    expandLabel: 'بازکردن نوار کناری',
    closeDrawerLabel: 'بستن منو',
    openDrawerLabel: 'بازکردن منوی مدیریت',
    navigationAriaLabel: 'منوی اصلی پنل مدیریت',
    phaseFootnote: 'مرحله اول · چارچوب رابط کاربری',
  },
  topbar: {
    rootBreadcrumb: 'پنل مدیریت',
    sampleUserName: 'مدیر کل',
    sampleUserRole: 'حساب نمایشی',
    viewPublicSite: 'مشاهده سایت عمومی',
    notificationsLabel: 'اعلان‌ها',
    notificationsDisabledHint: 'اعلان‌ها در این مرحله به‌صورت نمایشی و غیرفعال است',
  },
  navItems: [
    {
      id: 'dashboard',
      label: 'داشبورد',
      description: 'نمای کلی وضعیت محتوا و فعالیت‌های سامانه',
      icon: 'dashboard',
    },
    {
      id: 'content',
      label: 'مدیریت محتوا',
      description: 'ثبت، ویرایش و ساماندهی مدخل‌ها و مقالات پژوهشی',
      icon: 'content',
    },
    {
      id: 'banners',
      label: 'مدیریت بنرها',
      description: 'تنظیم و چیدمان بنرهای صفحه اصلی دانش‌نامه',
      icon: 'banners',
    },
    {
      id: 'comments',
      label: 'نظرات و پرسش‌ها',
      description: 'بررسی دیدگاه‌ها و پرسش‌های علمی مخاطبان',
      icon: 'comments',
    },
    {
      id: 'settings',
      label: 'تنظیمات',
      description: 'پیکربندی عمومی و زبان‌های سامانه',
      icon: 'settings',
    },
  ],
  dashboard: {
    title: 'داشبورد مدیریت ZOHOR',
    subtitle: 'نمای کلی وضعیت محتوا و فعالیت‌های سامانه',
    sampleDataNotice: 'اعداد و رکوردهای نمایش‌داده‌شده در این صفحه صرفاً داده آزمایشی برای ارزیابی رابط کاربری هستند.',
    statsRegionLabel: 'شاخص‌های نمونه داشبورد',
    sampleFigurePrefix: 'داده آزمایشی',
    recentActivitiesTitle: 'آخرین فعالیت‌ها',
    recentActivitiesSubtitle: 'فهرست نمونه از رویدادهای تحریریه و مدیریت محتوا',
    contentStatusTitle: 'وضعیت محتوا',
    contentStatusSubtitle: 'تفکیک نمونه مدخل‌ها در چرخه تحریریه',
    totalRecordsLabel: 'مجموع رکوردهای نمونه',
    recordsUnit: 'مورد',
    quickActionsTitle: 'دسترسی سریع',
    quickActionsSubtitle: 'میانبرهای ظاهری بخش‌های اصلی پنل در مرحله اول',
    quickActionStatusHint: 'نمایشی · در حال توسعه',
  },
  placeholderPages: {
    developmentLabel: 'در حال توسعه — خارج از محدوده مرحله اول',
    backToDashboard: 'بازگشت به داشبورد',
    phaseNotice:
      'در مرحله اول صرفاً چارچوب ظاهری پنل و داشبورد پیاده‌سازی شده است. اتصال به پایگاه داده و عملیات واقعی این بخش در مراحل بعدی انجام خواهد شد.',
    sections: {
      content: {
        title: 'مدیریت محتوا',
        subtitle: 'فهرست و چرخه ویرایش مدخل‌ها و مقالات دانش‌نامه',
        summary:
          'این صفحه برای نمایش، ایجاد، ویرایش و مدیریت وضعیت علمی مدخل‌های دانش‌نامه ZOHOR در نظر گرفته شده است.',
        plannedScope: [
          'فهرست مدخل‌ها با فیلتر وضعیت تحریریه (پیش‌نویس تا منتشرشده)',
          'ویرایشگر ساختاریافته متن علمی همراه با ارجاعات و پانوشت‌ها',
          'مدیریت دسته‌بندی‌های موضوعی و برچسب‌های پژوهشی',
        ],
      },
      banners: {
        title: 'مدیریت بنرها',
        subtitle: 'ساماندهی بنرها و اطلاعیه‌های صفحه اصلی',
        summary:
          'این بخش برای مدیریت بنرهای مناسبتی و پژوهشی صفحه اصلی وب‌سایت عمومی ZOHOR طراحی خواهد شد.',
        plannedScope: [
          'تعریف جایگاه‌های نمایش در صفحه اصلی',
          'زمان‌بندی انتشار و غیرفعال‌سازی بنرها',
          'پیش‌نمایش چیدمان در نمایشگر دسکتاپ و موبایل',
        ],
      },
      comments: {
        title: 'نظرات و پرسش‌ها',
        subtitle: 'مدیریت دیدگاه‌ها و پرسش‌های پژوهشی کاربران',
        summary:
          'در این بخش امکان مطالعه، تأیید، ارجاع و پاسخ‌گویی به نظرات و پرسش‌های ثبت‌شده در دانش‌نامه فراهم خواهد شد.',
        plannedScope: [
          'صف بررسی نظرات در انتظار تأیید',
          'ثبت پاسخ علمی و دسته‌بندی پرسش‌های متداول',
          'بایگانی دیدگاه‌های بررسی‌شده',
        ],
      },
      settings: {
        title: 'تنظیمات',
        subtitle: 'تنظیمات پایه و زیرساخت چندزبانه سامانه',
        summary:
          'پیکربندی مشخصات پایه دانش‌نامه، هویت بصری و پشتیبانی آینده از زبان‌های فارسی، عربی و انگلیسی در این صفحه متمرکز خواهد شد.',
        plannedScope: [
          'تنظیمات عمومی عنوان و توضیحات دانش‌نامه',
          'پیکربندی زبان‌های نمایشی (فارسی، عربی و انگلیسی)',
          'تنظیمات نمایشی و مدیریت دسترسی در مراحل آتی',
        ],
      },
    },
  },
  publicSiteModal: {
    title: 'پیش‌نمایش سایت عمومی ZOHOR',
    description:
      'وب‌سایت عمومی دانش‌نامه ZOHOR در مرحله اول به این پنل متصل نشده است و این دکمه در حال حاضر به‌صورت نمایشی قرار داده شده است.',
    phaseDetail:
      'پس از پیاده‌سازی بخش عمومی دانش‌نامه در مراحل بعدی، این گزینه مستقیماً به نشانی سایت عمومی متصل خواهد شد.',
    closeLabel: 'بستن',
  },
};

export function formatPersianNumber(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}
