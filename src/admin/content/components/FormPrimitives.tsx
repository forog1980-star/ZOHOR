import { useEffect, type ReactNode } from 'react';
import { AlertCircle, X } from 'lucide-react';

export const fieldInputClass =
  'h-9.5 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/75 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

export const fieldTextareaClass =
  'w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 py-2.5 text-[13px] leading-relaxed text-zohor-text placeholder:text-zohor-secondary/75 transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none resize-y';

export const fieldSelectClass =
  'h-9.5 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text transition-colors duration-150 hover:border-zohor-border-strong focus:border-zohor-primary focus:outline-none';

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <section className="zohor-card overflow-hidden">
      <div className="border-b border-zohor-border bg-zohor-cream-subtle/40 px-5 py-3.5 sm:px-6">
        <h2 className="text-[14px] font-semibold text-zohor-text">{title}</h2>
        {description && (
          <p className="mt-0.5 text-[12px] text-zohor-secondary">{description}</p>
        )}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-1 text-[12.5px] font-medium text-zohor-text"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#A15A4B]" aria-label="الزامی">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[11.5px] text-[#A15A4B]">
          {error}
        </p>
      ) : (
        hint && <p className="text-[11.5px] text-zohor-secondary">{hint}</p>
      )}
    </div>
  );
}

interface UnsavedChangesDialogProps {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
}

export function UnsavedChangesDialog({
  open,
  onStay,
  onDiscard,
}: UnsavedChangesDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onStay();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onStay]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-unsaved-dialog-title"
    >
      <div
        className="absolute inset-0 bg-zohor-text/25 backdrop-blur-[1px]"
        onClick={onStay}
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_16px_40px_-16px_rgba(64,54,46,0.2)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] text-[#A15A4B]">
              <AlertCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </div>
            <h2
              id="zohor-unsaved-dialog-title"
              className="text-[15px] font-semibold text-zohor-text"
            >
              تغییرات ذخیره‌نشده در فرم
            </h2>
          </div>
          <button
            type="button"
            onClick={onStay}
            aria-label="بستن"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="mt-3.5 text-[13px] leading-7 text-zohor-secondary">
          در این فرم تغییراتی وارد کرده‌اید که هنوز به‌صورت پیش‌نویس ذخیره نشده‌اند. در صورت خروج، این تغییرات از بین خواهند رفت.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onStay}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
          >
            ادامه ویرایش
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#A15A4B] px-4 text-[12.5px] font-medium text-white hover:bg-[#8A4A3D]"
          >
            خروج بدون ذخیره
          </button>
        </div>
      </div>
    </div>
  );
}
