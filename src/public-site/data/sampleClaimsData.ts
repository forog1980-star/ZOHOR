export type ClaimVerificationStatus =
  | 'under_review'
  | 'no_primary_source'
  | 'divergent_evaluations'
  | 'documented_support'
  | 'needs_further_study';

export const CLAIM_STATUS_LABELS: Record<ClaimVerificationStatus, string> = {
  under_review: 'در حال بررسی',
  no_primary_source: 'منبع اولیه یافت نشد',
  divergent_evaluations: 'ارزیابی‌های متفاوت',
  documented_support: 'دارای پشتوانه مستند',
  needs_further_study: 'نیازمند بررسی بیشتر',
};

export interface ClaimReviewRecord {
  id: string;
  claimTitle: string;
  claimSummary: string;
  status: ClaimVerificationStatus;
  relatedTopicId: string;
  relatedTopicLabel: string;
  findingsSummary: string;
  methodologyNote: string;
  checkedSources: string[];
  lastReviewedLabel: string;
  isSampleData: true;
}

export const SAMPLE_CLAIM_REVIEWS: ClaimReviewRecord[] = [
  {
    id: 'clm-01',
    claimTitle:
      'ادعای تعیین تاریخ قطعی برای زمان ظهور بر پایه محاسبات عددی (نمونه آزمایشی)',
    claimSummary:
      'بررسی ادعای رایج درباره امکان استخراج سال یا تاریخ مشخص برای ظهور از طریق تطبیق‌های عددی و رمزی.',
    status: 'no_primary_source',
    relatedTopicId: 'topic-signs',
    relatedTopicLabel: 'نشانه‌های ظهور',
    findingsSummary:
      'در منابع اولیه حدیثی، نه تنها پشتوانه‌ای برای تعیین وقت قطعی وجود ندارد، بلکه گزارش‌های متعدد و معتبر، تکذیب وقت‌گذاران (وقّاتین) را تصریح کرده‌اند.',
    methodologyNote:
      'ارزیابی بر پایه مقابله با مجامع روایی متقدم و پرهیز از تطبیق‌های ذوقی (داده نمایشی).',
    checkedSources: ['الکافی (کلینی)', 'الغیبة (نعمانی)', 'الغیبة (طوسی)'],
    lastReviewedLabel: '۱۴۰۵/۰۹/۱۸',
    isSampleData: true,
  },
  {
    id: 'clm-02',
    claimTitle:
      'انتساب عبارات پراکنده شبکه‌های اجتماعی به نشانه‌های حتمی بدون سند (نمونه آزمایشی)',
    claimSummary:
      'بازبینی گزارش‌های منسوب به علائم ظهور که بدون ذکر کتاب، جلد و صفحه در فضای عمومی بازنشر می‌شوند.',
    status: 'divergent_evaluations',
    relatedTopicId: 'topic-signs',
    relatedTopicLabel: 'نشانه‌های ظهور',
    findingsSummary:
      'پژوهشگران میان دسته‌ای از نشانه‌های مشهور در منابع متقدم و گزارش‌های متأخر یا مرسل تفکیک قائل شده‌اند؛ نسبت دادن قطعی یک رخداد روزمره به نشانه‌ها فاقد اجماع علمی است.',
    methodologyNote:
      'نقل دیدگاه‌های متفاوت عالمان رجال و حدیث بدون صدور حکم شتاب‌زده (داده نمایشی).',
    checkedSources: ['کمال الدین و تمام النعمة', 'الغیبة (طوسی)'],
    lastReviewedLabel: '۱۴۰۵/۰۹/۲۰',
    isSampleData: true,
  },
  {
    id: 'clm-03',
    claimTitle:
      'مفهوم انتظار به‌معنای کناره‌گیری از مسئولیت اجتماعی (نمونه آزمایشی)',
    claimSummary:
      'بررسی این برداشت که انتظار فرج به معنای سکون و ترک اصلاح فردی و اجتماعی است.',
    status: 'documented_support',
    relatedTopicId: 'topic-waiting',
    relatedTopicLabel: 'انتظار و وظایف منتظران',
    findingsSummary:
      'شواهد مستند در متون پژوهشی و روایی، انتظار را مفهومی پویا، اخلاقی و ناظر به آمادگی معرفتی و اصلاح اجتماعی معرفی می‌کنند نه انفعال.',
    methodologyNote:
      'مستند به مقالات پژوهشی بررسی‌شده در پایگاه (داده نمایشی).',
    checkedSources: ['مقاله بازخوانی مفهوم انتظار سازنده', 'کمال الدین و تمام النعمة'],
    lastReviewedLabel: '۱۴۰۵/۰۹/۲۱',
    isSampleData: true,
  },
  {
    id: 'clm-04',
    claimTitle:
      'جزئیات تطبیقی متون آخرالزمانی در سنت‌های دینی مختلف (نمونه آزمایشی)',
    claimSummary:
      'سنجش میزان هم‌پوشانی مفهومی برخی متون کهن غیرمسلمان با مفهوم منجی جهانی.',
    status: 'needs_further_study',
    relatedTopicId: 'topic-comparative-religions',
    relatedTopicLabel: 'مهدویت در ادیان و مذاهب',
    findingsSummary:
      'اگرچه اشتراک کلی در امید به آینده عادلانه دیده می‌شود، اما تطبیق جزئی واژگان نیازمند بررسی زبان‌شناختی مستقیم متون اصلی است.',
    methodologyNote:
      'پرونده باز برای ارزیابی مستقل پژوهشگران مطالعات تطبیقی (داده نمایشی).',
    checkedSources: ['پایان‌نامه مطالعه تطبیقی منجی‌باوری'],
    lastReviewedLabel: '۱۴۰۵/۰۹/۲۲',
    isSampleData: true,
  },
];
