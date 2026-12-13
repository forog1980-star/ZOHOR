import type { BannerItem } from './types';

function toLocalDateTimeInput(offsetDays: number, hour = 9, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function createSampleSvgDataUri(
  bgStart: string,
  bgEnd: string,
  accent: string,
  width: number,
  height: number,
  patternSeed: number,
): string {
  const cx = Math.round(width * (patternSeed % 2 === 0 ? 0.2 : 0.25));
  const cy = Math.round(height * 0.5);
  const r1 = Math.round(Math.min(width, height) * 0.36);
  const r2 = Math.round(r1 * 0.68);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)" />
    <g fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5">
      <circle cx="${cx}" cy="${cy}" r="${r1}" />
      <circle cx="${cx}" cy="${cy}" r="${r2}" />
      <rect x="${cx - r2}" y="${cy - r2}" width="${r2 * 2}" height="${r2 * 2}" transform="rotate(45 ${cx} ${cy})" />
      <line x1="0" y1="${Math.round(height * 0.14)}" x2="${width}" y2="${Math.round(height * 0.14)}" stroke-opacity="0.12" />
      <line x1="0" y1="${Math.round(height * 0.86)}" x2="${width}" y2="${Math.round(height * 0.86)}" stroke-opacity="0.12" />
    </g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Sample / experimental home page banners for Phase 3 UI evaluation.
 * Self-contained data-URI artwork guarantees zero external network calls.
 * Dates are anchored dynamically around current time so all five display statuses are testable.
 */
export const SAMPLE_BANNERS: BannerItem[] = [
  {
    id: 'bnr-201',
    title: 'ویژه‌نامه مطالعات کتاب‌شناسی و منابع متقدم مهدویت',
    description: 'مروری ساختاریافته بر آثار پایه سده‌های سوم تا پنجم هجری همراه با راهنمای پژوهشگران (داده آزمایشی).',
    desktopImage: {
      url: createSampleSvgDataUri('#3C3028', '#6B5340', '#EDE5D9', 1440, 540, 1),
      fileName: 'sample-bibliography-desktop.svg',
      isSample: true,
    },
    mobileImage: {
      url: createSampleSvgDataUri('#3C3028', '#6B5340', '#EDE5D9', 720, 640, 1),
      fileName: 'sample-bibliography-mobile.svg',
      isSample: true,
    },
    ctaText: 'مشاهده ویژه‌نامه',
    linkType: 'internal',
    targetUrl: '/collections/bibliography',
    displayOrder: 1,
    startAt: toLocalDateTimeInput(-5, 8, 0),
    endAt: toLocalDateTimeInput(20, 23, 30),
    adminState: 'enabled',
    updatedAt: toLocalDateTimeInput(-1, 14, 15),
    isSampleData: true,
  },
  {
    id: 'bnr-202',
    title: 'فصل موضوعی: مبانی قرآنی انتظار و جامعه مهدوی',
    description: 'دسترسی به فهرست ارجاعات قرآنی و مقالات تحلیلی مرتبط با مفهوم استخلاف و عدالت (داده آزمایشی).',
    desktopImage: {
      url: createSampleSvgDataUri('#2D3F36', '#4E6B5A', '#EDE5D9', 1440, 540, 2),
      fileName: 'sample-quran-studies-desktop.svg',
      isSample: true,
    },
    mobileImage: {
      url: createSampleSvgDataUri('#2D3F36', '#4E6B5A', '#EDE5D9', 720, 640, 2),
      fileName: 'sample-quran-studies-mobile.svg',
      isSample: true,
    },
    ctaText: 'مطالعه مقالات',
    linkType: 'internal',
    targetUrl: '/topics/quranic-studies',
    displayOrder: 2,
    startAt: toLocalDateTimeInput(-3, 9, 0),
    endAt: toLocalDateTimeInput(15, 22, 0),
    adminState: 'enabled',
    updatedAt: toLocalDateTimeInput(-1, 11, 0),
    isSampleData: true,
  },
  {
    id: 'bnr-203',
    title: 'فراخوان نشست علمی بازخوانی تاریخ غیبت صغری',
    description: 'معرفی برنامه نشست پژوهشی پیشِ‌رو و زمان‌بندی انتشار فایل‌های صوتی و مکتوب (داده آزمایشی).',
    desktopImage: {
      url: createSampleSvgDataUri('#2E3A4A', '#4B5E75', '#EDE5D9', 1440, 540, 3),
      fileName: 'sample-seminar-desktop.svg',
      isSample: true,
    },
    mobileImage: {
      url: createSampleSvgDataUri('#2E3A4A', '#4B5E75', '#EDE5D9', 720, 640, 3),
      fileName: 'sample-seminar-mobile.svg',
      isSample: true,
    },
    ctaText: 'جزئیات نشست',
    linkType: 'external',
    targetUrl: 'https://example.org/zohor-seminar-notice',
    displayOrder: 3,
    startAt: toLocalDateTimeInput(4, 10, 0),
    endAt: toLocalDateTimeInput(25, 20, 0),
    adminState: 'enabled',
    updatedAt: toLocalDateTimeInput(-2, 16, 40),
    isSampleData: true,
  },
  {
    id: 'bnr-204',
    title: 'راهنمای استفاده از فهرست موضوعی دانش‌نامه ZOHOR',
    description: 'پیش‌نویس بنر معرفی ساختار درختی موضوعات و سطح‌بندی مطالب عمومی تا پژوهشی (داده آزمایشی).',
    desktopImage: {
      url: createSampleSvgDataUri('#4B433B', '#7B6D5F', '#F7F5EF', 1440, 540, 4),
      fileName: 'sample-guide-desktop.svg',
      isSample: true,
    },
    mobileImage: null,
    ctaText: 'آشنایی با دانش‌نامه',
    linkType: 'internal',
    targetUrl: '/about/guide',
    displayOrder: 4,
    startAt: toLocalDateTimeInput(1, 9, 0),
    endAt: toLocalDateTimeInput(30, 21, 0),
    adminState: 'draft',
    updatedAt: toLocalDateTimeInput(-2, 9, 20),
    isSampleData: true,
  },
  {
    id: 'bnr-205',
    title: 'مجموعه سخنرانی‌های روش‌شناسی پژوهش در علائم ظهور',
    description: 'بنر آزمایشی در وضعیت غیرفعال برای بررسی تفکیک وضعیت مدیریتی و وضعیت نمایش.',
    desktopImage: {
      url: createSampleSvgDataUri('#4A3832', '#7E5E52', '#EDE5D9', 1440, 540, 5),
      fileName: 'sample-lectures-desktop.svg',
      isSample: true,
    },
    mobileImage: {
      url: createSampleSvgDataUri('#4A3832', '#7E5E52', '#EDE5D9', 720, 640, 5),
      fileName: 'sample-lectures-mobile.svg',
      isSample: true,
    },
    ctaText: 'مشاهده سخنرانی‌ها',
    linkType: 'internal',
    targetUrl: '/lectures/methodology',
    displayOrder: 5,
    startAt: toLocalDateTimeInput(-2, 8, 0),
    endAt: toLocalDateTimeInput(18, 20, 0),
    adminState: 'disabled',
    updatedAt: toLocalDateTimeInput(-4, 15, 0),
    isSampleData: true,
  },
  {
    id: 'bnr-206',
    title: 'گزارش نمایشگاه سالانه آثار پژوهشی مهدویت',
    description: 'بنر آزمایشی با بازه زمانی سپری‌شده برای بررسی محاسبه خودکار وضعیت «پایان‌یافته».',
    desktopImage: {
      url: createSampleSvgDataUri('#533D39', '#7D5C55', '#EDE5D9', 1440, 540, 6),
      fileName: 'sample-exhibition-desktop.svg',
      isSample: true,
    },
    mobileImage: {
      url: createSampleSvgDataUri('#533D39', '#7D5C55', '#EDE5D9', 720, 640, 6),
      fileName: 'sample-exhibition-mobile.svg',
      isSample: true,
    },
    ctaText: 'آرشیو گزارش',
    linkType: 'external',
    targetUrl: 'https://example.org/zohor-annual-report',
    displayOrder: 6,
    startAt: toLocalDateTimeInput(-25, 8, 0),
    endAt: toLocalDateTimeInput(-3, 22, 0),
    adminState: 'enabled',
    updatedAt: toLocalDateTimeInput(-6, 12, 30),
    isSampleData: true,
  },
];
