import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { getSelectableActiveTopics } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import {
  AVAILABLE_LEARNING_COVERS,
  formatLearningTimestamp,
  LEARNING_LEVELS,
  LEARNING_STATUSES,
} from '../metadata';
import type {
  LearningLevel,
  LearningPath,
  LearningPublishStatus,
  LearningStep,
} from '../types';

interface LearningPathFormProps {
  mode: 'create' | 'edit';
  initialPath?: LearningPath | null;
  existingIds: string[];
  nextDisplayOrder: number;
  onSave: (path: LearningPath) => void;
  onCancel: () => void;
}

export function LearningPathForm({
  mode,
  initialPath,
  existingIds,
  nextDisplayOrder,
  onSave,
  onCancel,
}: LearningPathFormProps) {
  const activeTopics = getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS);

  const [id, setId] = useState(
    initialPath?.id ?? `lp-path-${nextDisplayOrder}`,
  );
  const [persianTitle, setPersianTitle] = useState(
    initialPath?.persianTitle ?? '',
  );
  const [arabicTitle, setArabicTitle] = useState(
    initialPath?.arabicTitle ?? '',
  );
  const [englishTitle, setEnglishTitle] = useState(
    initialPath?.englishTitle ?? '',
  );
  const [shortDescription, setShortDescription] = useState(
    initialPath?.shortDescription ?? '',
  );
  const [coverAssetPath, setCoverAssetPath] = useState(
    initialPath?.coverAssetPath ?? '',
  );
  const [level, setLevel] = useState<LearningLevel>(
    initialPath?.level ?? 'beginner',
  );
  const [displayOrder, setDisplayOrder] = useState<number>(
    initialPath?.displayOrder ?? nextDisplayOrder,
  );
  const [status, setStatus] = useState<LearningPublishStatus>(
    initialPath?.status ?? 'draft',
  );
  const [estimatedStudyMinutes, setEstimatedStudyMinutes] = useState<string>(
    initialPath?.estimatedStudyMinutes
      ? String(initialPath.estimatedStudyMinutes)
      : '45',
  );
  const [topicIds, setTopicIds] = useState<string[]>(
    initialPath?.topicIds ?? ['topic-mahdaviyat'],
  );
  const [relatedContentIds, setRelatedContentIds] = useState<string[]>(
    initialPath?.relatedContentIds ?? [],
  );
  const [steps, setSteps] = useState<LearningStep[]>(
    initialPath?.steps && initialPath.steps.length > 0
      ? initialPath.steps
      : [
          {
            id: `step-new-1`,
            order: 1,
            title: '',
            summary: '',
            estimatedMinutes: 15,
            contentIds: [],
          },
        ],
  );
  const [error, setError] = useState<string | null>(null);

  const toggleId = (
    targetId: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    if (list.includes(targetId)) {
      setter(list.filter((item) => item !== targetId));
    } else {
      setter([...list, targetId]);
    }
  };

  const handleAddStep = () => {
    setSteps((prev) => [
      ...prev,
      {
        id: `step-${Date.now()}-${prev.length + 1}`,
        order: prev.length + 1,
        title: '',
        summary: '',
        estimatedMinutes: 15,
        contentIds: [],
      },
    ]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length <= 1) return;
    setSteps((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((step, idx) => ({ ...step, order: idx + 1 })),
    );
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next.map((s, idx) => ({ ...s, order: idx + 1 }));
    });
  };

  const handleUpdateStep = (
    index: number,
    patch: Partial<LearningStep>,
  ) => {
    setSteps((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, ...patch } : step)),
    );
  };

  const handleToggleStepContent = (stepIndex: number, contentId: string) => {
    setSteps((prev) =>
      prev.map((step, idx) => {
        if (idx !== stepIndex) return step;
        const exists = step.contentIds.includes(contentId);
        return {
          ...step,
          contentIds: exists
            ? step.contentIds.filter((c) => c !== contentId)
            : [...step.contentIds, contentId],
        };
      }),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = id.trim();

    if (!/^[a-zA-Z0-9_-]{3,48}$/.test(trimmedId)) {
      setError(
        'شناسه پایدار مسیر باید بین ۳ تا ۴۸ کاراکتر و شامل حروف انگلیسی، عدد یا خط تیره باشد.',
      );
      return;
    }

    if (mode === 'create' && existingIds.includes(trimmedId)) {
      setError(
        'این شناسه مسیر یادگیری قبلاً ثبت شده است؛ لطفاً شناسه یکتا انتخاب کنید.',
      );
      return;
    }

    if (!persianTitle.trim() || !shortDescription.trim()) {
      setError('وارد کردن عنوان فارسی و توضیح کوتاه مسیر یادگیری الزامی است.');
      return;
    }

    if (topicIds.length === 0) {
      setError('انتخاب حداقل یک موضوع علمی مرتبط برای مسیر یادگیری الزامی است.');
      return;
    }

    const cleanedSteps = steps.map((s, idx) => ({
      ...s,
      order: idx + 1,
      title: s.title.trim(),
      summary: s.summary.trim(),
    }));

    if (cleanedSteps.some((s) => !s.title)) {
      setError('عنوان تمامی مراحل آموزشی مسیر باید تکمیل شود.');
      return;
    }

    const parsedMinutes = Number(estimatedStudyMinutes);
    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatLearningTimestamp(now);

    const record: LearningPath = {
      id: trimmedId,
      persianTitle: persianTitle.trim(),
      arabicTitle: arabicTitle.trim() || undefined,
      englishTitle: englishTitle.trim() || undefined,
      shortDescription: shortDescription.trim(),
      coverAssetPath: coverAssetPath || undefined,
      level,
      displayOrder: Math.max(1, Number(displayOrder) || 1),
      status,
      topicIds,
      relatedContentIds,
      estimatedStudyMinutes:
        Number.isFinite(parsedMinutes) && parsedMinutes > 0
          ? parsedMinutes
          : undefined,
      steps: cleanedSteps,
      createdAt: initialPath?.createdAt ?? nowIso,
      createdAtLabel: initialPath?.createdAtLabel ?? nowLabel,
      updatedAt: nowIso,
      updatedAtLabel: nowLabel,
      isSampleData: true,
    };

    setError(null);
    onSave(record);
  };

  return (
    <section
      aria-label={
        mode === 'create' ? 'ایجاد مسیر یادگیری جدید' : 'ویرایش مسیر یادگیری'
      }
      data-testid="learning-path-form"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-zohor-text">
            {mode === 'create'
              ? 'ایجاد مسیر یادگیری جدید'
              : `ویرایش مسیر: ${initialPath?.persianTitle ?? ''}`}
          </h2>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            مسیر یادگیری یک موجودیت مستقل از موضوع علمی و نوع محتواست و مراحل
            مطالعه منظم را به محتواهای موجود متصل می‌کند.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          data-testid="learning-form-cancel"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>بازگشت به فهرست</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="zohor-card p-5 sm:p-6 space-y-5">
        {error && (
          <div
            role="alert"
            data-testid="learning-form-error"
            className="rounded-lg border px-3.5 py-2.5 text-[12.5px] font-medium"
            style={{
              color: 'var(--zohor-status-revision)',
              borderColor:
                'color-mix(in srgb, var(--zohor-status-revision) 35%, transparent)',
              backgroundColor:
                'color-mix(in srgb, var(--zohor-status-revision) 8%, white)',
            }}
          >
            {error}
          </div>
        )}

        {/* Base Metadata */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              شناسه پایدار <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              dir="ltr"
              value={id}
              disabled={mode === 'edit'}
              onChange={(e) => setId(e.target.value)}
              data-testid="learning-input-id"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text disabled:bg-zohor-cream-subtle/60"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              سطح آموزشی <span className="text-zohor-primary">*</span>
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as LearningLevel)}
              data-testid="learning-input-level"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            >
              {LEARNING_LEVELS.map((lv) => (
                <option key={lv.id} value={lv.id}>
                  {lv.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              وضعیت انتشار نمایشی
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as LearningPublishStatus)
              }
              data-testid="learning-input-status"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            >
              {LEARNING_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              عنوان فارسی <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={persianTitle}
              onChange={(e) => setPersianTitle(e.target.value)}
              data-testid="learning-input-title"
              placeholder="عنوان روشن و علمی مسیر یادگیری"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              عنوان عربی (اختیاری)
            </label>
            <input
              type="text"
              value={arabicTitle}
              onChange={(e) => setArabicTitle(e.target.value)}
              placeholder="العنوان العربي الاختياري"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              عنوان انگلیسی (اختیاری)
            </label>
            <input
              type="text"
              dir="ltr"
              value={englishTitle}
              onChange={(e) => setEnglishTitle(e.target.value)}
              placeholder="Optional English title"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            توضیح کوتاه مسیر <span className="text-zohor-primary">*</span>
          </label>
          <textarea
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            data-testid="learning-input-description"
            placeholder="هدف آموزشی مسیر و مخاطب پیشنهادی آن..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              ترتیب نمایش
            </label>
            <input
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              زمان تقریبی مطالعه (دقیقه)
            </label>
            <input
              type="number"
              min={5}
              value={estimatedStudyMinutes}
              onChange={(e) => setEstimatedStudyMinutes(e.target.value)}
              data-testid="learning-input-minutes"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              تصویر / نشان (دارایی‌های موجود)
            </label>
            <select
              value={coverAssetPath}
              onChange={(e) => setCoverAssetPath(e.target.value)}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
            >
              {AVAILABLE_LEARNING_COVERS.map((opt) => (
                <option key={opt.path || 'none'} value={opt.path}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Linked Scientific Topics & Direct Related Contents */}
        <div className="grid grid-cols-1 gap-4 border-t border-zohor-border pt-4 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              موضوعات علمی مرتبط (مرحله ۵ — مستقل از مسیر) *
            </div>
            <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {activeTopics.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 text-zohor-text"
                >
                  <input
                    type="checkbox"
                    checked={topicIds.includes(item.id)}
                    onChange={() => toggleId(item.id, topicIds, setTopicIds)}
                    data-testid={`learning-topic-checkbox-${item.id}`}
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{item.pathLabel}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              محتواهای مرتبط کلی مسیر (مرحله ۲)
            </div>
            <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {SAMPLE_CONTENT_ITEMS.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center gap-2 text-zohor-text"
                >
                  <input
                    type="checkbox"
                    checked={relatedContentIds.includes(c.id)}
                    onChange={() =>
                      toggleId(c.id, relatedContentIds, setRelatedContentIds)
                    }
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">
                    {c.id} — {c.title}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Multi-Step Builder */}
        <div className="space-y-3 border-t border-zohor-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-zohor-text">
                مراحل آموزشی مسیر ({steps.length} گام)
              </h3>
              <p className="text-[12px] text-zohor-secondary">
                هر مرحله می‌تواند به یک یا چند محتوای موجود متصل شود و ترتیب
                مراحل قابل جابه‌جایی است.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddStep}
              data-testid="learning-add-step-btn"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>افزودن مرحله جدید</span>
            </button>
          </div>

          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                data-testid={`learning-step-editor-${idx}`}
                className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/40 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-zohor-text">
                    مرحله {idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveStep(idx, -1)}
                      data-testid={`learning-step-up-${idx}`}
                      aria-label="انتقال مرحله به بالا"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zohor-border bg-zohor-surface text-zohor-secondary hover:text-zohor-text disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === steps.length - 1}
                      onClick={() => handleMoveStep(idx, 1)}
                      data-testid={`learning-step-down-${idx}`}
                      aria-label="انتقال مرحله به پایین"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zohor-border bg-zohor-surface text-zohor-secondary hover:text-zohor-text disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveStep(idx)}
                        aria-label="حذف مرحله از فرم"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zohor-border bg-zohor-surface text-zohor-secondary hover:text-zohor-text"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) =>
                        handleUpdateStep(idx, { title: e.target.value })
                      }
                      data-testid={`learning-step-title-${idx}`}
                      placeholder="عنوان مرحله آموزشی *"
                      className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="number"
                      min={5}
                      value={step.estimatedMinutes ?? 15}
                      onChange={(e) =>
                        handleUpdateStep(idx, {
                          estimatedMinutes: Number(e.target.value),
                        })
                      }
                      placeholder="مدت (دقیقه)"
                      className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                    />
                  </div>
                </div>

                <input
                  type="text"
                  value={step.summary}
                  onChange={(e) =>
                    handleUpdateStep(idx, { summary: e.target.value })
                  }
                  data-testid={`learning-step-summary-${idx}`}
                  placeholder="توضیح کوتاه این مرحله آموزشی..."
                  className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                />

                <div>
                  <div className="mb-1.5 text-[11.5px] font-medium text-zohor-secondary">
                    اتصال محتوای موجود به این مرحله ({step.contentIds.length} مورد):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_CONTENT_ITEMS.slice(0, 6).map((c) => {
                      const active = step.contentIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleToggleStepContent(idx, c.id)}
                          data-testid={`learning-step-${idx}-content-${c.id}`}
                          className={`rounded-md border px-2.5 py-1 text-[11.5px] transition-colors ${
                            active
                              ? 'border-zohor-primary bg-zohor-primary text-white'
                              : 'border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
                          }`}
                        >
                          {c.id} · {c.title.slice(0, 26)}...
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-zohor-border pt-4">
          <button
            type="submit"
            data-testid="learning-form-submit"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {mode === 'create' ? 'ثبت مسیر یادگیری' : 'ذخیره تغییرات مسیر'}
            </span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
        </div>
      </form>
    </section>
  );
}
