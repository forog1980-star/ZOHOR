import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import {
  buildTopicTree,
  flattenTopicTree,
  getDescendantIds,
  getNextDisplayOrder,
  isDuplicateTopicId,
  isValidTopicIdFormat,
  isValidTopicSlugFormat,
  suggestTopicIdFromText,
  TOPIC_STATUSES,
  wouldCreateCycle,
} from '../metadata';
import type {
  ScientificTopic,
  TopicFormValues,
  TopicRelatedSampleContent,
  TopicStatus,
} from '../types';

interface TopicFormProps {
  mode: 'create' | 'edit';
  initialParentId: string | null;
  initialTopic?: ScientificTopic | null;
  allTopics: ScientificTopic[];
  relatedContent: TopicRelatedSampleContent[];
  onDirtyChange: (isDirty: boolean) => void;
  onSubmit: (values: TopicFormValues) => void;
  onCancel: () => void;
}

interface FormErrors {
  persianTitle?: string;
  id?: string;
  parentId?: string;
  slug?: string;
  displayOrder?: string;
}

export function TopicForm({
  mode,
  initialParentId,
  initialTopic,
  allTopics,
  relatedContent,
  onDirtyChange,
  onSubmit,
  onCancel,
}: TopicFormProps) {
  const defaultValues = useMemo<TopicFormValues>(() => {
    if (mode === 'edit' && initialTopic) {
      return {
        id: initialTopic.id,
        persianTitle: initialTopic.persianTitle,
        englishTitle: initialTopic.englishTitle,
        arabicTitle: initialTopic.arabicTitle,
        slug: initialTopic.slug,
        description: initialTopic.description,
        parentId: initialTopic.parentId,
        displayOrder: initialTopic.displayOrder,
        status: initialTopic.status,
      };
    }

    return {
      id: '',
      persianTitle: '',
      englishTitle: '',
      arabicTitle: '',
      slug: '',
      description: '',
      parentId: initialParentId,
      displayOrder: getNextDisplayOrder(allTopics, initialParentId),
      status: 'active',
    };
  }, [mode, initialTopic, initialParentId, allTopics]);

  const [values, setValues] = useState<TopicFormValues>(defaultValues);
  const [idManuallyEdited, setIdManuallyEdited] = useState(mode === 'edit');
  const [errors, setErrors] = useState<FormErrors>({});

  const flattenedTree = useMemo(() => {
    const tree = buildTopicTree(allTopics, relatedContent);
    return flattenTopicTree(tree, allTopics);
  }, [allTopics, relatedContent]);

  const blockedParentIds = useMemo(() => {
    if (mode !== 'edit' || !initialTopic) return new Set<string>();
    const descendants = getDescendantIds(allTopics, initialTopic.id);
    descendants.add(initialTopic.id);
    return descendants;
  }, [mode, initialTopic, allTopics]);

  const parentTopicTitle = useMemo(() => {
    if (!initialParentId) return null;
    return allTopics.find((item) => item.id === initialParentId)?.persianTitle ?? null;
  }, [allTopics, initialParentId]);

  const updateField = <K extends keyof TopicFormValues>(
    field: K,
    nextValue: TopicFormValues[K],
  ) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextValue };
      const dirty =
        updated.id !== defaultValues.id ||
        updated.persianTitle !== defaultValues.persianTitle ||
        updated.englishTitle !== defaultValues.englishTitle ||
        updated.arabicTitle !== defaultValues.arabicTitle ||
        updated.slug !== defaultValues.slug ||
        updated.description !== defaultValues.description ||
        updated.parentId !== defaultValues.parentId ||
        updated.displayOrder !== defaultValues.displayOrder ||
        updated.status !== defaultValues.status;
      onDirtyChange(dirty);
      return updated;
    });
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleEnglishOrSlugChange = (
    field: 'englishTitle' | 'slug',
    nextValue: string,
  ) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (mode === 'create' && !idManuallyEdited) {
        const suggestion = suggestTopicIdFromText(nextValue);
        if (suggestion) {
          updated.id = suggestion;
        }
      }
      onDirtyChange(true);
      return updated;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined, id: undefined }));
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = values.persianTitle.trim();
    const trimmedId = values.id.trim().toLowerCase();

    if (!trimmedTitle) {
      nextErrors.persianTitle = 'وارد کردن عنوان فارسی موضوع الزامی است.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.persianTitle = 'عنوان فارسی موضوع باید حداقل ۲ نویسه باشد.';
    }

    if (!trimmedId) {
      nextErrors.id = 'وارد کردن شناسه یکتای موضوع (ID) الزامی است.';
    } else if (!isValidTopicIdFormat(trimmedId)) {
      nextErrors.id =
        'شناسه یکتا باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد (مثلاً topic-mahdi-ethics).';
    } else if (
      isDuplicateTopicId(
        allTopics,
        trimmedId,
        mode === 'edit' ? initialTopic?.id : undefined,
      )
    ) {
      nextErrors.id = `شناسه «${trimmedId}» قبلاً برای موضوع دیگری ثبت شده است. لطفاً شناسه یکتای دیگری وارد کنید.`;
    }

    if (mode === 'edit' && initialTopic) {
      if (wouldCreateCycle(allTopics, initialTopic.id, values.parentId)) {
        nextErrors.parentId =
          'انتخاب خود موضوع یا زیرشاخه‌های آن به‌عنوان والد مجاز نیست زیرا باعث ایجاد چرخه در درخت می‌شود.';
      }
    }

    if (!isValidTopicSlugFormat(values.slug)) {
      nextErrors.slug =
        'نامک (Slug) باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد.';
    }

    if (!Number.isInteger(values.displayOrder) || values.displayOrder < 1) {
      nextErrors.displayOrder = 'ترتیب نمایش باید عدد صحیح بزرگ‌تر یا مساوی ۱ باشد.';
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

    onSubmit({
      ...values,
      id: values.id.trim().toLowerCase(),
      persianTitle: values.persianTitle.trim(),
      englishTitle: values.englishTitle.trim(),
      arabicTitle: values.arabicTitle.trim(),
      slug: values.slug.trim().toLowerCase(),
      description: values.description.trim(),
    });
  };

  const formHeading =
    mode === 'edit' && initialTopic
      ? `ویرایش موضوع «${initialTopic.persianTitle}»`
      : parentTopicTitle
        ? `افزودن زیرموضوع برای «${parentTopicTitle}»`
        : 'افزودن موضوع اصلی جدید';

  return (
    <section
      aria-label={formHeading}
      data-testid="topic-form-panel"
      className="zohor-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zohor-border bg-zohor-cream-subtle/50 px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-[15.5px] font-semibold text-zohor-text">
            {formHeading}
          </h2>
          <p className="mt-0.5 text-[12px] text-zohor-secondary">
            {mode === 'edit'
              ? 'ویرایش روی همان رکورد موجود اعمال می‌شود و رکورد تکراری ایجاد نمی‌گردد.'
              : 'موضوع جدید به‌صورت آزمایشی در حافظه موقت رابط کاربری ثبت می‌شود.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="بستن فرم موضوع"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream hover:text-zohor-text"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
        {/* Persian Title */}
        <div>
          <label
            htmlFor="topic-persian-title"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            عنوان فارسی موضوع <span className="text-[#A15A4B]">*</span>
          </label>
          <input
            id="topic-persian-title"
            data-testid="topic-input-persian-title"
            type="text"
            value={values.persianTitle}
            onChange={(event) => updateField('persianTitle', event.target.value)}
            placeholder="مثلاً: اخلاق انتظار در عصر غیبت"
            className={`mt-1.5 h-10 w-full rounded-lg border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 focus:outline-none ${
              errors.persianTitle
                ? 'border-[#A15A4B] focus:border-[#A15A4B]'
                : 'border-zohor-border focus:border-zohor-primary'
            }`}
          />
          {errors.persianTitle && (
            <p
              role="alert"
              data-testid="topic-error-persian-title"
              className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{errors.persianTitle}</span>
            </p>
          )}
        </div>

        {/* Stable Unique ID */}
        <div>
          <label
            htmlFor="topic-stable-id"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            شناسه یکتای پایدار (ID) <span className="text-[#A15A4B]">*</span>
          </label>
          <input
            id="topic-stable-id"
            data-testid="topic-input-id"
            type="text"
            dir="ltr"
            value={values.id}
            readOnly={mode === 'edit'}
            onChange={(event) => {
              setIdManuallyEdited(true);
              updateField('id', event.target.value);
            }}
            placeholder="topic-ethics-of-waiting"
            className={`mt-1.5 h-10 w-full rounded-lg border px-3 text-left font-mono text-[12.5px] focus:outline-none ${
              mode === 'edit'
                ? 'border-zohor-border bg-zohor-cream-subtle/60 text-zohor-secondary cursor-not-allowed'
                : errors.id
                  ? 'border-[#A15A4B] bg-zohor-surface text-zohor-text focus:border-[#A15A4B]'
                  : 'border-zohor-border bg-zohor-surface text-zohor-text focus:border-zohor-primary'
            }`}
          />
          <p className="mt-1 text-[11.5px] text-zohor-secondary">
            {mode === 'edit'
              ? 'شناسه یکتا پس از ایجاد برای حفظ پایداری ارجاعات علمی ثابت می‌ماند.'
              : 'حروف کوچک انگلیسی، عدد و خط تیره (مثلاً topic-minor-occultation). شناسه تکراری مجاز نیست.'}
          </p>
          {errors.id && (
            <p
              role="alert"
              data-testid="topic-error-id"
              className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{errors.id}</span>
            </p>
          )}
        </div>

        {/* Parent Topic Selector with Cycle Prevention */}
        <div>
          <label
            htmlFor="topic-parent-id"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            موضوع والد (Parent)
          </label>
          <select
            id="topic-parent-id"
            data-testid="topic-select-parent"
            value={values.parentId ?? ''}
            onChange={(event) => {
              const nextParent = event.target.value || null;
              updateField('parentId', nextParent);
              if (mode === 'create') {
                updateField('displayOrder', getNextDisplayOrder(allTopics, nextParent));
              }
            }}
            className={`mt-1.5 h-10 w-full rounded-lg border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:outline-none ${
              errors.parentId
                ? 'border-[#A15A4B] focus:border-[#A15A4B]'
                : 'border-zohor-border focus:border-zohor-primary'
            }`}
          >
            <option value="">موضوع اصلی (بدون والد — ریشه درخت)</option>
            {flattenedTree.map((option) => {
              const isBlocked = blockedParentIds.has(option.id);
              return (
                <option
                  key={option.id}
                  value={option.id}
                  disabled={isBlocked}
                >
                  {option.pathLabel}
                  {isBlocked ? ' (غیرمجاز — ایجاد چرخه)' : ''}
                </option>
              );
            })}
          </select>
          {mode === 'edit' && (
            <p className="mt-1 text-[11.5px] text-zohor-secondary">
              برای جلوگیری از ایجاد چرخه در سلسله‌مراتب، خود موضوع و تمام زیرشاخه‌های آن به‌عنوان والد مسدود شده‌اند.
            </p>
          )}
          {errors.parentId && (
            <p
              role="alert"
              data-testid="topic-error-parent"
              className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#A15A4B]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{errors.parentId}</span>
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="topic-description"
            className="block text-[12.5px] font-medium text-zohor-text"
          >
            توضیح کوتاه موضوع
          </label>
          <textarea
            id="topic-description"
            data-testid="topic-input-description"
            rows={3}
            value={values.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="شرح کوتاه قلمرو علمی این موضوع و مرز تفکیک آن از سایر شاخه‌ها..."
            className="mt-1.5 w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] leading-6 text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
          />
        </div>

        {/* Display Order & Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="topic-display-order"
              className="block text-[12.5px] font-medium text-zohor-text"
            >
              ترتیب نمایش
            </label>
            <input
              id="topic-display-order"
              data-testid="topic-input-order"
              type="number"
              min={1}
              step={1}
              value={values.displayOrder}
              onChange={(event) =>
                updateField(
                  'displayOrder',
                  Number.parseInt(event.target.value, 10) || 1,
                )
              }
              className="zohor-numerals mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
            {errors.displayOrder && (
              <p role="alert" className="mt-1 text-[11.5px] text-[#A15A4B]">
                {errors.displayOrder}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="topic-status"
              className="block text-[12.5px] font-medium text-zohor-text"
            >
              وضعیت موضوع
            </label>
            <select
              id="topic-status"
              data-testid="topic-select-status"
              value={values.status}
              onChange={(event) =>
                updateField('status', event.target.value as TopicStatus)
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {TOPIC_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Future Multilingual & Slug Fields */}
        <div className="border-t border-zohor-border pt-4 space-y-3">
          <div className="text-[12px] font-semibold text-zohor-secondary">
            فیلدهای اختیاری آماده برای توسعه چندزبانه و نشانی (Slug)
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="topic-english-title"
                className="block text-[12px] font-medium text-zohor-text"
              >
                عنوان انگلیسی (اختیاری)
              </label>
              <input
                id="topic-english-title"
                data-testid="topic-input-english-title"
                type="text"
                dir="ltr"
                value={values.englishTitle}
                onChange={(event) =>
                  handleEnglishOrSlugChange('englishTitle', event.target.value)
                }
                placeholder="e.g. Ethics of Waiting"
                className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-left text-[12.5px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="topic-arabic-title"
                className="block text-[12px] font-medium text-zohor-text"
              >
                عنوان عربی (اختیاری)
              </label>
              <input
                id="topic-arabic-title"
                data-testid="topic-input-arabic-title"
                type="text"
                value={values.arabicTitle}
                onChange={(event) => updateField('arabicTitle', event.target.value)}
                placeholder="مثلاً: أخلاق الانتظار"
                className="mt-1 h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text placeholder:text-zohor-secondary/70 focus:border-zohor-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="topic-slug"
              className="block text-[12px] font-medium text-zohor-text"
            >
              نامک نشانی / Slug (اختیاری)
            </label>
            <input
              id="topic-slug"
              data-testid="topic-input-slug"
              type="text"
              dir="ltr"
              value={values.slug}
              onChange={(event) =>
                handleEnglishOrSlugChange('slug', event.target.value)
              }
              placeholder="ethics-of-waiting"
              className={`mt-1 h-9 w-full rounded-lg border bg-zohor-surface px-3 text-left font-mono text-[12.5px] text-zohor-text placeholder:text-zohor-secondary/70 focus:outline-none ${
                errors.slug
                  ? 'border-[#A15A4B] focus:border-[#A15A4B]'
                  : 'border-zohor-border focus:border-zohor-primary'
              }`}
            />
            {errors.slug && (
              <p role="alert" className="mt-1 text-[11.5px] text-[#A15A4B]">
                {errors.slug}
              </p>
            )}
          </div>
        </div>

        {/* Submit & Cancel */}
        <div className="flex items-center justify-end gap-2.5 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            data-testid="topic-form-cancel"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="submit"
            data-testid="topic-form-submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-zohor-primary-hover"
          >
            <Check className="h-4 w-4" strokeWidth={2} />
            <span>{mode === 'edit' ? 'ذخیره تغییرات موضوع' : 'ثبت موقت موضوع'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
