import { useEffect } from 'react';
import { AlertTriangle, Archive, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import type { ScientificSource } from '../types';

export type SourceDialogKind = 'archive' | 'unsaved';

interface SourceConfirmDialogProps {
  open: boolean;
  kind: SourceDialogKind;
  source?: ScientificSource | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SourceConfirmDialog({
  open,
  kind,
  source,
  onConfirm,
  onCancel,
}: SourceConfirmDialogProps) {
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
      aria-labelledby="zohor-source-dialog-title"
      data-testid="source-confirm-dialog"
    >
      <div
        className="absolute inset-0 bg-zohor-text/30 backdrop-blur-[1px]"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_18px_44px_-16px_rgba(64,54,46,0.24)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
              {isArchive ? (
                <Archive className="h-[18px] w-[18px]" strokeWidth={1.75} />
              ) : (
                <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.75} />
              )}
            </div>
            <h2
              id="zohor-source-dialog-title"
              className="text-[15.5px] font-semibold text-zohor-text"
            >
              {isArchive
                ? 'تأیید آرشیو منبع علمی'
                : 'تغییرات ذخیره‌نشده در فرم منبع'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن پنجره"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-[13.5px] leading-7 text-zohor-text/90">
          {isArchive && source ? (
            <>
              <p>
                منبع علمی <strong className="font-semibold text-zohor-text">«{source.persianTitle}»</strong> به وضعیت{' '}
                <strong className="font-semibold text-zohor-text">آرشیوشده</strong> منتقل می‌شود.
              </p>
              <p className="text-[12.5px] text-zohor-secondary">
                حذف فیزیکی منابع علمی در کتابخانه ZOHOR مجاز نیست؛ با آرشیو کردن، شناسه پایدار و تمام ارتباط‌های تاریخی این منبع با موضوعات و محتواها محفوظ می‌مانند.
              </p>
              <div className="zohor-numerals rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 px-3.5 py-2.5 text-[12px] text-zohor-text/85">
                موضوعات علمی مرتبط: <strong>{formatPersianNumber(source.topicIds.length)}</strong>
                <span className="mx-2 text-zohor-border-strong">·</span>
                محتوای نمونه مرتبط: <strong>{formatPersianNumber(source.relatedContents.length)}</strong>
              </div>
            </>
          ) : (
            <p>
              تغییراتی در فرم ثبت یا ویرایش منبع وارد کرده‌اید که هنوز ذخیره نشده‌اند. در صورت خروج، این تغییرات موقت از دست می‌روند.
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            data-testid="source-dialog-cancel"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="source-dialog-confirm"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap hover:bg-zohor-primary-hover"
          >
            {isArchive ? 'تأیید و آرشیو منبع' : 'خروج بدون ذخیره'}
          </button>
        </div>
      </div>
    </div>
  );
}
