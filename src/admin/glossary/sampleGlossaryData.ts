import type { GlossaryTerm } from './types';

/**
 * Experimental in-memory Glossary Terms for ZOHOR Phase 10 UI & Public Site evaluation.
 * - Explicitly labeled as experimental/sample descriptions (NOT finalized scholarly definitions).
 * - Linked to verified Phase 5 topic IDs and Phase 6 source IDs.
 */
export const SAMPLE_GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'term-intizar',
    persianTerm: 'انتظار',
    arabicEquivalents: ['الانتظار', 'انتظار الفرج'],
    englishEquivalents: ['Intizar', 'Active Expectation', 'Awaiting Deliverance'],
    shortDefinition:
      'رویکردی آگاهانه و مسئولانه نسبت به آینده موعود در ادبیات مهدویت که در متون روایی و تحلیلی از منفعل‌بودن تفکیک شده است (توضیح آزمایشی).',
    detailedDefinition:
      'در مطالعات مهدویت، واژه «انتظار» برای توصیف پیوند درونی و عملی با وعده اصلاح جهانی به کار می‌رود. این مدخل آزمایشی برای نمایش ساختار واژه‌نامه تخصصی ثبت شده و پیش از انتشار رسمی نیازمند مستندسازی تفصیلی و بازبینی علمی است.',
    researchNote:
      'در متون متقدم قرن چهارم، کاربرد این مفهوم هم‌زمان با مباحث تکلیف اجتماعی و پایداری ایمانی بررسی شده است.',
    topicIds: ['topic-waiting', 'topic-mahdaviyat'],
    sourceIds: ['src-al-kafi', 'src-article-intizar-social'],
    relatedTermIds: ['term-ghayba-kubra', 'term-istikhlaaf'],
    status: 'published_demo',
    createdAt: '2026-11-15T08:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۲۴ · ۱۱:۳۰',
    updatedAt: '2026-12-10T08:30:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۱۹ · ۱۲:۰۰',
    isSampleData: true,
  },
  {
    id: 'term-ghayba-sughra',
    persianTerm: 'غیبت صغری',
    arabicEquivalents: ['الغيبة الصغرى', 'الغيبة القصرى'],
    englishEquivalents: ['Minor Occultation', 'Short Occultation'],
    shortDefinition:
      'دوره نخستین غیبت در تاریخ امامت شیعه (۲۶۰ تا ۳۲۹ قمری) که در آن ارتباط منظم از طریق نواب اربعه گزارش شده است (توضیح آزمایشی).',
    detailedDefinition:
      'اصطلاح «غیبت صغری» در منابع تاریخی و حدیثی به بازه زمانی حدود شصت‌ونُه ساله پس از سال ۲۶۰ قمری اشاره دارد. در این دوره، مکاتبات و پاسخ پرسش‌ها از طریق سفیران خاص ثبت شده است (داده آزمایشی نیازمند تکمیل کتاب‌شناختی).',
    researchNote: 'منابع اصلی این دوره شامل کمال‌الدین شیخ صدوق و الغیبه شیخ طوسی هستند.',
    topicIds: ['topic-occultation', 'topic-minor-occultation'],
    sourceIds: ['src-kamal-al-din', 'src-ghayba-tusi', 'src-thesis-minor-occultation'],
    relatedTermIds: ['term-nuwwab-arbaa', 'term-tawqi', 'term-ghayba-kubra'],
    status: 'published_demo',
    createdAt: '2026-11-16T09:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۲۵ · ۱۲:۳۰',
    updatedAt: '2026-12-10T09:00:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۱۹ · ۱۲:۳۰',
    isSampleData: true,
  },
  {
    id: 'term-ghayba-kubra',
    persianTerm: 'غیبت کبری',
    arabicEquivalents: ['الغيبة الكبرى', 'الغيبة التامة'],
    englishEquivalents: ['Major Occultation', 'Complete Occultation'],
    shortDefinition:
      'دوره دوم غیبت پس از پایان نیابت خاصه در سال ۳۲۹ قمری تا زمان ظهور، بدون وجود سفیر معین و انحصاری (توضیح آزمایشی).',
    detailedDefinition:
      'در اصطلاح کلامی و تاریخی، «غیبت کبری» به مرحله‌ای گفته می‌شود که پس از درگذشت چهارمین نایب خاص آغاز گردید و در آن رجوع علمی و فقهی در چارچوب ضوابط عام مطرح می‌شود (توضیح آزمایشی برای ارزیابی رابط کاربری).',
    topicIds: ['topic-occultation', 'topic-major-occultation'],
    sourceIds: ['src-ghayba-tusi', 'src-ghayba-numani'],
    relatedTermIds: ['term-ghayba-sughra', 'term-intizar'],
    status: 'published_demo',
    createdAt: '2026-11-17T08:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۲۶ · ۱۱:۳۰',
    updatedAt: '2026-12-10T10:00:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۱۹ · ۱۳:۳۰',
    isSampleData: true,
  },
  {
    id: 'term-nuwwab-arbaa',
    persianTerm: 'نواب اربعه',
    arabicEquivalents: ['النواب الأربعة', 'السفراء الأربعة'],
    englishEquivalents: ['The Four Deputies', 'Four Special Representatives'],
    shortDefinition:
      'عنوان چهار سفیر و نماینده خاص گزارش‌شده در منابع تاریخی شیعه در دوره غیبت صغری (توضیح آزمایشی).',
    detailedDefinition:
      'این اصطلاح به چهار شخصیت تاریخی شناخته‌شده در منابع قرن چهارم و پنجم (عثمان بن سعید عمری، محمد بن عثمان عمری، حسین بن روح نوبختی و علی بن محمد سمری) اشاره دارد (مدخل آزمایشی).',
    topicIds: ['topic-minor-occultation'],
    sourceIds: ['src-ghayba-tusi', 'src-thesis-minor-occultation'],
    relatedTermIds: ['term-ghayba-sughra', 'term-tawqi'],
    status: 'published_demo',
    createdAt: '2026-11-18T10:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۲۷ · ۱۳:۳۰',
    updatedAt: '2026-12-11T09:00:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۲۰ · ۱۲:۳۰',
    isSampleData: true,
  },
  {
    id: 'term-tawqi',
    persianTerm: 'توقیع',
    arabicEquivalents: ['التوقيع', 'التوقيعات الشريفة'],
    englishEquivalents: ['Tawqi', 'Written Rescript', 'Epistle'],
    shortDefinition:
      'نامه‌ها و پاسخ‌های مکتوب منتسب به دوره غیبت صغری که در منابع متقدم حدیثی و تاریخی ثبت شده‌اند (توضیح آزمایشی).',
    detailedDefinition:
      'واژه «توقیع» در سنت مکتوب سده سوم و چهارم به یادداشت‌ها و نامه‌های رسمی پاسخ‌داده‌شده در حاشیه یا متن پرسش‌ها گفته می‌شود و بررسی سندی هر توقیع به‌صورت مستقل در پژوهش‌های حدیثی انجام می‌گیرد (توضیح آزمایشی).',
    topicIds: ['topic-minor-occultation'],
    sourceIds: ['src-manuscript-tawqiat', 'src-kamal-al-din'],
    relatedTermIds: ['term-ghayba-sughra', 'term-nuwwab-arbaa'],
    status: 'published_demo',
    createdAt: '2026-11-20T09:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۸/۲۹ · ۱۲:۳۰',
    updatedAt: '2026-12-11T10:15:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۲۰ · ۱۳:۴۵',
    isSampleData: true,
  },
  {
    id: 'term-alamat-hatmi',
    persianTerm: 'نشانه‌های حتمی',
    arabicEquivalents: ['العلامات الحتمية', 'المحتومات'],
    englishEquivalents: ['Definitive Signs', 'Inevitable Signs'],
    shortDefinition:
      'اصطلاحی در طبقه‌بندی روایات علائم ظهور برای تفکیک نشانه‌های دارای تأکید وقوع از نشانه‌های غیرحتمی (توضیح آزمایشی).',
    detailedDefinition:
      'در منابع روایی و تحلیل‌های پژوهشی، نشانه‌های ظهور بر اساس معیارهای متنی و سندی دسته‌بندی می‌شوند. بررسی حتمیت و پرهیز از تطبیق شتاب‌زده بر رویدادهای روز از محورهای مهم روش‌شناسی این حوزه است (توضیح آزمایشی).',
    researchNote: 'اختلاف‌نظرهایی درباره فهرست دقیق و دلالت سندی برخی گزارش‌ها وجود دارد.',
    topicIds: ['topic-signs', 'topic-reappearance'],
    sourceIds: ['src-ghayba-numani', 'src-article-signs-methodology'],
    relatedTermIds: ['term-rajah'],
    status: 'published_demo',
    createdAt: '2026-11-22T11:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۹/۰۱ · ۱۴:۳۰',
    updatedAt: '2026-12-11T11:30:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۲۰ · ۱۵:۰۰',
    isSampleData: true,
  },
  {
    id: 'term-rajah',
    persianTerm: 'رجعت',
    arabicEquivalents: ['الرجعة'],
    englishEquivalents: ['Rajah', 'Return'],
    shortDefinition:
      'مفهومی کلامی در سنت شیعی درباره بازگشت گروهی به حیات دنیوی در پیوند با دوره پس از ظهور (توضیح آزمایشی).',
    detailedDefinition:
      '«رجعت» از مباحث مطرح در کلام امامیه است که دامنه، زمان و مستندات آن در آثار کلامی و تفسیری با سطوح تحلیلی گوناگون بررسی شده است (مدخل آزمایشی برای نمایش واژه‌نامه).',
    topicIds: ['topic-rajah', 'topic-reappearance'],
    sourceIds: ['src-encyclopedia-mahdism'],
    relatedTermIds: ['term-alamat-hatmi'],
    status: 'published_demo',
    createdAt: '2026-11-25T08:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۹/۰۴ · ۱۱:۳۰',
    updatedAt: '2026-12-12T08:45:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۲۱ · ۱۲:۱۵',
    isSampleData: true,
  },
  {
    id: 'term-istikhlaaf',
    persianTerm: 'استخلاف',
    arabicEquivalents: ['الاستخلاف'],
    englishEquivalents: ['Succession in Earth', 'Istikhlaf'],
    shortDefinition:
      'مفهومی قرآنی درباره جانشینی و تمکین صالحان در زمین که در بسیاری از تفاسیر با بحث آینده جامعه‌شناختی ظهور پیوند خورده است (توضیح آزمایشی).',
    detailedDefinition:
      'واژه «استخلاف» با ارجاع به آیه ۵۵ سوره نور در ادبیات تفسیری و مهدویت بررسی می‌شود. در نسخه آزمایشی ZOHOR، ارجاع تفسیری از متن قرآن تفکیک شده است (توضیح آزمایشی).',
    topicIds: ['topic-global-governance'],
    sourceIds: ['src-website-quran-ref', 'src-web-article-justice'],
    relatedTermIds: ['term-intizar'],
    status: 'draft',
    createdAt: '2026-12-03T10:00:00.000Z',
    createdAtLabel: '۱۴۰۵/۰۹/۱۲ · ۱۳:۳۰',
    updatedAt: '2026-12-12T09:15:00.000Z',
    updatedAtLabel: '۱۴۰۵/۰۹/۲۱ · ۱۲:۴۵',
    isSampleData: true,
  },
];
