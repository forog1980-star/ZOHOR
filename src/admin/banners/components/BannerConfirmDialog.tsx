import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface BannerConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function BannerConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'انصراف',
  tone = 'warning',
  onConfirm,
  onCancel,
}: BannerConfirmDialogProps) {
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
      : tone === 'primary'
        ? 'bg-zohor-primary text-white hover:bg-zohor-primary-hover'
        : 'bg-[#7A5934] text-white hover:bg-[#644829]';

  const iconContainerClass =
    tone === 'danger'
      ? 'bg-[#FAF0ED] text-[#8C4539] border-[#E8CFC9]'
      : 'bg-[#FAF5EC] text-[#7A5934] border-[#E5D5BF]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-banner-dialog-title"
      aria-describedby="zohor-banner-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241E1A]/45 p-4 backdrop-blur-[1px]"
    >
      <div className="zohor-card w-full max-w-md overflow-hidden border border-zohor-border-strong bg-zohor-surface shadow-lg">
        <div className="flex items-start justify-between gap-3 border-b border-zohor-border px-5 py-4">
          <div className="flex items-start gap-3 text-right">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${iconContainerClass}`}
            >
              <AlertTriangle className="h-4 w-4" strokeWidth={1.85} />
            </div>
            <div>
              <h3
                id="zohor-banner-dialog-title"
                className="text-[15px] font-semibold text-zohor-text"
              >
                {title}
              </h3>
              <p
                id="zohor-banner-dialog-desc"
                className="mt-1 text-[13px] leading-relaxed text-zohor-secondary"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن پنجره تایید"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zohor-secondary transition-colors hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 bg-zohor-cream-subtle/40 px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-[12.5px] font-medium transition-colors ${confirmButtonClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
