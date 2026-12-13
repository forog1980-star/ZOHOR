import { useEffect } from 'react';
import { AlertTriangle, Archive, ShieldAlert, UserCheck, UserX, X } from 'lucide-react';
import { ROLE_DEFINITION_MAP } from '../metadata';
import type { ActiveAdminRoleId, AdminUserRecord } from '../types';

export type UserConfirmKind =
  | 'archive'
  | 'deactivate'
  | 'activate'
  | 'change_role'
  | 'unsaved';

interface UserConfirmDialogProps {
  open: boolean;
  kind: UserConfirmKind;
  user: AdminUserRecord | null;
  targetRole?: ActiveAdminRoleId;
  onConfirm: () => void;
  onCancel: () => void;
}

export function UserConfirmDialog({
  open,
  kind,
  user,
  targetRole,
  onConfirm,
  onCancel,
}: UserConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const title =
    kind === 'archive'
      ? 'تأیید آرشیو حساب آزمایشی'
      : kind === 'deactivate'
        ? 'تأیید غیرفعال‌سازی حساب آزمایشی'
        : kind === 'activate'
          ? 'تأیید فعال‌سازی حساب آزمایشی'
          : kind === 'change_role'
            ? 'تأیید تغییر نقش نمایشی کاربر'
            : 'تغییرات ذخیره‌نشده در فرم کاربر';

  const confirmLabel =
    kind === 'archive'
      ? 'انتقال به آرشیو'
      : kind === 'deactivate'
        ? 'غیرفعال‌سازی حساب'
        : kind === 'activate'
          ? 'فعال‌سازی حساب'
          : kind === 'change_role'
            ? 'تأیید تغییر نقش'
            : 'خروج بدون ذخیره';

  const Icon =
    kind === 'archive'
      ? Archive
      : kind === 'deactivate'
        ? UserX
        : kind === 'activate'
          ? UserCheck
          : kind === 'change_role'
            ? ShieldAlert
            : AlertTriangle;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-user-dialog-title"
      data-testid="user-confirm-dialog"
    >
      <div
        className="absolute inset-0 bg-zohor-text/25 backdrop-blur-[1px]"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_16px_40px_-16px_rgba(64,54,46,0.22)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </div>
            <h2
              id="zohor-user-dialog-title"
              className="text-[15.5px] font-semibold text-zohor-text"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-[13px] leading-7 text-zohor-text/90">
          {kind === 'unsaved' ? (
            <p>
              تغییرات واردشده در فرم کاربر هنوز ذخیره نشده‌اند. آیا بدون ذخیره
              از فرم خارج می‌شوید؟
            </p>
          ) : user ? (
            <>
              <p>
                {kind === 'archive' && (
                  <>
                    حساب آزمایشی{' '}
                    <strong className="font-semibold text-zohor-text">
                      «{user.displayName}»
                    </strong>{' '}
                    بدون حذف دائمی به وضعیت «آرشیوشده» منتقل می‌شود تا تاریخچه
                    پژوهش و ارزیابی‌ها حفظ گردد.
                  </>
                )}
                {kind === 'deactivate' && (
                  <>
                    آیا از غیرفعال‌کردن موقت حساب آزمایشی{' '}
                    <strong className="font-semibold text-zohor-text">
                      «{user.displayName}»
                    </strong>{' '}
                    اطمینان دارید؟
                  </>
                )}
                {kind === 'activate' && (
                  <>
                    آیا حساب آزمایشی{' '}
                    <strong className="font-semibold text-zohor-text">
                      «{user.displayName}»
                    </strong>{' '}
                    مجدداً به وضعیت «فعال» بازگردانده شود؟
                  </>
                )}
                {kind === 'change_role' && targetRole && (
                  <>
                    نقش نمایشی{' '}
                    <strong className="font-semibold text-zohor-text">
                      «{user.displayName}»
                    </strong>{' '}
                    از «{ROLE_DEFINITION_MAP[user.role].label}» به «
                    {ROLE_DEFINITION_MAP[targetRole].label}» تغییر خواهد کرد.
                  </>
                )}
              </p>
              <p className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-2 text-[12px] text-zohor-secondary">
                توجه: این عملیات صرفاً در حافظه موقت رابط کاربری انجام می‌شود و
                جایگزین احراز هویت یا کنترل دسترسی سمت سرور نیست.
              </p>
            </>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            data-testid="user-dialog-cancel"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="user-dialog-confirm"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
