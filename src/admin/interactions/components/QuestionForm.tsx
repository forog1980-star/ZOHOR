import { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import { INTERACTION_TOPICS } from '../metadata';
import type { QuestionItem } from '../types';
import { ModerationDialog } from './ModerationDialog';

interface QuestionFormProps {
  question: QuestionItem;
  onSave: (updates: {
    title: string;
    relatedTopic: string;
    isFeatured: boolean;
    moderationNote: string;
  }) => void;
  onCancel: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

const inputClass =
  'h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export function QuestionForm({
  question,
  onSave,
  onCancel,
  onDirtyChange,
}: QuestionFormProps) {
  const [title, setTitle] = useState(question.title);
  const [relatedTopic, setRelatedTopic] = useState(question.relatedTopic);
  const [isFeatured, setIsFeatured] = useState(question.isFeatured);
  const [moderationNote, setModerationNote] = useState(
    question.moderationNote ?? '',
  );
  const [titleError, setTitleError] = useState<string | null>(null);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);

  const isDirty =
    title !== question.title ||
    relatedTopic !== question.relatedTopic ||
    isFeatured !== question.isFeatured ||
    moderationNote !== (question.moderationNote ?? '');

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setTitleError('عنوان یا خلاصه پرسش نمی‌تواند خالی باشد.');
      return;
    }
    setTitleError(null);
    onSave({
      title: title.trim(),
      relatedTopic,
      isFeatured,
      moderationNote: moderationNote.trim(),
    });
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowUnsavedDialog(true);
    } else {
      onCancel();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="question-edit-form"
      className="rounded-xl border border-zohor-border bg-zohor-cream-subtle/45 p-4 text-right space-y-4"
    >
      <div className="flex items-center justify-between border-b border-zohor-border pb-2.5">
        <h4 className="text-[13.5px] font-semibold text-zohor-text">
          ویرایش اطلاعات تحریریه پرسش
        </h4>
        <button
          type="button"
          onClick={handleCancelClick}
          aria-label="بستن فرم ویرایش پرسش"
          className="flex h-7 w-7 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-surface hover:text-zohor-text"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div>
        <label
          htmlFor="zohor-question-title-edit"
          className="mb-1.5 block text-[12px] font-medium text-zohor-text"
        >
          عنوان یا خلاصه پرسش <span className="text-[#8C4539]">*</span>
        </label>
        <input
          id="zohor-question-title-edit"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError(null);
          }}
          className={inputClass}
        />
        {titleError && (
          <p role="alert" className="mt-1 text-[12px] text-[#8C4539]">
            {titleError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="zohor-question-topic-edit"
            className="mb-1.5 block text-[12px] font-medium text-zohor-text"
          >
            موضوع علمی مرتبط
          </label>
          <select
            id="zohor-question-topic-edit"
            value={relatedTopic}
            onChange={(e) => setRelatedTopic(e.target.value)}
            className={inputClass}
          >
            {INTERACTION_TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end pb-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-zohor-text">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-zohor-border accent-zohor-primary"
            />
            <span>علامت‌گذاری به‌عنوان پرسش منتخب</span>
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="zohor-question-note-edit"
          className="mb-1.5 block text-[12px] font-medium text-zohor-text"
        >
          توضیح داخلی بررسی (غیرقابل انتشار)
        </label>
        <textarea
          id="zohor-question-note-edit"
          rows={2}
          value={moderationNote}
          onChange={(e) => setModerationNote(e.target.value)}
          placeholder="یادداشت داخلی برای تیم تحریریه..."
          className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-relaxed text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleCancelClick}
          className="rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-1.5 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          انصراف
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-4 py-1.5 text-[12px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Save className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>ذخیره تغییرات پرسش</span>
        </button>
      </div>

      <ModerationDialog
        open={showUnsavedDialog}
        title="انصراف بدون ذخیره تغییرات پرسش؟"
        description="تغییراتی که در مشخصات پرسش وارد کرده‌اید هنوز ذخیره نشده‌اند. در صورت خروج، این تغییرات از بین می‌روند."
        confirmLabel="خروج بدون ذخیره"
        cancelLabel="ادامه ویرایش"
        tone="warning"
        onConfirm={() => {
          setShowUnsavedDialog(false);
          onCancel();
        }}
        onCancel={() => setShowUnsavedDialog(false)}
      />
    </form>
  );
}
