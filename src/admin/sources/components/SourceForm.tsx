import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check } from 'lucide-react';
import {
  createDefaultRights,
  createEmptyArticleDetails,
  createEmptyAudioVideoDetails,
  createEmptyBookDetails,
  createEmptyEncyclopediaDetails,
  createEmptyHistoricalDetails,
  createEmptyManuscriptDetails,
  createEmptyOtherDetails,
  createEmptyThesisDetails,
  createEmptyWebDetails,
  formatPersianTimestamp,
  getSourceDetailGroup,
  isDuplicateSourceId,
  isValidOptionalUrl,
  isValidSourceIdFormat,
  SOURCE_LANGUAGES,
  SOURCE_TYPES,
  SOURCE_VERIFICATION_STATUSES,
  suggestSourceIdFromText,
  THESIS_DEGREE_OPTIONS,
} from '../metadata';
import type {
  ArticleSourceDetails,
  AudioVideoSourceDetails,
  BookSourceDetails,
  EncyclopediaDetails,
  HistoricalDocumentDetails,
  ManuscriptEditionDetails,
  OtherSourceDetails,
  ScientificSource,
  SourceContentLink,
  SourceLanguage,
  SourceRightsInfo,
  SourceType,
  SourceVerificationStatus,
  ThesisSourceDetails,
  WebSourceDetails,
} from '../types';
import { SourceRelations } from './SourceRelations';
import { SourceRightsFields } from './SourceRightsFields';

interface SourceFormProps {
  mode: 'create' | 'edit';
  initialSource?: ScientificSource | null;
  allSources: ScientificSource[];
  onDirtyChange: (isDirty: boolean) => void;
  onSave: (source: ScientificSource) => void;
  onCancel: () => void;
}

interface FormErrors {
  id?: string;
  persianTitle?: string;
  specificPrimary?: string;
  url?: string;
  verificationNote?: string;
}

export function SourceForm({
  mode,
  initialSource,
  allSources,
  onDirtyChange,
  onSave,
  onCancel,
}: SourceFormProps) {
  const [id, setId] = useState(initialSource?.id ?? '');
  const [idManuallyEdited, setIdManuallyEdited] = useState(mode === 'edit');
  const [persianTitle, setPersianTitle] = useState(initialSource?.persianTitle ?? '');
  const [originalTitle, setOriginalTitle] = useState(initialSource?.originalTitle ?? '');
  const [arabicTitle, setArabicTitle] = useState(initialSource?.arabicTitle ?? '');
  const [englishTitle, setEnglishTitle] = useState(initialSource?.englishTitle ?? '');
  const [type, setType] = useState<SourceType>(initialSource?.type ?? 'book');
  const [language, setLanguage] = useState<SourceLanguage>(
    initialSource?.language ?? 'فارسی',
  );
  const [shortDescription, setShortDescription] = useState(
    initialSource?.shortDescription ?? '',
  );
  const [verificationStatus, setVerificationStatus] =
    useState<SourceVerificationStatus>(
      initialSource?.verificationStatus ?? 'initial_entry',
    );
  const [verificationNote, setVerificationNote] = useState(
    initialSource?.verificationNote ?? '',
  );
  const [rights, setRights] = useState<SourceRightsInfo>(
    initialSource?.rights ? { ...initialSource.rights } : createDefaultRights(),
  );
  const [topicIds, setTopicIds] = useState<string[]>(
    initialSource?.topicIds ? [...initialSource.topicIds] : [],
  );
  const [relatedContents, setRelatedContents] = useState<SourceContentLink[]>(
    initialSource?.relatedContents ? [...initialSource.relatedContents] : [],
  );

  const [bookDetails, setBookDetails] = useState<BookSourceDetails>(
    initialSource?.bookDetails
      ? { ...initialSource.bookDetails }
      : createEmptyBookDetails(),
  );
  const [articleDetails, setArticleDetails] = useState<ArticleSourceDetails>(
    initialSource?.articleDetails
      ? { ...initialSource.articleDetails }
      : createEmptyArticleDetails(),
  );
  const [webDetails, setWebDetails] = useState<WebSourceDetails>(
    initialSource?.webDetails
      ? { ...initialSource.webDetails }
      : createEmptyWebDetails(),
  );
  const [audioVideoDetails, setAudioVideoDetails] =
    useState<AudioVideoSourceDetails>(
      initialSource?.audioVideoDetails
        ? { ...initialSource.audioVideoDetails }
        : createEmptyAudioVideoDetails(),
    );
  const [thesisDetails, setThesisDetails] = useState<ThesisSourceDetails>(
    initialSource?.thesisDetails
      ? { ...initialSource.thesisDetails }
      : createEmptyThesisDetails(),
  );
  const [manuscriptDetails, setManuscriptDetails] =
    useState<ManuscriptEditionDetails>(
      initialSource?.manuscriptDetails
        ? { ...initialSource.manuscriptDetails }
        : createEmptyManuscriptDetails(),
    );
  const [encyclopediaDetails, setEncyclopediaDetails] =
    useState<EncyclopediaDetails>(
      initialSource?.encyclopediaDetails
        ? { ...initialSource.encyclopediaDetails }
        : createEmptyEncyclopediaDetails(),
    );
  const [historicalDetails, setHistoricalDetails] =
    useState<HistoricalDocumentDetails>(
      initialSource?.historicalDetails
        ? { ...initialSource.historicalDetails }
        : createEmptyHistoricalDetails(),
    );
  const [otherDetails, setOtherDetails] = useState<OtherSourceDetails>(
    initialSource?.otherDetails
      ? { ...initialSource.otherDetails }
      : createEmptyOtherDetails(),
  );

  const [errors, setErrors] = useState<FormErrors>({});

  const detailGroup = getSourceDetailGroup(type);

  const markDirty = () => {
    onDirtyChange(true);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedId = id.trim().toLowerCase();
    const trimmedTitle = persianTitle.trim();

    if (!trimmedTitle) {
      nextErrors.persianTitle = 'وارد کردن عنوان فارسی منبع الزامی است.';
    }

    if (!trimmedId) {
      nextErrors.id = 'وارد کردن شناسه پایدار منبع (ID) الزامی است.';
    } else if (!isValidSourceIdFormat(trimmedId)) {
      nextErrors.id =
        'شناسه پایدار باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد (مثلاً src-al-kafi).';
    } else if (
      isDuplicateSourceId(
        allSources,
        trimmedId,
        mode === 'edit' ? initialSource?.id : undefined,
      )
    ) {
      nextErrors.id = `شناسه «${trimmedId}» قبلاً برای منبع دیگری ثبت شده است. لطفاً شناسه یکتای دیگری وارد کنید.`;
    }

    // Type-specific required & URL validation
    if (detailGroup === 'book' && !bookDetails.authors.trim()) {
      nextErrors.specificPrimary = 'برای منبع از نوع کتاب، وارد کردن نام مؤلف یا مؤلفان الزامی است.';
    } else if (detailGroup === 'article') {
      if (!articleDetails.authors.trim() || !articleDetails.journalName.trim()) {
        nextErrors.specificPrimary =
          'برای مقاله علمی و پژوهشی، وارد کردن نام نویسنده و نام نشریه الزامی است.';
      }
      if (!isValidOptionalUrl(articleDetails.url)) {
        nextErrors.url = 'نشانی اینترنتی باید با http:// یا https:// آغاز شود.';
      }
    } else if (detailGroup === 'web') {
      if (!webDetails.websiteTitle.trim()) {
        nextErrors.specificPrimary = 'برای منبع اینترنتی، وارد کردن عنوان وب‌سایت الزامی است.';
      }
      if (!isValidOptionalUrl(webDetails.url)) {
        nextErrors.url = 'نشانی اینترنتی باید با http:// یا https:// آغاز شود.';
      }
    } else if (detailGroup === 'audio_video') {
      if (!audioVideoDetails.speakerOrProducer.trim()) {
        nextErrors.specificPrimary =
          'برای منبع صوتی/تصویری، وارد کردن نام سخنران یا تولیدکننده الزامی است.';
      }
      if (!isValidOptionalUrl(audioVideoDetails.accessUrl)) {
        nextErrors.url = 'لینک دسترسی باید با http:// یا https:// آغاز شود.';
      }
    } else if (detailGroup === 'thesis') {
      if (!thesisDetails.author.trim() || !thesisDetails.universityOrInstitution.trim()) {
        nextErrors.specificPrimary =
          'برای پایان‌نامه و رساله، وارد کردن نام پدیدآور و نام دانشگاه یا مؤسسه علمی الزامی است.';
      }
      if (!isValidOptionalUrl(thesisDetails.url)) {
        nextErrors.url = 'نشانی اینترنتی باید با http:// یا https:// آغاز شود.';
      }
    } else if (detailGroup === 'manuscript') {
      if (!manuscriptDetails.repositoryOrLibrary.trim()) {
        nextErrors.specificPrimary =
          'برای نسخه خطی یا چاپی، وارد کردن نام کتابخانه یا مخزن نگهداری الزامی است.';
      }
    } else if (detailGroup === 'encyclopedia') {
      if (!encyclopediaDetails.encyclopediaName.trim()) {
        nextErrors.specificPrimary =
          'برای دانشنامه و فرهنگ‌نامه، وارد کردن نام دانشنامه الزامی است.';
      }
      if (!isValidOptionalUrl(encyclopediaDetails.url)) {
        nextErrors.url = 'نشانی اینترنتی باید با http:// یا https:// آغاز شود.';
      }
    } else if (detailGroup === 'historical') {
      if (!historicalDetails.archiveOrCollection.trim()) {
        nextErrors.specificPrimary =
          'برای سند تاریخی، وارد کردن نام آرشیو یا مجموعه نگهداری الزامی است.';
      }
    } else if (detailGroup === 'other') {
      if (!otherDetails.creatorOrOrigin.trim()) {
        nextErrors.specificPrimary =
          'برای سایر منابع، وارد کردن نام پدیدآور یا مبدأ منبع الزامی است.';
      }
      if (!isValidOptionalUrl(otherDetails.url)) {
        nextErrors.url = 'نشانی اینترنتی باید با http:// یا https:// آغاز شود.';
      }
    }

    if (
      (verificationStatus === 'rejected' ||
        verificationStatus === 'restricted_or_uncertain') &&
      !verificationNote.trim()
    ) {
      nextErrors.verificationNote =
        'برای وضعیت «ردشده» یا «دارای محدودیت یا ابهام»، ثبت توضیح علت الزامی است.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const nowIso = new Date().toISOString();
    const nowLabel = formatPersianTimestamp(new Date());

    const payload: ScientificSource = {
      id: id.trim().toLowerCase(),
      persianTitle: persianTitle.trim(),
      originalTitle: originalTitle.trim() || persianTitle.trim(),
      arabicTitle: arabicTitle.trim(),
      englishTitle: englishTitle.trim(),
      type,
      topicIds,
      relatedContents,
      shortDescription: shortDescription.trim(),
      language,
      verificationStatus,
      verificationNote: verificationNote.trim(),
      rights,
      bookDetails: detailGroup === 'book' ? bookDetails : undefined,
      articleDetails: detailGroup === 'article' ? articleDetails : undefined,
      webDetails: detailGroup === 'web' ? webDetails : undefined,
      audioVideoDetails:
        detailGroup === 'audio_video' ? audioVideoDetails : undefined,
      thesisDetails: detailGroup === 'thesis' ? thesisDetails : undefined,
      manuscriptDetails:
        detailGroup === 'manuscript' ? manuscriptDetails : undefined,
      encyclopediaDetails:
        detailGroup === 'encyclopedia' ? encyclopediaDetails : undefined,
      historicalDetails:
        detailGroup === 'historical' ? historicalDetails : undefined,
      otherDetails: detailGroup === 'other' ? otherDetails : undefined,
      isSampleData: true,
      createdAt: initialSource?.createdAt ?? nowIso,
      createdAtLabel: initialSource?.createdAtLabel ?? nowLabel,
      updatedAt: nowIso,
      updatedAtLabel: nowLabel,
    };

    onDirtyChange(false);
    onSave(payload);
  };

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none';

  return (
    <div data-testid="source-form-view" className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onCancel}
            data-testid="source-form-back-btn"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-primary hover:underline underline-offset-4"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>بازگشت به فهرست منابع</span>
          </button>
          <h1 className="mt-2 text-[20px] sm:text-[23px] font-semibold text-zohor-text leading-snug">
            {mode === 'edit' && initialSource
              ? `ویرایش منبع علمی: ${initialSource.persianTitle}`
              : 'ثبت منبع علمی جدید در کتابخانه ZOHOR'}
          </h1>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            فیلدهای اختصاصی به‌صورت خودکار متناسب با «نوع منبع» تنظیم می‌شوند و ثبت منبع به معنای تأیید علمی آن نیست.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="zohor-card p-5 sm:p-6 space-y-6"
      >
        {/* Section A: General Information */}
        <section className="space-y-4">
          <h2 className="text-[15px] font-semibold text-zohor-text">
            الف) اطلاعات عمومی منبع
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="source-type-select"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                نوع منبع <span className="text-[#A15A4B]">*</span>
              </label>
              <select
                id="source-type-select"
                data-testid="source-form-type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value as SourceType);
                  setErrors((prev) => ({
                    ...prev,
                    specificPrimary: undefined,
                    url: undefined,
                  }));
                  markDirty();
                }}
                className={inputClass}
              >
                {SOURCE_TYPES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="source-language-select"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                زبان منبع
              </label>
              <select
                id="source-language-select"
                data-testid="source-form-language"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value as SourceLanguage);
                  markDirty();
                }}
                className={inputClass}
              >
                {SOURCE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="source-persian-title"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                عنوان فارسی منبع <span className="text-[#A15A4B]">*</span>
              </label>
              <input
                id="source-persian-title"
                data-testid="source-input-persian-title"
                type="text"
                value={persianTitle}
                onChange={(e) => {
                  setPersianTitle(e.target.value);
                  setErrors((prev) => ({ ...prev, persianTitle: undefined }));
                  markDirty();
                }}
                placeholder="مثلاً: الغیبة یا عنوان فارسی مقاله/سخنرانی"
                className={`${inputClass} ${
                  errors.persianTitle ? 'border-[#A15A4B]' : ''
                }`}
              />
              {errors.persianTitle && (
                <p
                  role="alert"
                  data-testid="source-error-persian-title"
                  className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span>{errors.persianTitle}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="source-stable-id"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                شناسه پایدار منبع (ID) <span className="text-[#A15A4B]">*</span>
              </label>
              <input
                id="source-stable-id"
                data-testid="source-input-id"
                type="text"
                dir="ltr"
                readOnly={mode === 'edit'}
                value={id}
                onChange={(e) => {
                  setIdManuallyEdited(true);
                  setId(e.target.value);
                  setErrors((prev) => ({ ...prev, id: undefined }));
                  markDirty();
                }}
                placeholder="src-sample-book-01"
                className={`mt-1.5 h-10 w-full rounded-lg border px-3 text-left font-mono text-[12.5px] focus:outline-none ${
                  mode === 'edit'
                    ? 'border-zohor-border bg-zohor-cream-subtle/60 text-zohor-secondary cursor-not-allowed'
                    : errors.id
                      ? 'border-[#A15A4B] bg-zohor-surface text-zohor-text'
                      : 'border-zohor-border bg-zohor-surface text-zohor-text focus:border-zohor-primary'
                }`}
              />
              {errors.id && (
                <p
                  role="alert"
                  data-testid="source-error-id"
                  className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span>{errors.id}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="source-original-title"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                عنوان اصلی منبع
              </label>
              <input
                id="source-original-title"
                data-testid="source-input-original-title"
                type="text"
                value={originalTitle}
                onChange={(e) => {
                  setOriginalTitle(e.target.value);
                  markDirty();
                }}
                placeholder="عنوان منبع به زبان اصلی اثر"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="source-arabic-title"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                عنوان عربی (در صورت وجود)
              </label>
              <input
                id="source-arabic-title"
                data-testid="source-input-arabic-title"
                type="text"
                value={arabicTitle}
                onChange={(e) => {
                  setArabicTitle(e.target.value);
                  markDirty();
                }}
                placeholder="العنوان العربي للمصدر"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="source-english-title"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                عنوان انگلیسی (در صورت وجود)
              </label>
              <input
                id="source-english-title"
                data-testid="source-input-english-title"
                type="text"
                dir="ltr"
                value={englishTitle}
                onChange={(e) => {
                  const next = e.target.value;
                  setEnglishTitle(next);
                  if (mode === 'create' && !idManuallyEdited) {
                    const suggested = suggestSourceIdFromText(next);
                    if (suggested) setId(suggested);
                  }
                  markDirty();
                }}
                placeholder="Original or translated English title"
                className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[13px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="source-short-desc"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                توضیح و معرفی کوتاه منبع
              </label>
              <textarea
                id="source-short-desc"
                data-testid="source-input-description"
                rows={3}
                value={shortDescription}
                onChange={(e) => {
                  setShortDescription(e.target.value);
                  markDirty();
                }}
                placeholder="معرفی کوتاه، جایگاه کتاب‌شناختی و حدود کاربرد این منبع..."
                className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-6 text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Section B: Type-Specific Fields (Only Relevant Group Shown) */}
        <section
          data-testid={`source-specific-fields-${detailGroup}`}
          className="space-y-4 border-t border-zohor-border pt-5"
        >
          <div>
            <h2 className="text-[15px] font-semibold text-zohor-text">
              ب) مشخصات اختصاصی — {SOURCE_TYPES.find((t) => t.id === type)?.label}
            </h2>
            <p className="mt-1 text-[12px] text-zohor-secondary">
              فقط فیلدهای مرتبط با نوع منبع انتخاب‌شده نمایش داده می‌شوند.
            </p>
          </div>

          {errors.specificPrimary && (
            <p
              role="alert"
              data-testid="source-error-specific"
              className="flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-2 text-[12px] text-[#A15A4B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span>{errors.specificPrimary}</span>
            </p>
          )}

          {errors.url && (
            <p
              role="alert"
              data-testid="source-error-url"
              className="flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3 py-2 text-[12px] text-[#A15A4B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span>{errors.url}</span>
            </p>
          )}

          {detailGroup === 'book' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نام مؤلف یا مؤلفان <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="book-input-authors"
                  value={bookDetails.authors}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, authors: e.target.value });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  placeholder="نام مؤلف یا مؤلفان کتاب"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مترجم
                </label>
                <input
                  type="text"
                  value={bookDetails.translator}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, translator: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مصحح یا محقق
                </label>
                <input
                  type="text"
                  value={bookDetails.editorOrResearcher}
                  onChange={(e) => {
                    setBookDetails({
                      ...bookDetails,
                      editorOrResearcher: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  ناشر
                </label>
                <input
                  type="text"
                  data-testid="book-input-publisher"
                  value={bookDetails.publisher}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, publisher: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  محل انتشار
                </label>
                <input
                  type="text"
                  value={bookDetails.publishPlace}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, publishPlace: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  سال انتشار
                </label>
                <input
                  type="text"
                  value={bookDetails.publishYear}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, publishYear: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شماره چاپ
                </label>
                <input
                  type="text"
                  value={bookDetails.editionNumber}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, editionNumber: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تعداد جلد
                </label>
                <input
                  type="text"
                  value={bookDetails.volumeCount}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, volumeCount: e.target.value });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شابک (ISBN در صورت وجود)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={bookDetails.isbn}
                  onChange={(e) => {
                    setBookDetails({ ...bookDetails, isbn: e.target.value });
                    markDirty();
                  }}
                  placeholder="978-..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'article' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  عنوان مقاله
                </label>
                <input
                  type="text"
                  data-testid="article-input-title"
                  value={articleDetails.articleTitle}
                  onChange={(e) => {
                    setArticleDetails({
                      ...articleDetails,
                      articleTitle: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نویسنده یا نویسندگان <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="article-input-authors"
                  value={articleDetails.authors}
                  onChange={(e) => {
                    setArticleDetails({ ...articleDetails, authors: e.target.value });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نام نشریه <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="article-input-journal"
                  value={articleDetails.journalName}
                  onChange={(e) => {
                    setArticleDetails({
                      ...articleDetails,
                      journalName: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شماره و دوره
                </label>
                <input
                  type="text"
                  value={articleDetails.volumeAndIssue}
                  onChange={(e) => {
                    setArticleDetails({
                      ...articleDetails,
                      volumeAndIssue: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  سال انتشار
                </label>
                <input
                  type="text"
                  value={articleDetails.publishYear}
                  onChange={(e) => {
                    setArticleDetails({
                      ...articleDetails,
                      publishYear: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شماره صفحات
                </label>
                <input
                  type="text"
                  value={articleDetails.pageNumbers}
                  onChange={(e) => {
                    setArticleDetails({
                      ...articleDetails,
                      pageNumbers: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  DOI (در صورت وجود)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={articleDetails.doi}
                  onChange={(e) => {
                    setArticleDetails({ ...articleDetails, doi: e.target.value });
                    markDirty();
                  }}
                  placeholder="10.xxxx/..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نشانی اینترنتی (اختیاری)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={articleDetails.url}
                  onChange={(e) => {
                    setArticleDetails({ ...articleDetails, url: e.target.value });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'web' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  عنوان وب‌سایت <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="web-input-title"
                  value={webDetails.websiteTitle}
                  onChange={(e) => {
                    setWebDetails({ ...webDetails, websiteTitle: e.target.value });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نام سازمان یا ناشر
                </label>
                <input
                  type="text"
                  data-testid="web-input-org"
                  value={webDetails.organizationOrPublisher}
                  onChange={(e) => {
                    setWebDetails({
                      ...webDetails,
                      organizationOrPublisher: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نشانی اینترنتی
                </label>
                <input
                  type="url"
                  dir="ltr"
                  data-testid="web-input-url"
                  value={webDetails.url}
                  onChange={(e) => {
                    setWebDetails({ ...webDetails, url: e.target.value });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://example.org/..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تاریخ انتشار (در صورت وجود)
                </label>
                <input
                  type="text"
                  value={webDetails.publishDate}
                  onChange={(e) => {
                    setWebDetails({ ...webDetails, publishDate: e.target.value });
                    markDirty();
                  }}
                  placeholder="مثلاً: ۱۴۰۴/۰۷/۱۵"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تاریخ آخرین دسترسی
                </label>
                <input
                  type="text"
                  value={webDetails.lastAccessedDate}
                  onChange={(e) => {
                    setWebDetails({
                      ...webDetails,
                      lastAccessedDate: e.target.value,
                    });
                    markDirty();
                  }}
                  placeholder="مثلاً: ۱۴۰۵/۰۹/۲۲"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  توضیح درباره اعتبار و نوع منبع
                </label>
                <textarea
                  rows={2}
                  value={webDetails.credibilityAndTypeNote}
                  onChange={(e) => {
                    setWebDetails({
                      ...webDetails,
                      credibilityAndTypeNote: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'audio_video' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  عنوان اثر
                </label>
                <input
                  type="text"
                  data-testid="av-input-title"
                  value={audioVideoDetails.workTitle}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      workTitle: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نام سخنران یا تولیدکننده <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="av-input-speaker"
                  value={audioVideoDetails.speakerOrProducer}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      speakerOrProducer: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تاریخ انتشار یا ضبط
                </label>
                <input
                  type="text"
                  value={audioVideoDetails.recordOrPublishDate}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      recordOrPublishDate: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مدت زمان (در صورت وجود)
                </label>
                <input
                  type="text"
                  value={audioVideoDetails.duration}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      duration: e.target.value,
                    });
                    markDirty();
                  }}
                  placeholder="مثلاً: ۴۸ دقیقه"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  منبع اصلی
                </label>
                <input
                  type="text"
                  value={audioVideoDetails.primaryOrigin}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      primaryOrigin: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  لینک دسترسی
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={audioVideoDetails.accessUrl}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      accessUrl: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  توضیحات و مجوز استفاده رسانه
                </label>
                <textarea
                  rows={2}
                  value={audioVideoDetails.licenseAndNotes}
                  onChange={(e) => {
                    setAudioVideoDetails({
                      ...audioVideoDetails,
                      licenseAndNotes: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'thesis' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  پدیدآور (دانشجو / پژوهشگر) <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="thesis-input-author"
                  value={thesisDetails.author}
                  onChange={(e) => {
                    setThesisDetails({ ...thesisDetails, author: e.target.value });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  استاد راهنما
                </label>
                <input
                  type="text"
                  value={thesisDetails.supervisor}
                  onChange={(e) => {
                    setThesisDetails({
                      ...thesisDetails,
                      supervisor: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مقطع علمی
                </label>
                <select
                  value={thesisDetails.degreeLevel}
                  onChange={(e) => {
                    setThesisDetails({
                      ...thesisDetails,
                      degreeLevel: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                >
                  {THESIS_DEGREE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  دانشگاه یا مؤسسه علمی <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  data-testid="thesis-input-university"
                  value={thesisDetails.universityOrInstitution}
                  onChange={(e) => {
                    setThesisDetails({
                      ...thesisDetails,
                      universityOrInstitution: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  سال دفاع
                </label>
                <input
                  type="text"
                  value={thesisDetails.defenseYear}
                  onChange={(e) => {
                    setThesisDetails({
                      ...thesisDetails,
                      defenseYear: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نشانی اینترنتی (اختیاری)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={thesisDetails.url}
                  onChange={(e) => {
                    setThesisDetails({ ...thesisDetails, url: e.target.value });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'manuscript' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مؤلف اثر
                </label>
                <input
                  type="text"
                  value={manuscriptDetails.author}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      author: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  کاتب یا مصحح
                </label>
                <input
                  type="text"
                  value={manuscriptDetails.scribeOrEditor}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      scribeOrEditor: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  کتابخانه یا مخزن نگهداری <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  value={manuscriptDetails.repositoryOrLibrary}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      repositoryOrLibrary: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شماره نسخه / فهرست
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={manuscriptDetails.catalogNumber}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      catalogNumber: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  دوره یا تاریخ کتابت/چاپ
                </label>
                <input
                  type="text"
                  value={manuscriptDetails.eraOrDate}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      eraOrDate: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  ملاحظات نسخه‌شناسی
                </label>
                <textarea
                  rows={2}
                  value={manuscriptDetails.editionNote}
                  onChange={(e) => {
                    setManuscriptDetails({
                      ...manuscriptDetails,
                      editionNote: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'encyclopedia' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نام دانشنامه یا فرهنگ‌نامه <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  value={encyclopediaDetails.encyclopediaName}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      encyclopediaName: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نویسنده مدخل یا سرویراستار
                </label>
                <input
                  type="text"
                  value={encyclopediaDetails.entryAuthorOrEditor}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      entryAuthorOrEditor: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شماره جلد
                </label>
                <input
                  type="text"
                  value={encyclopediaDetails.volumeNumber}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      volumeNumber: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  ناشر
                </label>
                <input
                  type="text"
                  value={encyclopediaDetails.publisher}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      publisher: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  سال انتشار
                </label>
                <input
                  type="text"
                  value={encyclopediaDetails.publishYear}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      publishYear: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نشانی اینترنتی (اختیاری)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={encyclopediaDetails.url}
                  onChange={(e) => {
                    setEncyclopediaDetails({
                      ...encyclopediaDetails,
                      url: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'historical' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  مبدأ یا صادرکننده سند
                </label>
                <input
                  type="text"
                  value={historicalDetails.documentOrigin}
                  onChange={(e) => {
                    setHistoricalDetails({
                      ...historicalDetails,
                      documentOrigin: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  آرشیو یا مجموعه نگهداری <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  value={historicalDetails.archiveOrCollection}
                  onChange={(e) => {
                    setHistoricalDetails({
                      ...historicalDetails,
                      archiveOrCollection: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تاریخ سند
                </label>
                <input
                  type="text"
                  value={historicalDetails.documentDate}
                  onChange={(e) => {
                    setHistoricalDetails({
                      ...historicalDetails,
                      documentDate: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  کد سند
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={historicalDetails.documentCode}
                  onChange={(e) => {
                    setHistoricalDetails({
                      ...historicalDetails,
                      documentCode: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  ملاحظات اصالت و نگهداری
                </label>
                <textarea
                  rows={2}
                  value={historicalDetails.preservationNote}
                  onChange={(e) => {
                    setHistoricalDetails({
                      ...historicalDetails,
                      preservationNote: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {detailGroup === 'other' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  پدیدآور یا مبدأ منبع <span className="text-[#A15A4B]">*</span>
                </label>
                <input
                  type="text"
                  value={otherDetails.creatorOrOrigin}
                  onChange={(e) => {
                    setOtherDetails({
                      ...otherDetails,
                      creatorOrOrigin: e.target.value,
                    });
                    setErrors((prev) => ({ ...prev, specificPrimary: undefined }));
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  شناسه یا کد ارجاع
                </label>
                <input
                  type="text"
                  value={otherDetails.identifierOrReference}
                  onChange={(e) => {
                    setOtherDetails({
                      ...otherDetails,
                      identifierOrReference: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  تاریخ انتشار یا تولید
                </label>
                <input
                  type="text"
                  value={otherDetails.publishOrCreationDate}
                  onChange={(e) => {
                    setOtherDetails({
                      ...otherDetails,
                      publishOrCreationDate: e.target.value,
                    });
                    markDirty();
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  نشانی اینترنتی (اختیاری)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={otherDetails.url}
                  onChange={(e) => {
                    setOtherDetails({ ...otherDetails, url: e.target.value });
                    setErrors((prev) => ({ ...prev, url: undefined }));
                    markDirty();
                  }}
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium text-zohor-text">
                  توضیحات تکمیلی
                </label>
                <textarea
                  rows={2}
                  value={otherDetails.additionalNote}
                  onChange={(e) => {
                    setOtherDetails({
                      ...otherDetails,
                      additionalNote: e.target.value,
                    });
                    markDirty();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* Section C: Independent Scholarly Verification */}
        <section className="space-y-4 border-t border-zohor-border pt-5">
          <div>
            <h2 className="text-[15px] font-semibold text-zohor-text">
              ج) وضعیت ثبت و اعتبارسنجی علمی منبع
            </h2>
            <p className="mt-1 text-[12px] text-zohor-secondary">
              ثبت منبع به معنای تأیید علمی آن نیست و این وضعیت از وضعیت انتشار یا ارزیابی علمی محتواهای متصل مستقل است.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="source-verification-status"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                وضعیت بررسی منبع
              </label>
              <select
                id="source-verification-status"
                data-testid="source-form-verification-status"
                value={verificationStatus}
                onChange={(e) => {
                  setVerificationStatus(
                    e.target.value as SourceVerificationStatus,
                  );
                  setErrors((prev) => ({ ...prev, verificationNote: undefined }));
                  markDirty();
                }}
                className={inputClass}
              >
                {SOURCE_VERIFICATION_STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="source-verification-note"
                className="block text-[12.5px] font-medium text-zohor-text"
              >
                توضیح علت تأیید، رد یا محدودیت
              </label>
              <textarea
                id="source-verification-note"
                data-testid="source-input-verification-note"
                rows={2}
                value={verificationNote}
                onChange={(e) => {
                  setVerificationNote(e.target.value);
                  setErrors((prev) => ({ ...prev, verificationNote: undefined }));
                  markDirty();
                }}
                placeholder="مستندسازی دلیل وضعیت فعلی بررسی علمی..."
                className={`mt-1.5 w-full rounded-lg border bg-zohor-surface p-2.5 text-[12.5px] leading-6 text-zohor-text focus:outline-none ${
                  errors.verificationNote
                    ? 'border-[#A15A4B]'
                    : 'border-zohor-border focus:border-zohor-primary'
                }`}
              />
              {errors.verificationNote && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span>{errors.verificationNote}</span>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section D: Rights & Licensing */}
        <SourceRightsFields
          value={rights}
          onChange={(next) => {
            setRights(next);
            markDirty();
          }}
        />

        {/* Section E: Relations with Phase 5 Topics & Sample Content */}
        <SourceRelations
          mode="edit"
          topicIds={topicIds}
          relatedContents={relatedContents}
          onChangeTopicIds={(next) => {
            setTopicIds(next);
            markDirty();
          }}
          onChangeRelatedContents={(next) => {
            setRelatedContents(next);
            markDirty();
          }}
        />

        {/* Submit / Cancel Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zohor-border pt-5">
          <button
            type="button"
            onClick={onCancel}
            data-testid="source-form-cancel"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-5 text-[13px] font-medium text-zohor-text whitespace-nowrap hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="submit"
            data-testid="source-form-submit"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white whitespace-nowrap hover:bg-zohor-primary-hover"
          >
            <Check className="h-4 w-4" strokeWidth={2} />
            <span>
              {mode === 'edit' ? 'ذخیره تغییرات منبع' : 'ثبت موقت منبع علمی'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
