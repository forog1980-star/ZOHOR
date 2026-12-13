import { useEffect } from 'react';
import { AlertTriangle, Archive, X } from 'lucide-react';
import type { MediaItem } from '../types';

interface MediaConfirmDialogProps {
  open: boolean;
  kind: 'archive' | 'unsaved';
  item: MediaItem | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function MediaConfirmDialog({
  open,
  kind,
  item,
  onConfirm,
  onCancel,
}: MediaConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isArchive = kind === 'archive';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-media-dialog-title"
      data-testid="media-confirm-dialog"
    >
      <div
        className="absolute inset-0 bg-zohor-text/25 backdrop-blur-[1px]"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_16px_40px_-16px_rgba(64,54,46,0.22)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
              {isArchive ? (
                <Archive className="h-[18px] w-[18px]" strokeWidth={1.75} />
              ) : (
                <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.75} />
              )}
            </div>
            <h2
              id="zohor-media-dialog-title"
              className="text-[15.5px] font-semibold text-zohor-text"
            >
              {isArchive
                ? 'تأیید آرشیو غیرمخرب رسانه'
                : 'تغییرات ذخیره‌نشده در فرم رسانه'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-[13px] leading-7 text-zohor-text/90">
          {isArchive && item ? (
            <>
              <p>
                آیا از انتقال رسانه{' '}
                <strong className="font-semibold text-zohor-text">
                  «{item.title}»
                </strong>{' '}
                به وضعیت «آرشیوشده» اطمینان دارید؟
              </p>
              <p className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2 text-[12px] text-zohor-secondary">
                حذف دائمی در کتابخانه رسانه ZOHOR مجاز نیست. با آرشیو کردن، شناسه
                پایدار (<span className="font-mono">{item.id}</span>) و ارجاعات محتوایی
                حفظ می‌شوند.
              </p>
            </>
          ) : (
            <p>
              تغییرات واردشده در فرم هنوز ذخیره نشده‌اند. در صورت بازگشت، داده‌های
              ذخیره‌نشده از بین خواهند رفت.
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            data-testid="media-dialog-cancel"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="media-dialog-confirm"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white transition-colors hover:bg-zohor-primary-hover"
          >
            {isArchive ? 'انتقال به آرشیو' : 'خروج بدون ذخیره'}
          </button>
        </div>
      </div>
    </div>
  );
}
