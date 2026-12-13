import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Info, Save } from 'lucide-react';
import {
  CONTENT_DEPTH_LEVELS,
  CONTENT_LANGUAGES,
  CONTENT_STATUSES,
  CONTENT_TYPE_MAP,
  LECTURE_LICENSE_OPTIONS,
  LECTURE_MEDIA_TYPES,
  RIGHTS_STATUS_OPTIONS,
  SCIENTIFIC_TOPICS,
} from '../metadata';
import type {
  ArticlePayload,
  BookPayload,
  ContentDepthLevel,
  ContentItem,
  ContentLanguage,
  ContentStatus,
  ContentType,
  HadithPayload,
  LectureMediaType,
  LecturePayload,
  QuranRefPayload,
} from '../types';
import {
  FormField,
  FormSection,
  UnsavedChangesDialog,
  fieldInputClass,
  fieldSelectClass,
  fieldTextareaClass,
} from './FormPrimitives';

interface ContentFormProps {
  mode: 'create' | 'edit';
  contentType: ContentType;
  initialItem?: ContentItem;
  onSaveDraft: (item: ContentItem) => void;
  onCancel: () => void;
  onChangeType?: () => void;
}

interface UnifiedDraftValues {
  title: string;
  summary: string;
  topic: string;
  depthLevel: ContentDepthLevel;
  status: ContentStatus;
  quran: QuranRefPayload;
  hadith: HadithPayload;
  article: ArticlePayload;
  book: BookPayload;
  lecture: LecturePayload;
}

function buildInitialValues(
  contentType: ContentType,
  initialItem?: ContentItem,
): UnifiedDraftValues {
  const defaults: UnifiedDraftValues = {
    title: initialItem?.title ?? '',
    summary: initialItem?.summary ?? '',
    topic: initialItem?.topic ?? SCIENTIFIC_TOPICS[0],
    depthLevel: initialItem?.depthLevel ?? 'intermediate',
    status: initialItem?.status ?? 'draft',
    quran: {
      surahName: '',
      ayahRange: '',
      externalSourceUrl: '',
      internalNote: '',
    },
    hadith: {
      arabicText: '',
      persianTranslation: '',
      primarySource: '',
      bookName: '',
      authorName: '',
      volume: '',
      page: '',
      chapterOrHadithNumber: '',
      numberingMethod: '',
      narrators: '',
      chainInfo: '',
      scholarlyEvaluation: '',
      evaluationBasis: '',
      relatedTopics: '',
      additionalNotes: '',
    },
    article: {
      body: '',
      author: '',
      references: '',
      relatedTopics: '',
      language: 'فارسی',
      writtenDate: '',
      internalNote: '',
    },
    book: {
      author: '',
      translator: '',
      publisher: '',
      publishYear: '',
      language: 'فارسی',
      isbn: '',
      relatedTopics: '',
      coverPreviewLabel: '',
      externalLink: '',
      rightsStatus: RIGHTS_STATUS_OPTIONS[0],
    },
    lecture: {
      speakerName: '',
      eventOrPublishDate: '',
      mediaType: 'صوتی و تصویری',
      primarySourceUrl: '',
      duration: '',
      language: 'فارسی',
      additionalNotes: '',
      licenseStatus: LECTURE_LICENSE_OPTIONS[0],
    },
  };

  if (!initialItem || initialItem.type !== contentType) {
    return defaults;
  }

  switch (initialItem.type) {
    case 'quran_ref':
      defaults.quran = { ...initialItem.payload };
      break;
    case 'hadith':
      defaults.hadith = { ...initialItem.payload };
      break;
    case 'article':
      defaults.article = { ...initialItem.payload };
      break;
    case 'book':
      defaults.book = { ...initialItem.payload };
      break;
    case 'lecture':
      defaults.lecture = { ...initialItem.payload };
      break;
  }

  return defaults;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatCurrentPersianTimestamp(): { iso: string; label: string } {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(now)
    .replace('،', ' ·');

  return { iso: now.toISOString(), label: formatted };
}

export function ContentForm({
  mode,
  contentType,
  initialItem,
  onSaveDraft,
  onCancel,
  onChangeType,
}: ContentFormProps) {
  const [values, setValues] = useState<UnifiedDraftValues>(() =>
    buildInitialValues(contentType, initialItem),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [pendingExitAction, setPendingExitAction] = useState<'cancel' | 'change_type' | null>(null);

  const typeMeta = CONTENT_TYPE_MAP[contentType];

  const markDirtyAndClearError = (fieldKey: string) => {
    setIsDirty(true);
    if (errors[fieldKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
    }
  };

  const updateBase = <K extends keyof UnifiedDraftValues>(
    key: K,
    val: UnifiedDraftValues[K],
  ) => {
    markDirtyAndClearError(String(key));
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const updateQuran = <K extends keyof QuranRefPayload>(
    key: K,
    val: QuranRefPayload[K],
  ) => {
    markDirtyAndClearError(`quran.${String(key)}`);
    setValues((prev) => ({ ...prev, quran: { ...prev.quran, [key]: val } }));
  };

  const updateHadith = <K extends keyof HadithPayload>(
    key: K,
    val: HadithPayload[K],
  ) => {
    markDirtyAndClearError(`hadith.${String(key)}`);
    setValues((prev) => ({ ...prev, hadith: { ...prev.hadith, [key]: val } }));
  };

  const updateArticle = <K extends keyof ArticlePayload>(
    key: K,
    val: ArticlePayload[K],
  ) => {
    markDirtyAndClearError(`article.${String(key)}`);
    setValues((prev) => ({ ...prev, article: { ...prev.article, [key]: val } }));
  };

  const updateBook = <K extends keyof BookPayload>(
    key: K,
    val: BookPayload[K],
  ) => {
    markDirtyAndClearError(`book.${String(key)}`);
    setValues((prev) => ({ ...prev, book: { ...prev.book, [key]: val } }));
  };

  const updateLecture = <K extends keyof LecturePayload>(
    key: K,
    val: LecturePayload[K],
  ) => {
    markDirtyAndClearError(`lecture.${String(key)}`);
    setValues((prev) => ({ ...prev, lecture: { ...prev.lecture, [key]: val } }));
  };

  const validate = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};

    if (!values.title.trim()) {
      nextErrors.title = 'وارد کردن عنوان الزامی است.';
    }
    if (!values.summary.trim()) {
      nextErrors.summary = 'وارد کردن توضیح کوتاه یا معرفی الزامی است.';
    }
    if (!values.topic.trim()) {
      nextErrors.topic = 'انتخاب موضوع الزامی است.';
    }

    if (contentType === 'quran_ref') {
      if (!values.quran.surahName.trim()) {
        nextErrors['quran.surahName'] = 'نام سوره الزامی است.';
      }
      if (!values.quran.ayahRange.trim()) {
        nextErrors['quran.ayahRange'] = 'شماره آیه یا بازه آیات الزامی است.';
      }
      if (!isValidOptionalUrl(values.quran.externalSourceUrl)) {
        nextErrors['quran.externalSourceUrl'] =
          'نشانی لینک منبع باید با http:// یا https:// آغاز شود.';
      }
    }

    if (contentType === 'hadith') {
      if (!values.hadith.arabicText.trim()) {
        nextErrors['hadith.arabicText'] = 'وارد کردن متن عربی روایت الزامی است.';
      }
      if (!values.hadith.persianTranslation.trim()) {
        nextErrors['hadith.persianTranslation'] = 'وارد کردن ترجمه فارسی الزامی است.';
      }
      if (!values.hadith.primarySource.trim()) {
        nextErrors['hadith.primarySource'] = 'ثبت منبع اصلی روایت الزامی است.';
      }
      if (!values.hadith.bookName.trim()) {
        nextErrors['hadith.bookName'] = 'وارد کردن نام کتاب الزامی است.';
      }
    }

    if (contentType === 'article') {
      if (!values.article.body.trim()) {
        nextErrors['article.body'] = 'متن یا محتوای مقاله الزامی است.';
      }
      if (!values.article.author.trim()) {
        nextErrors['article.author'] = 'نام نویسنده مقاله الزامی است.';
      }
    }

    if (contentType === 'book') {
      if (!values.book.author.trim()) {
        nextErrors['book.author'] = 'نام نویسنده کتاب الزامی است.';
      }
      if (!values.book.publisher.trim()) {
        nextErrors['book.publisher'] = 'نام ناشر الزامی است.';
      }
      if (!isValidOptionalUrl(values.book.externalLink)) {
        nextErrors['book.externalLink'] =
          'لینک معرفی یا خرید باید با http:// یا https:// آغاز شود.';
      }
    }

    if (contentType === 'lecture') {
      if (!values.lecture.speakerName.trim()) {
        nextErrors['lecture.speakerName'] = 'نام سخنران الزامی است.';
      }
      if (!isValidOptionalUrl(values.lecture.primarySourceUrl)) {
        nextErrors['lecture.primarySourceUrl'] =
          'لینک منبع اصلی باید با http:// یا https:// آغاز شود.';
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const stamp = formatCurrentPersianTimestamp();
    const base = {
      id: initialItem?.id ?? `cnt-draft-${Date.now()}`,
      title: values.title.trim(),
      summary: values.summary.trim(),
      topic: values.topic,
      depthLevel: values.depthLevel,
      status: mode === 'create' ? 'draft' : values.status,
      createdAt: initialItem?.createdAt ?? stamp.iso,
      createdAtLabel: initialItem?.createdAtLabel ?? stamp.label,
      updatedAt: stamp.iso,
      updatedAtLabel: stamp.label,
      isSampleData: true,
    };

    let savedItem: ContentItem;
    switch (contentType) {
      case 'quran_ref':
        savedItem = { ...base, type: 'quran_ref', payload: { ...values.quran } };
        break;
      case 'hadith':
        savedItem = { ...base, type: 'hadith', payload: { ...values.hadith } };
        break;
      case 'article':
        savedItem = { ...base, type: 'article', payload: { ...values.article } };
        break;
      case 'book':
        savedItem = { ...base, type: 'book', payload: { ...values.book } };
        break;
      case 'lecture':
        savedItem = { ...base, type: 'lecture', payload: { ...values.lecture } };
        break;
    }

    setIsDirty(false);
    onSaveDraft(savedItem);
  };

  const requestExit = (target: 'cancel' | 'change_type') => {
    if (isDirty) {
      setPendingExitAction(target);
    } else if (target === 'change_type' && onChangeType) {
      onChangeType();
    } else {
      onCancel();
    }
  };

  const confirmDiscard = () => {
    const action = pendingExitAction;
    setPendingExitAction(null);
    setIsDirty(false);
    if (action === 'change_type' && onChangeType) {
      onChangeType();
    } else {
      onCancel();
    }
  };

  const titleLabelByType: Record<ContentType, string> = {
    quran_ref: 'عنوان یا موضوع ارجاع',
    hadith: 'عنوان یا عبارت آغازین روایت',
    article: 'عنوان مقاله',
    book: 'عنوان کتاب',
    lecture: 'عنوان سخنرانی یا محتوا',
  };

  const summaryLabelByType: Record<ContentType, string> = {
    quran_ref: 'توضیح کوتاه',
    hadith: 'توضیح کوتاه (برای نمایش در فهرست یکپارچه)',
    article: 'خلاصه مقاله',
    book: 'معرفی کوتاه',
    lecture: 'معرفی کوتاه',
  };

  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Form Header */}
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-zohor-primary">
            {mode === 'create' ? 'ثبت محتوای جدید' : 'ویرایش آزمایشی محتوا'} ·{' '}
            {typeMeta.label}
          </p>
          <h1 className="mt-1 text-[20px] sm:text-[22px] font-semibold tracking-tight text-zohor-text">
            {mode === 'create'
              ? `فرم ${typeMeta.label}`
              : `ویرایش: ${initialItem?.title ?? ''}`}
          </h1>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            {typeMeta.formSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'create' && onChangeType && (
            <button
              type="button"
              onClick={() => requestExit('change_type')}
              className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-secondary transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle hover:text-zohor-text"
            >
              تغییر نوع محتوا
            </button>
          )}
          <button
            type="button"
            onClick={() => requestExit('cancel')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle"
          >
            <ArrowRight className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <span>انصراف و بازگشت</span>
          </button>
        </div>
      </div>

      {/* Validation Summary */}
      {errorCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-[#E8CFC9] bg-[#FAF0ED] px-4 py-3 text-[12.5px] text-[#8E4739]"
        >
          لطفاً فیلدهای الزامی یا دارای خطای زیر را پیش از ذخیره پیش‌نویس تکمیل و اصلاح کنید.
        </div>
      )}

      {/* Special Notice Banner for Quran / Hadith / Media */}
      {contentType === 'quran_ref' && (
        <div className="flex items-start gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle/80 px-4 py-3 text-[12.5px] text-zohor-text">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
          <p>
            در نسخه اولیه ZOHOR متن کامل قرآن ذخیره یا بازنشر نمی‌شود. لطفاً صرفاً اطلاعات شناسایی آیه، توضیح کوتاه موضوعی و در صورت وجود لینک منبع بیرونی معتبر را وارد کنید.
          </p>
        </div>
      )}

      {/* Common Identity Section */}
      <FormSection
        title="۱. اطلاعات پایه و دسته‌بندی علمی"
        description="فیلدهای مشترک برای نمایش در فهرست یکپارچه و اتصال آینده به مدل پژوهشی ZOHOR"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              id="zohor-field-title"
              label={titleLabelByType[contentType]}
              required
              error={errors.title}
            >
              <input
                id="zohor-field-title"
                type="text"
                value={values.title}
                onChange={(e) => updateBase('title', e.target.value)}
                className={fieldInputClass}
                placeholder="عنوان دقیق و خوانا وارد کنید..."
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField
              id="zohor-field-summary"
              label={summaryLabelByType[contentType]}
              required
              error={errors.summary}
            >
              <textarea
                id="zohor-field-summary"
                rows={3}
                value={values.summary}
                onChange={(e) => updateBase('summary', e.target.value)}
                className={fieldTextareaClass}
                placeholder="توضیح مختصر و روشن در یک تا دو جمله..."
              />
            </FormField>
          </div>

          <FormField
            id="zohor-field-topic"
            label={contentType === 'article' ? 'موضوع اصلی' : 'موضوع مرتبط'}
            required
            error={errors.topic}
          >
            <select
              id="zohor-field-topic"
              value={values.topic}
              onChange={(e) => updateBase('topic', e.target.value)}
              className={fieldSelectClass}
            >
              {SCIENTIFIC_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="zohor-field-depth"
            label="سطح محتوا (سطح عمق)"
            hint="مفهومی جدا از نوع محتوا و وضعیت بررسی"
          >
            <select
              id="zohor-field-depth"
              value={values.depthLevel}
              onChange={(e) =>
                updateBase('depthLevel', e.target.value as ContentDepthLevel)
              }
              className={fieldSelectClass}
            >
              {CONTENT_DEPTH_LEVELS.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.label}
                </option>
              ))}
            </select>
          </FormField>

          {mode === 'edit' && (
            <div className="sm:col-span-2">
              <FormField
                id="zohor-field-status"
                label="وضعیت آزمایشی محتوا"
                hint="تغییر وضعیت در این مرحله صرفاً آزمایشی است و به معنای تأیید علمی یا انتشار واقعی نیست."
              >
                <select
                  id="zohor-field-status"
                  value={values.status}
                  onChange={(e) =>
                    updateBase('status', e.target.value as ContentStatus)
                  }
                  className={fieldSelectClass}
                >
                  {CONTENT_STATUSES.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          )}
        </div>
      </FormSection>

      {/* TYPE A: Quran Reference */}
      {contentType === 'quran_ref' && (
        <FormSection
          title="۲. مشخصات ارجاع قرآنی"
          description="ذخیره‌سازی صرفاً اطلاعات شناسایی آیه و ارجاع بیرونی (بدون متن کامل قرآن)"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="zohor-quran-surah"
              label="نام سوره"
              required
              error={errors['quran.surahName']}
            >
              <input
                id="zohor-quran-surah"
                type="text"
                value={values.quran.surahName}
                onChange={(e) => updateQuran('surahName', e.target.value)}
                className={fieldInputClass}
                placeholder="مثال: قصص"
              />
            </FormField>

            <FormField
              id="zohor-quran-ayah"
              label="شماره آیه یا بازه آیات"
              required
              error={errors['quran.ayahRange']}
            >
              <input
                id="zohor-quran-ayah"
                type="text"
                value={values.quran.ayahRange}
                onChange={(e) => updateQuran('ayahRange', e.target.value)}
                className={fieldInputClass}
                placeholder="مثال: ۵ یا ۵ تا ۶"
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField
                id="zohor-quran-url"
                label="لینک منبع بیرونی"
                hint="اختیاری · فقط در صورت داشتن نشانی معتبر منبع بیرونی وارد شود"
                error={errors['quran.externalSourceUrl']}
              >
                <input
                  id="zohor-quran-url"
                  type="url"
                  dir="ltr"
                  value={values.quran.externalSourceUrl}
                  onChange={(e) => updateQuran('externalSourceUrl', e.target.value)}
                  className={`${fieldInputClass} text-left`}
                  placeholder="https://..."
                />
              </FormField>
            </div>

            <div className="sm:col-span-2">
              <FormField id="zohor-quran-note" label="یادداشت داخلی">
                <textarea
                  id="zohor-quran-note"
                  rows={3}
                  value={values.quran.internalNote}
                  onChange={(e) => updateQuran('internalNote', e.target.value)}
                  className={fieldTextareaClass}
                  placeholder="یادداشت تحریریه یا نکات پژوهشی داخلی..."
                />
              </FormField>
            </div>
          </div>
        </FormSection>
      )}

      {/* TYPE B: Hadith */}
      {contentType === 'hadith' && (
        <>
          <FormSection
            title="۲. متن عربی و ترجمه فارسی روایت"
            description="ثبت ساختاریافته متن اصلی و ترجمه فارسی جهت بررسی تحریریه"
          >
            <div className="space-y-4">
              <FormField
                id="zohor-hadith-arabic"
                label="متن عربی"
                required
                error={errors['hadith.arabicText']}
              >
                <textarea
                  id="zohor-hadith-arabic"
                  rows={4}
                  value={values.hadith.arabicText}
                  onChange={(e) => updateHadith('arabicText', e.target.value)}
                  className={fieldTextareaClass}
                  placeholder="متن عربی روایت..."
                />
              </FormField>

              <FormField
                id="zohor-hadith-translation"
                label="ترجمه فارسی"
                required
                error={errors['hadith.persianTranslation']}
              >
                <textarea
                  id="zohor-hadith-translation"
                  rows={4}
                  value={values.hadith.persianTranslation}
                  onChange={(e) =>
                    updateHadith('persianTranslation', e.target.value)
                  }
                  className={fieldTextareaClass}
                  placeholder="ترجمه فارسی روایت..."
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            title="۳. شناسنامه منبع و اطلاعات سند"
            description="مشخصات دقیق کتاب‌شناختی، شماره‌گذاری و سلسله راویان"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField
                id="zohor-hadith-primary-source"
                label="منبع اصلی"
                required
                error={errors['hadith.primarySource']}
              >
                <input
                  id="zohor-hadith-primary-source"
                  type="text"
                  value={values.hadith.primarySource}
                  onChange={(e) => updateHadith('primarySource', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField
                id="zohor-hadith-book"
                label="نام کتاب"
                required
                error={errors['hadith.bookName']}
              >
                <input
                  id="zohor-hadith-book"
                  type="text"
                  value={values.hadith.bookName}
                  onChange={(e) => updateHadith('bookName', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-hadith-author" label="نام مؤلف">
                <input
                  id="zohor-hadith-author"
                  type="text"
                  value={values.hadith.authorName}
                  onChange={(e) => updateHadith('authorName', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-hadith-volume" label="جلد">
                <input
                  id="zohor-hadith-volume"
                  type="text"
                  value={values.hadith.volume}
                  onChange={(e) => updateHadith('volume', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-hadith-page" label="صفحه">
                <input
                  id="zohor-hadith-page"
                  type="text"
                  value={values.hadith.page}
                  onChange={(e) => updateHadith('page', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-hadith-number" label="باب یا شماره حدیث">
                <input
                  id="zohor-hadith-number"
                  type="text"
                  value={values.hadith.chapterOrHadithNumber}
                  onChange={(e) =>
                    updateHadith('chapterOrHadithNumber', e.target.value)
                  }
                  className={fieldInputClass}
                />
              </FormField>

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField id="zohor-hadith-numbering" label="روش شماره‌گذاری">
                  <input
                    id="zohor-hadith-numbering"
                    type="text"
                    value={values.hadith.numberingMethod}
                    onChange={(e) =>
                      updateHadith('numberingMethod', e.target.value)
                    }
                    className={fieldInputClass}
                    placeholder="مثال: شماره‌گذاری چاپ محقق یا چاپ رایج"
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField id="zohor-hadith-narrators" label="راوی یا راویان">
                  <input
                    id="zohor-hadith-narrators"
                    type="text"
                    value={values.hadith.narrators}
                    onChange={(e) => updateHadith('narrators', e.target.value)}
                    className={fieldInputClass}
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField id="zohor-hadith-chain" label="اطلاعات سند">
                  <textarea
                    id="zohor-hadith-chain"
                    rows={3}
                    value={values.hadith.chainInfo}
                    onChange={(e) => updateHadith('chainInfo', e.target.value)}
                    className={fieldTextareaClass}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="۴. ارزیابی علمی (ثبت آزمایشی) و توضیحات تکمیلی"
            description="این فیلدها صرفاً به‌عنوان اطلاعات ثبت‌شونده آزمایشی هستند؛ هیچ ارزیابی خودکار یا تأیید علمی انجام نمی‌شود."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="zohor-hadith-eval"
                label="ارزیابی علمی (آزمایشی)"
                hint="صرفاً فیلد متنی ثبت‌شونده برای آزمون ساختار فرم"
              >
                <input
                  id="zohor-hadith-eval"
                  type="text"
                  value={values.hadith.scholarlyEvaluation}
                  onChange={(e) =>
                    updateHadith('scholarlyEvaluation', e.target.value)
                  }
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-hadith-eval-basis" label="مبنای ارزیابی (آزمایشی)">
                <input
                  id="zohor-hadith-eval-basis"
                  type="text"
                  value={values.hadith.evaluationBasis}
                  onChange={(e) =>
                    updateHadith('evaluationBasis', e.target.value)
                  }
                  className={fieldInputClass}
                />
              </FormField>

              <div className="sm:col-span-2">
                <FormField id="zohor-hadith-related" label="موضوعات مرتبط">
                  <input
                    id="zohor-hadith-related"
                    type="text"
                    value={values.hadith.relatedTopics}
                    onChange={(e) =>
                      updateHadith('relatedTopics', e.target.value)
                    }
                    className={fieldInputClass}
                    placeholder="موضوعات را با ویرگول جدا کنید..."
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField id="zohor-hadith-notes" label="توضیحات تکمیلی">
                  <textarea
                    id="zohor-hadith-notes"
                    rows={3}
                    value={values.hadith.additionalNotes}
                    onChange={(e) =>
                      updateHadith('additionalNotes', e.target.value)
                    }
                    className={fieldTextareaClass}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>
        </>
      )}

      {/* TYPE C: Article & Research */}
      {contentType === 'article' && (
        <>
          <FormSection
            title="۲. متن مقاله و ارجاعات"
            description="بدنه اصلی پژوهش و فهرست منابع استنادی"
          >
            <div className="space-y-4">
              <FormField
                id="zohor-article-body"
                label="متن یا محتوای مقاله"
                required
                error={errors['article.body']}
              >
                <textarea
                  id="zohor-article-body"
                  rows={6}
                  value={values.article.body}
                  onChange={(e) => updateArticle('body', e.target.value)}
                  className={fieldTextareaClass}
                  placeholder="متن مقاله یا مدخل پژوهشی..."
                />
              </FormField>

              <FormField id="zohor-article-refs" label="منابع و ارجاعات">
                <textarea
                  id="zohor-article-refs"
                  rows={3}
                  value={values.article.references}
                  onChange={(e) => updateArticle('references', e.target.value)}
                  className={fieldTextareaClass}
                  placeholder="فهرست منابع و ارجاعات علمی..."
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            title="۳. شناسنامه نگارش و یادداشت داخلی"
            description="اطلاعات نویسنده، زبان، تاریخ و موضوعات مکمل"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                id="zohor-article-author"
                label="نویسنده"
                required
                error={errors['article.author']}
              >
                <input
                  id="zohor-article-author"
                  type="text"
                  value={values.article.author}
                  onChange={(e) => updateArticle('author', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-article-lang" label="زبان">
                <select
                  id="zohor-article-lang"
                  value={values.article.language}
                  onChange={(e) =>
                    updateArticle('language', e.target.value as ContentLanguage)
                  }
                  className={fieldSelectClass}
                >
                  {CONTENT_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="zohor-article-date" label="تاریخ نگارش">
                <input
                  id="zohor-article-date"
                  type="text"
                  value={values.article.writtenDate}
                  onChange={(e) => updateArticle('writtenDate', e.target.value)}
                  className={fieldInputClass}
                  placeholder="مثال: ۱۴۰۵/۰۹/۲۰"
                />
              </FormField>

              <div className="sm:col-span-3">
                <FormField id="zohor-article-related" label="موضوعات مرتبط">
                  <input
                    id="zohor-article-related"
                    type="text"
                    value={values.article.relatedTopics}
                    onChange={(e) =>
                      updateArticle('relatedTopics', e.target.value)
                    }
                    className={fieldInputClass}
                    placeholder="موضوعات مکمل را با ویرگول جدا کنید..."
                  />
                </FormField>
              </div>

              <div className="sm:col-span-3">
                <FormField id="zohor-article-note" label="یادداشت داخلی">
                  <textarea
                    id="zohor-article-note"
                    rows={3}
                    value={values.article.internalNote}
                    onChange={(e) =>
                      updateArticle('internalNote', e.target.value)
                    }
                    className={fieldTextareaClass}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>
        </>
      )}

      {/* TYPE D: Book & Publication Intro */}
      {contentType === 'book' && (
        <>
          <FormSection
            title="۲. شناسنامه کتاب‌شناختی"
            description="مشخصات پدیدآورندگان، ناشر، سال انتشار و شابک"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField
                id="zohor-book-author"
                label="نویسنده"
                required
                error={errors['book.author']}
              >
                <input
                  id="zohor-book-author"
                  type="text"
                  value={values.book.author}
                  onChange={(e) => updateBook('author', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-book-translator" label="مترجم">
                <input
                  id="zohor-book-translator"
                  type="text"
                  value={values.book.translator}
                  onChange={(e) => updateBook('translator', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField
                id="zohor-book-publisher"
                label="ناشر"
                required
                error={errors['book.publisher']}
              >
                <input
                  id="zohor-book-publisher"
                  type="text"
                  value={values.book.publisher}
                  onChange={(e) => updateBook('publisher', e.target.value)}
                  className={fieldInputClass}
                />
              </FormField>

              <FormField id="zohor-book-year" label="سال انتشار">
                <input
                  id="zohor-book-year"
                  type="text"
                  value={values.book.publishYear}
                  onChange={(e) => updateBook('publishYear', e.target.value)}
                  className={fieldInputClass}
                  placeholder="مثال: ۱۴۰۳"
                />
              </FormField>

              <FormField id="zohor-book-lang" label="زبان">
                <select
                  id="zohor-book-lang"
                  value={values.book.language}
                  onChange={(e) =>
                    updateBook('language', e.target.value as ContentLanguage)
                  }
                  className={fieldSelectClass}
                >
                  {CONTENT_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="zohor-book-isbn" label="شابک (در صورت وجود)">
                <input
                  id="zohor-book-isbn"
                  type="text"
                  dir="ltr"
                  value={values.book.isbn}
                  onChange={(e) => updateBook('isbn', e.target.value)}
                  className={`${fieldInputClass} text-left`}
                  placeholder="978-..."
                />
              </FormField>

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField id="zohor-book-related" label="موضوعات مرتبط">
                  <input
                    id="zohor-book-related"
                    type="text"
                    value={values.book.relatedTopics}
                    onChange={(e) => updateBook('relatedTopics', e.target.value)}
                    className={fieldInputClass}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="۳. جلد نمایشی، لینک و حقوق استفاده"
            description="بارگذاری واقعی تصویر جلد در مرحله دوم انجام نمی‌شود."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField
                  id="zohor-book-cover"
                  label="تصویر جلد (به‌صورت نمایشی)"
                  hint="توضیح یا برچسب نمایشی جلد؛ آپلود فایل در مراحل بعدی فعال خواهد شد."
                >
                  <div className="space-y-2.5">
                    <input
                      id="zohor-book-cover"
                      type="text"
                      value={values.book.coverPreviewLabel}
                      onChange={(e) =>
                        updateBook('coverPreviewLabel', e.target.value)
                      }
                      className={fieldInputClass}
                      placeholder="مثال: جلد شومیز چاپ اول (نمایشی)"
                    />
                    <div className="flex items-center gap-3 rounded-lg border border-dashed border-zohor-border-strong bg-zohor-cream-subtle/60 p-3.5 text-[12px] text-zohor-secondary">
                      <BookOpen className="h-5 w-5 shrink-0 text-zohor-primary" strokeWidth={1.6} />
                      <span>
                        {values.book.coverPreviewLabel.trim() ||
                          'جایگاه نمایشی جلد کتاب — بدون بارگذاری فایل در مرحله دوم'}
                      </span>
                    </div>
                  </div>
                </FormField>
              </div>

              <FormField
                id="zohor-book-link"
                label="لینک معرفی یا خرید (در صورت وجود)"
                error={errors['book.externalLink']}
              >
                <input
                  id="zohor-book-link"
                  type="url"
                  dir="ltr"
                  value={values.book.externalLink}
                  onChange={(e) => updateBook('externalLink', e.target.value)}
                  className={`${fieldInputClass} text-left`}
                  placeholder="https://..."
                />
              </FormField>

              <FormField
                id="zohor-book-rights"
                label="وضعیت حقوق استفاده از تصویر و اطلاعات کتاب"
              >
                <select
                  id="zohor-book-rights"
                  value={values.book.rightsStatus}
                  onChange={(e) => updateBook('rightsStatus', e.target.value)}
                  className={fieldSelectClass}
                >
                  {RIGHTS_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          </FormSection>
        </>
      )}

      {/* TYPE E: Lecture & Audio/Video */}
      {contentType === 'lecture' && (
        <FormSection
          title="۲. مشخصات سخنرانی، رسانه و مجوز استفاده"
          description="در مرحله دوم بارگذاری واقعی فایل یا میزبانی رسانه انجام نمی‌شود."
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField
              id="zohor-lecture-speaker"
              label="نام سخنران"
              required
              error={errors['lecture.speakerName']}
            >
              <input
                id="zohor-lecture-speaker"
                type="text"
                value={values.lecture.speakerName}
                onChange={(e) => updateLecture('speakerName', e.target.value)}
                className={fieldInputClass}
              />
            </FormField>

            <FormField
              id="zohor-lecture-date"
              label="تاریخ برگزاری یا انتشار"
            >
              <input
                id="zohor-lecture-date"
                type="text"
                value={values.lecture.eventOrPublishDate}
                onChange={(e) =>
                  updateLecture('eventOrPublishDate', e.target.value)
                }
                className={fieldInputClass}
                placeholder="مثال: ۱۴۰۵/۰۹/۰۵"
              />
            </FormField>

            <FormField id="zohor-lecture-media" label="نوع رسانه">
              <select
                id="zohor-lecture-media"
                value={values.lecture.mediaType}
                onChange={(e) =>
                  updateLecture('mediaType', e.target.value as LectureMediaType)
                }
                className={fieldSelectClass}
              >
                {LECTURE_MEDIA_TYPES.map((media) => (
                  <option key={media} value={media}>
                    {media}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="zohor-lecture-duration"
              label="مدت زمان (در صورت اطلاع)"
            >
              <input
                id="zohor-lecture-duration"
                type="text"
                value={values.lecture.duration}
                onChange={(e) => updateLecture('duration', e.target.value)}
                className={fieldInputClass}
                placeholder="مثال: ۴۵ دقیقه"
              />
            </FormField>

            <FormField id="zohor-lecture-lang" label="زبان">
              <select
                id="zohor-lecture-lang"
                value={values.lecture.language}
                onChange={(e) =>
                  updateLecture('language', e.target.value as ContentLanguage)
                }
                className={fieldSelectClass}
              >
                {CONTENT_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="zohor-lecture-license" label="وضعیت مجوز استفاده">
              <select
                id="zohor-lecture-license"
                value={values.lecture.licenseStatus}
                onChange={(e) => updateLecture('licenseStatus', e.target.value)}
                className={fieldSelectClass}
              >
                {LECTURE_LICENSE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="sm:col-span-2 lg:col-span-3">
              <FormField
                id="zohor-lecture-url"
                label="لینک منبع اصلی"
                hint="نشانی صفحه یا منبع بیرونی (بدون بارگذاری فایل در این مرحله)"
                error={errors['lecture.primarySourceUrl']}
              >
                <input
                  id="zohor-lecture-url"
                  type="url"
                  dir="ltr"
                  value={values.lecture.primarySourceUrl}
                  onChange={(e) =>
                    updateLecture('primarySourceUrl', e.target.value)
                  }
                  className={`${fieldInputClass} text-left`}
                  placeholder="https://..."
                />
              </FormField>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <FormField id="zohor-lecture-notes" label="توضیحات تکمیلی">
                <textarea
                  id="zohor-lecture-notes"
                  rows={3}
                  value={values.lecture.additionalNotes}
                  onChange={(e) =>
                    updateLecture('additionalNotes', e.target.value)
                  }
                  className={fieldTextareaClass}
                />
              </FormField>
            </div>
          </div>
        </FormSection>
      )}

      {/* Sticky-style Clean Action Footer */}
      <div className="zohor-card flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-[12px] text-zohor-secondary">
          ذخیره پیش‌نویس در این مرحله صرفاً در حافظه موقت رابط کاربری انجام می‌شود.
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => requestExit('cancel')}
            className="inline-flex h-9.5 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="inline-flex h-9.5 items-center justify-center gap-2 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>ذخیره پیش‌نویس</span>
          </button>
        </div>
      </div>

      <UnsavedChangesDialog
        open={pendingExitAction !== null}
        onStay={() => setPendingExitAction(null)}
        onDiscard={confirmDiscard}
      />
    </form>
  );
}
