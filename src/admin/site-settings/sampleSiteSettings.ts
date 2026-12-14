import type { SiteLanguageCode, SiteSettingsState } from './types';

export const BRAND_ASSET_OPTIONS = [
  {
    id: 'primary-logo',
    path: '/assets/aistudio/photo_2026-11-02_23-23-00_8c812cf6.jpg',
    label: 'نشان اصلی منتخب ZOHOR (نسخه دوزبانه ظهور / ZOHOR)',
    note: 'نسخه اصلی انتخاب‌شده در دارایی‌های موجود پروژه',
  },
  {
    id: 'secondary-logo',
    path: '/assets/aistudio/photo_2026-11-02_23-25-51_14f2e024.jpg',
    label: 'نشان جایگزین حفظ‌شده ZOHOR (نسخه دوم)',
    note: 'حفظ‌شده بدون حذف یا جایگزینی دائمی',
  },
] as const;

export const SHARE_IMAGE_ASSET_OPTIONS = [
  {
    path: '/assets/aistudio/photo_2026-11-02_23-23-00_8c812cf6.jpg',
    label: 'نشان رسمی ZOHOR (پیش‌فرض اشتراک‌گذاری)',
  },
  {
    path: '/assets/aistudio/3889_272_1c100f9a.jpg',
    label: 'تصویر مسجد جمکران (دارایی موقت خوشامدگویی)',
  },
  {
    path: '/assets/aistudio/081c7d12-5ec9-4b13-b013-f3b5d07cfc7f-bayad_barkhast-1405_4_19-NegareStock_ir__2__03f6bed5.jpg',
    label: 'پوستر فرهنگی موجود ۱',
  },
] as const;

export const LANGUAGE_LABELS: Record<
  SiteLanguageCode,
  { name: string; native: string; dir: 'rtl' | 'ltr' }
> = {
  fa: { name: 'فارسی', native: 'فارسی', dir: 'rtl' },
  ar: { name: 'عربی', native: 'العربية', dir: 'rtl' },
  en: { name: 'انگلیسی', native: 'English', dir: 'ltr' },
  fr: { name: 'فرانسوی', native: 'Français', dir: 'ltr' },
};

export function validateSiteHref(
  href: string,
  linkType: 'internal' | 'external',
): string | null {
  const trimmed = href.trim();
  if (!trimmed) {
    return 'نشانی پیوند نمی‌تواند خالی باشد.';
  }
  if (linkType === 'internal') {
    if (!trimmed.startsWith('#site') && !trimmed.startsWith('/')) {
      return 'نشانی داخلی باید با #site یا / آغاز شود.';
    }
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'نشانی خارجی باید با http:// یا https:// آغاز شود.';
    }
    return null;
  } catch {
    return 'فرمت نشانی خارجی معتبر نیست (مثال: https://example.org).';
  }
}

export function formatSettingsTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `۱۴۰۵/۰۹/۲۳ — ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const INITIAL_SITE_SETTINGS: SiteSettingsState = {
  identity: {
    siteName: 'ZOHOR',
    persianTitle: 'ظهور',
    shortDescription: 'دانش‌نامه پژوهش‌محور، مستند و چندزبانه مهدویت',
    fullDescription:
      'پایگاه علمی و فرهنگی ZOHOR (ظهور) با هدف ارائه محتوای مستند، ارجاع‌دار و منظم در حوزه مهدویت‌پژوهی، بازخوانی آیات و روایات، معرفی منابع معتبر و تدوین مسیرهای یادگیری ساختاریافته طراحی شده است. داده‌های فعلی صرفاً نمونه نمایشی در لایه Frontend هستند.',
    selectedLogoAsset:
      '/assets/aistudio/photo_2026-11-02_23-23-00_8c812cf6.jpg',
    secondaryLogoAsset:
      '/assets/aistudio/photo_2026-11-02_23-25-51_14f2e024.jpg',
    welcomeSplashAsset: '/assets/aistudio/3889_272_1c100f9a.jpg',
    welcomeSplashEnabled: true,
    quranExternalUrl: '',
    quranSectionTitle: 'قرآن کریم و ارجاعات قرآنی مهدویت',
    contactEmail: 'info@zohor-demo.example',
    contactAddress: 'قم — مرکز پژوهشی آزمایشی دانش‌نامه مهدویت ZOHOR (نمایشی)',
    socialLinks: [
      {
        id: 'soc-portal',
        platform: 'پایگاه پژوهشی',
        label: 'درگاه مستندات علمی',
        url: 'https://zohor-demo.example/research',
        enabled: true,
      },
      {
        id: 'soc-channel',
        platform: 'اطلاع‌رسانی علمی',
        label: 'کانال تازه‌های پژوهشی (نمایشی)',
        url: 'https://zohor-demo.example/updates',
        enabled: true,
      },
      {
        id: 'soc-rss',
        platform: 'خوراک علمی',
        label: 'فهرست انتشارات نمایشی',
        url: 'https://zohor-demo.example/feed',
        enabled: false,
      },
    ],
    defaultLanguage: 'fa',
    activeLanguages: ['fa'],
    plannedLanguages: ['ar', 'en', 'fr'],
  },
  menu: [
    {
      id: 'menu-home',
      title: 'صفحه اصلی',
      href: '#site',
      linkType: 'internal',
      order: 1,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-topics',
      title: 'موضوعات',
      href: '#site/topics',
      linkType: 'internal',
      order: 2,
      enabled: true,
      children: [
        {
          id: 'sub-topic-mahdaviyat',
          title: 'مبانی مهدویت',
          href: '#site/topics/topic-mahdaviyat',
          linkType: 'internal',
          enabled: true,
        },
        {
          id: 'sub-topic-occultation',
          title: 'عصر غیبت و توقیعات',
          href: '#site/topics/topic-occultation',
          linkType: 'internal',
          enabled: true,
        },
        {
          id: 'sub-topic-waiting',
          title: 'انتظار و وظایف منتظران',
          href: '#site/topics/topic-waiting',
          linkType: 'internal',
          enabled: true,
        },
      ],
    },
    {
      id: 'menu-narrations',
      title: 'آیات و روایات',
      href: '#site/narrations',
      linkType: 'internal',
      order: 3,
      enabled: true,
      children: [
        {
          id: 'sub-quran-link',
          title: 'بخش قرآن کریم',
          href: '#site/quran',
          linkType: 'internal',
          enabled: true,
        },
      ],
    },
    {
      id: 'menu-articles',
      title: 'مقالات و پژوهش‌ها',
      href: '#site/articles',
      linkType: 'internal',
      order: 4,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-lectures',
      title: 'سخنرانی‌ها و آثار',
      href: '#site/lectures',
      linkType: 'internal',
      order: 5,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-library',
      title: 'کتابخانه منابع',
      href: '#site/library',
      linkType: 'internal',
      order: 6,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-learning',
      title: 'مسیرهای یادگیری',
      href: '#site/learning',
      linkType: 'internal',
      order: 7,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-glossary',
      title: 'واژه‌نامه',
      href: '#site/glossary',
      linkType: 'internal',
      order: 8,
      enabled: true,
      children: [],
    },
    {
      id: 'menu-discussions',
      title: 'گفت‌وگو و پرسش‌ها',
      href: '#site/discussions',
      linkType: 'internal',
      order: 9,
      enabled: true,
      children: [
        {
          id: 'sub-claims',
          title: 'بررسی ادعاها و شایعات',
          href: '#site/claims',
          linkType: 'internal',
          enabled: true,
        },
      ],
    },
    {
      id: 'menu-about',
      title: 'درباره ما',
      href: '#site/about',
      linkType: 'internal',
      order: 10,
      enabled: true,
      children: [],
    },
  ],
  footer: {
    title: 'دانش‌نامه پژوهش‌محور مهدویت ZOHOR',
    description:
      'مرجع منظم، علمی و مستند برای مطالعه آیات، روایات، کتابخانه منابع، مسیرهای یادگیری و واژه‌نامه تخصصی مهدویت.',
    copyrightNotice:
      '© ۱۴۰۵ پایگاه علمی ZOHOR (ظهور) — نسخه نمایشی رابط کاربری Frontend. تمامی ارجاعات با ذکر دقیق منبع اصلی نمایش داده می‌شوند.',
    legalNotice:
      'محتوای این نسخه آزمایشی جهت ارزیابی ساختار و تجربه کاربری بوده و جایگزین انتشار نهایی تأییدشده توسط هیئت علمی نیست.',
    contactNote:
      'برای ارسال پیشنهادهای علمی یا پرسش‌های پژوهشی از بخش «گفت‌وگو و پرسش‌ها» استفاده کنید.',
    sections: [
      {
        id: 'footer-sec-knowledge',
        title: 'بخش‌های دانش‌نامه',
        order: 1,
        enabled: true,
        links: [
          {
            id: 'fl-topics',
            label: 'موضوعات علمی',
            href: '#site/topics',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-narrations',
            label: 'آیات و روایات',
            href: '#site/narrations',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-articles',
            label: 'مقالات و پژوهش‌ها',
            href: '#site/articles',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-library',
            label: 'کتابخانه منابع',
            href: '#site/library',
            linkType: 'internal',
            enabled: true,
          },
        ],
      },
      {
        id: 'footer-sec-learning',
        title: 'آموزش و راستی‌آزمایی',
        order: 2,
        enabled: true,
        links: [
          {
            id: 'fl-learning',
            label: 'مسیرهای یادگیری',
            href: '#site/learning',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-glossary',
            label: 'واژه‌نامه تخصصی',
            href: '#site/glossary',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-claims',
            label: 'بررسی ادعاها و شایعات',
            href: '#site/claims',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-quran',
            label: 'بخش قرآن کریم',
            href: '#site/quran',
            linkType: 'internal',
            enabled: true,
          },
        ],
      },
      {
        id: 'footer-sec-community',
        title: 'ارتباط و راهنما',
        order: 3,
        enabled: true,
        links: [
          {
            id: 'fl-discussions',
            label: 'گفت‌وگو و پرسش‌های کاربران',
            href: '#site/discussions',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-about',
            label: 'درباره ZOHOR و روش‌شناسی',
            href: '#site/about',
            linkType: 'internal',
            enabled: true,
          },
          {
            id: 'fl-search',
            label: 'جست‌وجوی جامع دانش‌نامه',
            href: '#site/search',
            linkType: 'internal',
            enabled: true,
          },
        ],
      },
    ],
  },
  homeSections: [
    {
      id: 'narrations',
      title: 'آیات و روایات برگزیده',
      subtitle: 'منتخب ارجاعات قرآنی و روایی با سند و منبع کتاب‌شناختی',
      enabled: true,
      order: 1,
      itemCount: 3,
    },
    {
      id: 'topics',
      title: 'نقشه موضوعات علمی',
      subtitle: 'ورود ساختاریافته به شاخه‌های اصلی و فرعی مهدویت‌پژوهی',
      enabled: true,
      order: 2,
      itemCount: 6,
    },
    {
      id: 'articles',
      title: 'مقالات و پژوهش‌های تازه',
      subtitle: 'جستارها و یادداشت‌های تحلیلی مستند با کلیدواژه و ارجاع',
      enabled: true,
      order: 3,
      itemCount: 3,
    },
    {
      id: 'learning',
      title: 'مسیرهای یادگیری ساختاریافته',
      subtitle: 'مطالعه گام‌به‌گام از مبانی تا پژوهش پیشرفته',
      enabled: true,
      order: 4,
      itemCount: 3,
    },
    {
      id: 'lectures',
      title: 'سخنرانی‌ها و آثار صوتی و تصویری',
      subtitle: 'ارجاع به منابع اصلی درس‌گفتارها و نشست‌های تخصصی',
      enabled: true,
      order: 5,
      itemCount: 2,
    },
    {
      id: 'library',
      title: 'کتابخانه منابع علمی',
      subtitle: 'کتاب‌ها، نسخه‌ها، پایان‌نامه‌ها و مراجع کتاب‌شناختی',
      enabled: true,
      order: 6,
      itemCount: 4,
    },
    {
      id: 'glossary',
      title: 'واژه‌نامه تخصصی مهدویت',
      subtitle: 'تعریف دقیق اصطلاحات با معادل‌های عربی و انگلیسی',
      enabled: true,
      order: 7,
      itemCount: 4,
    },
    {
      id: 'claims',
      title: 'بررسی ادعاها و شایعات',
      subtitle: 'پالایش ادعاهای رایج بر پایه شواهد اولیه و روش‌شناسی علمی',
      enabled: true,
      order: 8,
      itemCount: 3,
    },
    {
      id: 'discussions',
      title: 'پرسش‌های پاسخ‌داده‌شده و گفت‌وگو',
      subtitle: 'گزیده پرسش‌های تأییدشده با پاسخ رسمی تحریریه علمی',
      enabled: true,
      order: 9,
      itemCount: 3,
    },
    {
      id: 'activities',
      title: 'گزارش فعالیت‌ها و تازه‌های تحریریه',
      subtitle: 'آخرین به‌روزرسانی‌های مسیر پژوهشی و کتابخانه دانش‌نامه',
      enabled: true,
      order: 10,
      itemCount: 3,
    },
    {
      id: 'latest',
      title: 'تازه‌ترین افزوده‌ها',
      subtitle: 'مرور سریع آخرین مدخل‌های ثبت‌شده در دانش‌نامه',
      enabled: false,
      order: 11,
      itemCount: 4,
    },
  ],
  seo: {
    defaultTitleTemplate: '%s | دانش‌نامه مهدویت ZOHOR (ظهور)',
    defaultMetaDescription:
      'دانش‌نامه پژوهش‌محور و مستند مهدویت ZOHOR شامل آیات، روایات، کتابخانه منابع علمی، مسیرهای یادگیری و واژه‌نامه تخصصی.',
    defaultShareImage:
      '/assets/aistudio/photo_2026-11-02_23-23-00_8c812cf6.jpg',
    languageCode: 'fa',
    textDirection: 'rtl',
    pageOverrides: [
      {
        id: 'seo-home',
        routePath: '#site',
        pageLabel: 'صفحه اصلی سایت عمومی',
        metaTitle: 'ZOHOR (ظهور) — دانش‌نامه پژوهش‌محور مهدویت',
        metaDescription:
          'درگاه جامع و مستند مهدویت‌پژوهی با تمرکز بر منابع اولیه، روش‌شناسی علمی و مسیرهای یادگیری ساختاریافته.',
      },
      {
        id: 'seo-topics',
        routePath: '#site/topics',
        pageLabel: 'موضوعات علمی',
        metaTitle: 'موضوعات علمی مهدویت | ZOHOR',
        metaDescription:
          'درخت موضوعی پژوهش‌های مهدویت شامل مبانی، عصر غیبت، نشانه‌ها، انتظار و مطالعات تطبیقی.',
      },
      {
        id: 'seo-glossary',
        routePath: '#site/glossary',
        pageLabel: 'واژه‌نامه تخصصی',
        metaTitle: 'واژه‌نامه تخصصی مهدویت | ZOHOR',
        metaDescription:
          'فرهنگ اصطلاحات کلیدی مهدویت با تعریف دقیق، معادل عربی و انگلیسی و ارجاعات معتبر.',
      },
    ],
  },
  updatedAtLabel: '۱۴۰۵/۰۹/۲۲ — ۱۸:۳۰',
  isSampleData: true,
};
