import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export interface ModerationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'primary' | 'warning' | 'danger' | 'success';
  showNoteField?: boolean;
  initialNote?: string;
  noteLabel?: string;
  notePlaceholder?: string;
  onConfirm: (note?: string) => void;
  onCancel: () => void;
}

export function ModerationDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'انصراف',
  tone = 'warning',
  showNoteField = false,
  initialNote = '',
  noteLabel = 'یادداشت داخلی مدیر (اختیاری و غیرقابل انتشار)',
  notePlaceholder = 'توضیح یا دلیل این اقدام مدیریتی را برای سابقه داخلی بنویسید...',
  onConfirm,
  onCancel,
}: ModerationDialogProps) {
  const [note, setNote] = useState(initialNote);

  useEffect(() => {
    if (open) {
      setNote(initialNote);
    }
  }, [open, initialNote]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmButtonClass =
    tone === 'danger'
      ? 'bg-[#8C4539] text-white hover:bg-[#75372D]'
      : tone === 'success'
        ? 'bg-[#2F5B42] text-white hover:bg-[#254935]'
        : tone === 'primary'
          ? 'bg-zohor-primary text-white hover:bg-zohor-primary-hover'
          : 'bg-[#7A5934] text-white hover:bg-[#644829]';

  const iconWrapClass =
    tone === 'danger'
      ? 'bg-[#FAF0ED] text-[#8C4539] border-[#E8CFC9]'
      : tone === 'success'
        ? 'bg-[#EEF4F0] text-[#2F5B42] border-[#CCE0D3]'
        : 'bg-[#FAF5EC] text-[#7A5934] border-[#E5D5BF]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-moderation-dialog-title"
      aria-describedby="zohor-moderation-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241E1A]/45 p-4 backdrop-blur-[1px]"
    >
      <div className="zohor-card w-full max-w-md overflow-hidden border border-zohor-border-strong bg-zohor-surface shadow-lg">
        <div className="flex items-start justify-between gap-3 border-b border-zohor-border px-5 py-4">
          <div className="flex items-start gap-3 text-right">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${iconWrapClass}`}
            >
              {tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.85} />
              ) : (
                <AlertTriangle className="h-4 w-4" strokeWidth={1.85} />
              )}
            </div>
            <div>
              <h3
                id="zohor-moderation-dialog-title"
                className="text-[15px] font-semibold text-zohor-text"
              >
                {title}
              </h3>
              <p
                id="zohor-moderation-dialog-desc"
                className="mt-1 text-[13px] leading-relaxed text-zohor-secondary"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن پنجره تأیید"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {showNoteField && (
          <div className="px-5 pt-4 pb-2 text-right">
            <label
              htmlFor="zohor-moderation-dialog-note"
              className="mb-1.5 block text-[12px] font-medium text-zohor-text"
            >
              {noteLabel}
            </label>
            <textarea
              id="zohor-moderation-dialog-note"
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={notePlaceholder}
              className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12.5px] leading-relaxed text-zohor-text placeholder:text-zohor-secondary/75 focus:border-zohor-primary focus:outline-none"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 bg-zohor-cream-subtle/40 px-5 py-3.5 mt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-testid="moderation-dialog-confirm"
            onClick={() => onConfirm(showNoteField ? note.trim() : undefined)}
            className={`rounded-lg px-4 py-2 text-[12.5px] font-medium transition-colors ${confirmButtonClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
