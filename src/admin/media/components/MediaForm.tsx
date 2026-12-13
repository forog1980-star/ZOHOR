import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Save, Upload } from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { getSelectableActiveTopics } from '../../topics/metadata';
import {
  extractFileExtension,
  formatFileSizePersian,
  formatMediaTimestamp,
  guessMimeType,
  isDuplicateMediaId,
  isValidHttpUrl,
  isValidMediaIdFormat,
  MEDIA_HOSTING_MODES,
  MEDIA_PUBLISH_STATUSES,
  MEDIA_TYPE_MAP,
  MEDIA_TYPES,
  sanitizeFileName,
  validateLocalExperimentalFile,
} from '../metadata';
import type {
  MediaHostingMode,
  MediaItem,
  MediaPublishStatus,
  MediaRightsInfo,
  MediaType,
} from '../types';
import { MediaPreview } from './MediaPreview';
import { MediaRightsFields } from './MediaRightsFields';

interface MediaFormProps {
  mode: 'create' | 'edit';
  initialItem: MediaItem | null;
  existingItems: MediaItem[];
  onDirtyChange: (dirty: boolean) => void;
  onCancel: () => void;
  onSave: (item: MediaItem) => void;
}

export function MediaForm({
  mode,
  initialItem,
  existingItems,
  onDirtyChange,
  onCancel,
  onSave,
}: MediaFormProps) {
  const [id, setId] = useState(initialItem?.id ?? '');
  const [title, setTitle] = useState(initialItem?.title ?? '');
  const [description, setDescription] = useState(initialItem?.description ?? '');
  const [mediaType, setMediaType] = useState<MediaType>(
    initialItem?.mediaType ?? 'image',
  );
  const [hostingMode, setHostingMode] = useState<MediaHostingMode>(
    initialItem?.hostingMode ?? 'referenced',
  );
  const [hostingJustification, setHostingJustification] = useState(
    initialItem?.hostingJustification ?? '',
  );
  const [fileName, setFileName] = useState(initialItem?.fileName ?? '');
  const [extension, setExtension] = useState(initialItem?.extension ?? '');
  const [mimeType, setMimeType] = useState(initialItem?.mimeType ?? '');
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(
    initialItem?.fileSizeBytes ?? 0,
  );
  const [widthInput, setWidthInput] = useState(
    initialItem?.dimensions ? String(initialItem.dimensions.width) : '',
  );
  const [heightInput, setHeightInput] = useState(
    initialItem?.dimensions ? String(initialItem.dimensions.height) : '',
  );
  const [duration, setDuration] = useState(initialItem?.duration ?? '');
  const [primarySourceId, setPrimarySourceId] = useState<string>(
    initialItem?.primarySourceId ?? '',
  );
  const [primarySourceLabel, setPrimarySourceLabel] = useState(
    initialItem?.primarySourceLabel ?? '',
  );
  const [referenceUrl, setReferenceUrl] = useState(
    initialItem?.referenceUrl ?? '',
  );
  const [rights, setRights] = useState<MediaRightsInfo>(
    initialItem?.rights ?? {
      owner: '',
      licenseType: '',
      rightsStatus: 'reference_only',
      legalNote: '',
    },
  );
  const [publishStatus, setPublishStatus] = useState<MediaPublishStatus>(
    initialItem?.publishStatus ?? 'draft',
  );
  const [topicIds, setTopicIds] = useState<string[]>(initialItem?.topicIds ?? []);
  const [relatedContentIds, setRelatedContentIds] = useState<string[]>(
    initialItem?.relatedContentIds ?? [],
  );
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | undefined>(
    initialItem?.localPreviewUrl,
  );
  const [localFileError, setLocalFileError] = useState<string | null>(null);
  const [localFileMessage, setLocalFileMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const topicOptions = useMemo(
    () => getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS),
    [],
  );

  useEffect(() => {
    return () => {
      // Only revoke newly created blob URLs if needed on unmount without breaking saved preview
    };
  }, []);

  const markDirty = () => onDirtyChange(true);

  const handleLocalFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setLocalFileError(null);
    setLocalFileMessage(null);
    if (!file) return;

    const validation = validateLocalExperimentalFile(file);
    if (!validation.valid) {
      setLocalFileError(validation.error ?? 'فایل انتخاب‌شده معتبر نیست.');
      event.target.value = '';
      return;
    }

    markDirty();
    const detectedType = validation.detectedType!;
    setMediaType(detectedType);
    setFileName(validation.sanitizedFileName!);
    setExtension(validation.extension!);
    setMimeType(validation.mimeType!);
    setFileSizeBytes(validation.fileSizeBytes!);

    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(objectUrl);

    if (detectedType === 'image') {
      const img = new Image();
      img.onload = () => {
        setWidthInput(String(img.naturalWidth));
        setHeightInput(String(img.naturalHeight));
      };
      img.src = objectUrl;
    }

    setLocalFileMessage(
      `فایل «${validation.sanitizedFileName}» (${formatFileSizePersian(validation.fileSizeBytes!)}) صرفاً برای پیش‌نمایش موقت در حافظه مرورگر بارگذاری شد و به هیچ سروری ارسال نمی‌شود.`,
    );
  };

  const toggleSelection = (list: string[], value: string): string[] => {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const errors: string[] = [];

    const trimmedId = id.trim().toLowerCase();
    if (!trimmedId) {
      errors.push('شناسه پایدار رسانه الزامی است.');
    } else if (!isValidMediaIdFormat(trimmedId)) {
      errors.push(
        'شناسه پایدار باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد (مثلاً med-img-09).',
      );
    } else if (
      isDuplicateMediaId(existingItems, trimmedId, initialItem?.id)
    ) {
      errors.push(`شناسه «${trimmedId}» قبلاً در کتابخانه ثبت شده است.`);
    }

    if (!title.trim()) {
      errors.push('عنوان رسانه الزامی است.');
    }

    const cleanFileName = sanitizeFileName(fileName);
    if (!cleanFileName) {
      errors.push('نام فایل (بدون مسیر محلی سیستم) الزامی است.');
    }

    const ext = (extension.trim() || extractFileExtension(cleanFileName)).toLowerCase();
    if (ext && !MEDIA_TYPE_MAP[mediaType].allowedExtensions.includes(ext)) {
      errors.push(
        `پسوند «.${ext}» برای نوع «${MEDIA_TYPE_MAP[mediaType].label}» مجاز نیست. پسوندهای مجاز: ${MEDIA_TYPE_MAP[mediaType].allowedExtensions.join('، ')}`,
      );
    }

    if (hostingMode === 'referenced' && !referenceUrl.trim() && !primarySourceLabel.trim()) {
      errors.push(
        'در حالت «رسانه ارجاعی»، ثبت حداقل یکی از نشانی منبع اصلی یا عنوان منبع اصلی الزامی است.',
      );
    }

    if (referenceUrl.trim() && !isValidHttpUrl(referenceUrl)) {
      errors.push('نشانی ارجاعی منبع باید با http:// یا https:// آغاز شود.');
    }

    if (hostingMode === 'hosted' && !hostingJustification.trim()) {
      errors.push(
        'در حالت «رسانه میزبانی‌شده»، ثبت توجیه فنی و حقوقی میزبانی الزامی است.',
      );
    }

    if (errors.length > 0) {
      setFormErrors(errors);
      return;
    }

    const now = new Date();
    const nowLabel = formatMediaTimestamp(now);
    const parsedWidth = Number.parseInt(widthInput, 10);
    const parsedHeight = Number.parseInt(heightInput, 10);

    const savedItem: MediaItem = {
      id: mode === 'edit' && initialItem ? initialItem.id : trimmedId,
      title: title.trim(),
      description: description.trim(),
      mediaType,
      hostingMode,
      hostingJustification: hostingJustification.trim(),
      fileName: cleanFileName,
      extension: ext || MEDIA_TYPE_MAP[mediaType].allowedExtensions[0],
      mimeType: mimeType || guessMimeType(ext || MEDIA_TYPE_MAP[mediaType].allowedExtensions[0]),
      fileSizeBytes: Math.max(0, fileSizeBytes),
      dimensions:
        (mediaType === 'image' || mediaType === 'video') &&
        Number.isFinite(parsedWidth) &&
        parsedWidth > 0 &&
        Number.isFinite(parsedHeight) &&
        parsedHeight > 0
          ? { width: parsedWidth, height: parsedHeight }
          : undefined,
      duration:
        mediaType === 'audio' || mediaType === 'video'
          ? duration.trim() || undefined
          : undefined,
      primarySourceId: primarySourceId || null,
      primarySourceLabel: primarySourceLabel.trim(),
      referenceUrl: referenceUrl.trim(),
      rights: {
        owner: rights.owner.trim(),
        licenseType: rights.licenseType.trim(),
        rightsStatus: rights.rightsStatus,
        legalNote: rights.legalNote.trim(),
      },
      publishStatus,
      topicIds,
      relatedContentIds,
      localPreviewUrl,
      samplePreviewTheme: initialItem?.samplePreviewTheme ?? 'manuscript',
      createdAt: initialItem?.createdAt ?? now.toISOString(),
      createdAtLabel: initialItem?.createdAtLabel ?? nowLabel,
      updatedAt: now.toISOString(),
      updatedAtLabel: nowLabel,
      isSampleData: true,
    };

    setFormErrors([]);
    onSave(savedItem);
  };

  const previewCandidate = {
    title,
    mediaType,
    fileName,
    extension: extension || extractFileExtension(fileName),
    fileSizeBytes,
    dimensions:
      Number.parseInt(widthInput, 10) > 0 && Number.parseInt(heightInput, 10) > 0
        ? {
            width: Number.parseInt(widthInput, 10),
            height: Number.parseInt(heightInput, 10),
          }
        : undefined,
    duration: duration || undefined,
    hostingMode,
    localPreviewUrl,
    samplePreviewTheme: initialItem?.samplePreviewTheme ?? ('diagram' as const),
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
      data-testid="media-form"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          data-testid="media-form-cancel"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          <span>بازگشت به فهرست</span>
        </button>

        <button
          type="submit"
          data-testid="media-form-submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Save className="h-4 w-4" strokeWidth={1.75} />
          <span>{mode === 'create' ? 'ثبت رسانه آزمایشی' : 'ذخیره تغییرات'}</span>
        </button>
      </div>

      {formErrors.length > 0 && (
        <div
          role="alert"
          data-testid="media-form-errors"
          className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-[12.5px] text-zohor-text"
          style={{
            borderColor: 'color-mix(in srgb, var(--zohor-status-revision) 45%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--zohor-status-revision) 7%, white)',
          }}
        >
          <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--zohor-status-revision)' }}>
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>لطفاً موارد زیر را پیش از ثبت اصلاح کنید:</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pr-5 text-zohor-text/90">
            {formErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Basic identity & type */}
      <section className="zohor-card p-5 space-y-4">
        <h3 className="border-b border-zohor-border pb-3 text-[14.5px] font-semibold text-zohor-text">
          ۱. مشخصات پایه رسانه
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="media-id"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              شناسه پایدار <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="media-id"
              data-testid="media-input-id"
              type="text"
              dir="ltr"
              disabled={mode === 'edit'}
              value={id}
              onChange={(e) => {
                markDirty();
                setId(e.target.value);
              }}
              placeholder="med-img-09"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text disabled:bg-zohor-cream-subtle disabled:text-zohor-secondary focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="media-type"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نوع رسانه
            </label>
            <select
              id="media-type"
              data-testid="media-input-type"
              value={mediaType}
              onChange={(e) => {
                markDirty();
                setMediaType(e.target.value as MediaType);
              }}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {MEDIA_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} (حداکثر {t.maxSizeLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="media-publish-status"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              وضعیت انتشار
            </label>
            <select
              id="media-publish-status"
              data-testid="media-input-publish-status"
              value={publishStatus}
              onChange={(e) => {
                markDirty();
                setPublishStatus(e.target.value as MediaPublishStatus);
              }}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {MEDIA_PUBLISH_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="media-title"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            عنوان رسانه <span className="text-zohor-primary">*</span>
          </label>
          <input
            id="media-title"
            data-testid="media-input-title"
            type="text"
            value={title}
            onChange={(e) => {
              markDirty();
              setTitle(e.target.value);
            }}
            placeholder="عنوان علمی و گویا برای تصویر، صوت، ویدئو یا سند"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="media-description"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            توضیح و کاربرد علمی
          </label>
          <textarea
            id="media-description"
            data-testid="media-input-description"
            rows={2}
            value={description}
            onChange={(e) => {
              markDirty();
              setDescription(e.target.value);
            }}
            placeholder="توضیح مختصر درباره محتوای فایل و کاربرد آن در دانش‌نامه..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Hosting Policy & Experimental Local File Preview */}
      <section className="zohor-card p-5 space-y-4">
        <h3 className="border-b border-zohor-border pb-3 text-[14.5px] font-semibold text-zohor-text">
          ۲. سیاست میزبانی، مشخصات فایل و پیش‌نمایش آزمایشی
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MEDIA_HOSTING_MODES.map((modeOpt) => {
            const active = hostingMode === modeOpt.id;
            return (
              <button
                key={modeOpt.id}
                type="button"
                onClick={() => {
                  markDirty();
                  setHostingMode(modeOpt.id);
                }}
                aria-pressed={active}
                data-testid={`media-hosting-mode-${modeOpt.id}`}
                className={`rounded-lg border p-3.5 text-right transition-colors ${
                  active
                    ? 'border-zohor-primary bg-zohor-cream/80'
                    : 'border-zohor-border bg-zohor-surface hover:bg-zohor-cream-subtle'
                }`}
              >
                <div className="text-[13px] font-semibold text-zohor-text">
                  {modeOpt.label}
                </div>
                <p className="mt-1 text-[11.5px] leading-5 text-zohor-secondary">
                  {modeOpt.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Experimental local file picker (client-only preview) */}
        <div className="rounded-lg border border-dashed border-zohor-border-strong bg-zohor-cream-subtle/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-medium text-zohor-text">
                انتخاب فایل محلی صرفاً برای پیش‌نمایش موقت (بدون آپلود به سرور)
              </div>
              <p className="mt-0.5 text-[11.5px] text-zohor-secondary">
                فایل‌های اجرایی و پرخطر (.exe، .sh، .js، .html، .php، .svg و...)
                مسدود می‌شوند. با بازنشانی صفحه، پیش‌نمایش محلی پاک می‌شود.
              </p>
            </div>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream">
              <Upload className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
              <span>انتخاب فایل آزمایشی</span>
              <input
                type="file"
                data-testid="media-local-file-input"
                onChange={handleLocalFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {localFileError && (
            <div
              role="alert"
              data-testid="media-local-file-error"
              className="rounded-md border px-3 py-2 text-[12px] font-medium"
              style={{
                color: 'var(--zohor-status-revision)',
                borderColor:
                  'color-mix(in srgb, var(--zohor-status-revision) 38%, transparent)',
                backgroundColor:
                  'color-mix(in srgb, var(--zohor-status-revision) 8%, white)',
              }}
            >
              {localFileError}
            </div>
          )}

          {localFileMessage && (
            <div
              data-testid="media-local-file-success"
              className="rounded-md border px-3 py-2 text-[12px]"
              style={{
                color: 'var(--zohor-status-published)',
                borderColor:
                  'color-mix(in srgb, var(--zohor-status-published) 35%, transparent)',
                backgroundColor:
                  'color-mix(in srgb, var(--zohor-status-published) 8%, white)',
              }}
            >
              {localFileMessage}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="media-filename"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نام فایل (فقط نام پایه بدون مسیر سیستم) <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="media-filename"
              data-testid="media-input-filename"
              type="text"
              dir="ltr"
              value={fileName}
              onChange={(e) => {
                markDirty();
                const clean = sanitizeFileName(e.target.value);
                setFileName(clean);
                const ext = extractFileExtension(clean);
                if (ext) setExtension(ext);
              }}
              placeholder="sample-document.pdf"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="media-extension"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              پسوند
            </label>
            <input
              id="media-extension"
              data-testid="media-input-extension"
              type="text"
              dir="ltr"
              value={extension}
              onChange={(e) => {
                markDirty();
                setExtension(e.target.value.replace(/^\./, '').toLowerCase());
              }}
              placeholder={MEDIA_TYPE_MAP[mediaType].allowedExtensions[0]}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="media-size-kb"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              حجم تقریبی (بایت)
            </label>
            <input
              id="media-size-kb"
              data-testid="media-input-size"
              type="number"
              min={0}
              dir="ltr"
              value={fileSizeBytes}
              onChange={(e) => {
                markDirty();
                setFileSizeBytes(Math.max(0, Number(e.target.value) || 0));
              }}
              className="zohor-numerals h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        {(mediaType === 'image' || mediaType === 'video') && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="media-width"
                className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
              >
                عرض تصویر/ویدئو (پیکسل)
              </label>
              <input
                id="media-width"
                type="number"
                min={0}
                dir="ltr"
                value={widthInput}
                onChange={(e) => {
                  markDirty();
                  setWidthInput(e.target.value);
                }}
                placeholder="1600"
                className="zohor-numerals h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="media-height"
                className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
              >
                ارتفاع تصویر/ویدئو (پیکسل)
              </label>
              <input
                id="media-height"
                type="number"
                min={0}
                dir="ltr"
                value={heightInput}
                onChange={(e) => {
                  markDirty();
                  setHeightInput(e.target.value);
                }}
                placeholder="1080"
                className="zohor-numerals h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
              />
            </div>
            {mediaType === 'video' && (
              <div>
                <label
                  htmlFor="media-duration"
                  className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
                >
                  مدت زمان ویدئو
                </label>
                <input
                  id="media-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => {
                    markDirty();
                    setDuration(e.target.value);
                  }}
                  placeholder="مثلاً ۴۲:۱۵"
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {mediaType === 'audio' && (
          <div className="max-w-xs">
            <label
              htmlFor="media-audio-duration"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              مدت زمان فایل صوتی
            </label>
            <input
              id="media-audio-duration"
              type="text"
              value={duration}
              onChange={(e) => {
                markDirty();
                setDuration(e.target.value);
              }}
              placeholder="مثلاً ۵۴:۲۰"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="media-source-select"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              اتصال به منبع علمی (کتابخانه منابع · مرحله ۶)
            </label>
            <select
              id="media-source-select"
              data-testid="media-input-source-id"
              value={primarySourceId}
              onChange={(e) => {
                markDirty();
                const nextId = e.target.value;
                setPrimarySourceId(nextId);
                const found = SAMPLE_SCIENTIFIC_SOURCES.find((s) => s.id === nextId);
                if (found && !primarySourceLabel.trim()) {
                  setPrimarySourceLabel(found.persianTitle);
                }
              }}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="">بدون اتصال مستقیم به رکورد منبع</option>
              {SAMPLE_SCIENTIFIC_SOURCES.map((src) => (
                <option key={src.id} value={src.id}>
                  {src.persianTitle} ({src.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="media-source-label"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              عنوان منبع اصلی / ناشر فایل
            </label>
            <input
              id="media-source-label"
              data-testid="media-input-source-label"
              type="text"
              value={primarySourceLabel}
              onChange={(e) => {
                markDirty();
                setPrimarySourceLabel(e.target.value);
              }}
              placeholder="مثلاً آرشیو دیجیتال کتابخانه مرجع"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="media-reference-url"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            نشانی ارجاعی منبع اصلی (URL)
          </label>
          <input
            id="media-reference-url"
            data-testid="media-input-reference-url"
            type="url"
            dir="ltr"
            value={referenceUrl}
            onChange={(e) => {
              markDirty();
              setReferenceUrl(e.target.value);
            }}
            placeholder="https://example.org/resource/item"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        {hostingMode === 'hosted' && (
          <div>
            <label
              htmlFor="media-hosting-justification"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              توجیه فنی و حقوقی برای میزبانی در زیرساخت ZOHOR{' '}
              <span className="text-zohor-primary">*</span>
            </label>
            <textarea
              id="media-hosting-justification"
              data-testid="media-input-hosting-justification"
              rows={2}
              value={hostingJustification}
              onChange={(e) => {
                markDirty();
                setHostingJustification(e.target.value);
              }}
              placeholder="علت ضرورت میزبانی داخلی و مستند مجوز آن را بنویسید..."
              className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        )}

        <div className="pt-1">
          <div className="mb-2 text-[12px] font-medium text-zohor-secondary">
            پیش‌نمایش زنده رکورد رسانه
          </div>
          <MediaPreview item={previewCandidate} />
        </div>
      </section>

      {/* Legal Rights */}
      <MediaRightsFields
        rights={rights}
        hostingMode={hostingMode}
        onChange={(next) => {
          markDirty();
          setRights(next);
        }}
      />

      {/* Relations with Phase 5 Topics and Phase 2 Content */}
      <section className="zohor-card p-5 space-y-4">
        <h3 className="border-b border-zohor-border pb-3 text-[14.5px] font-semibold text-zohor-text">
          ۳. اتصال به موضوعات علمی و محتواهای دانش‌نامه (آزمایشی)
        </h3>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              موضوعات علمی مرتبط (مرحله ۵)
            </div>
            <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-cream-subtle/40 p-2.5">
              {topicOptions.map((topic) => {
                const checked = topicIds.includes(topic.id);
                return (
                  <label
                    key={topic.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-zohor-text hover:bg-zohor-surface"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        markDirty();
                        setTopicIds((prev) => toggleSelection(prev, topic.id));
                      }}
                      className="h-4 w-4 accent-[#80664F]"
                    />
                    <span className="truncate">{topic.pathLabel}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              محتواهای مرتبط (مرحله ۲)
            </div>
            <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-cream-subtle/40 p-2.5">
              {SAMPLE_CONTENT_ITEMS.map((content) => {
                const checked = relatedContentIds.includes(content.id);
                return (
                  <label
                    key={content.id}
                    className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-[12px] text-zohor-text hover:bg-zohor-surface"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        markDirty();
                        setRelatedContentIds((prev) =>
                          toggleSelection(prev, content.id),
                        );
                      }}
                      className="mt-0.5 h-4 w-4 accent-[#80664F]"
                    />
                    <span className="min-w-0 flex-1 leading-5">
                      <span className="block truncate font-medium">
                        {content.title}
                      </span>
                      <span className="font-mono text-[11px] text-zohor-secondary">
                        {content.id}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
