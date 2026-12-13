import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Lock, Save } from 'lucide-react';
import {
  ACTIVE_ROLES,
  formatUserTimestamp,
  FUTURE_ROLES,
  isDuplicateUserId,
  isValidUserIdFormat,
  USER_STATUSES,
} from '../metadata';
import type {
  ActiveAdminRoleId,
  AdminUserRecord,
  UserAccountStatus,
} from '../types';

interface UserFormProps {
  mode: 'create' | 'edit';
  initialUser: AdminUserRecord | null;
  existingUsers: AdminUserRecord[];
  onDirtyChange: (dirty: boolean) => void;
  onCancel: () => void;
  onSave: (user: AdminUserRecord) => void;
}

export function UserForm({
  mode,
  initialUser,
  existingUsers,
  onDirtyChange,
  onCancel,
  onSave,
}: UserFormProps) {
  const [id, setId] = useState(initialUser?.id ?? '');
  const [displayName, setDisplayName] = useState(initialUser?.displayName ?? '');
  const [fullName, setFullName] = useState(initialUser?.fullName ?? '');
  const [usernameOrEmail, setUsernameOrEmail] = useState(
    initialUser?.usernameOrEmail ?? '',
  );
  const [role, setRole] = useState<ActiveAdminRoleId>(
    initialUser?.role ?? 'content_manager',
  );
  const [status, setStatus] = useState<UserAccountStatus>(
    initialUser?.status ?? 'active',
  );
  const [scholarlyTag, setScholarlyTag] = useState(
    initialUser?.scholarlyTag ?? '',
  );
  const [adminNotes, setAdminNotes] = useState(initialUser?.adminNotes ?? '');
  const [errors, setErrors] = useState<string[]>([]);

  const markDirty = () => onDirtyChange(true);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: string[] = [];

    const trimmedId = id.trim().toLowerCase();
    if (!trimmedId) {
      nextErrors.push('شناسه کاربر الزامی است.');
    } else if (!isValidUserIdFormat(trimmedId)) {
      nextErrors.push(
        'شناسه کاربر فقط باید شامل حروف کوچک انگلیسی، عدد و خط تیره باشد (مثلاً usr-content-07).',
      );
    } else if (isDuplicateUserId(existingUsers, trimmedId, initialUser?.id)) {
      nextErrors.push(`شناسه «${trimmedId}» قبلاً ثبت شده است.`);
    }

    if (!displayName.trim()) {
      nextErrors.push('نام نمایشی الزامی است.');
    }
    if (!fullName.trim()) {
      nextErrors.push('نام و نام خانوادگی (آزمایشی) الزامی است.');
    }
    if (!usernameOrEmail.trim()) {
      nextErrors.push('نام کاربری یا ایمیل آزمایشی الزامی است.');
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    const now = new Date();
    const saved: AdminUserRecord = {
      id: mode === 'edit' && initialUser ? initialUser.id : trimmedId,
      displayName: displayName.trim(),
      fullName: fullName.trim(),
      usernameOrEmail: usernameOrEmail.trim(),
      role,
      scholarlyTag: scholarlyTag.trim() || undefined,
      status,
      createdAt: initialUser?.createdAt ?? now.toISOString(),
      createdAtLabel: initialUser?.createdAtLabel ?? formatUserTimestamp(now),
      lastActivityLabel:
        initialUser?.lastActivityLabel ?? 'تازه‌ثبت‌شده (نمایشی)',
      adminNotes: adminNotes.trim(),
      isSampleData: true,
    };

    setErrors([]);
    onSave(saved);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
      data-testid="user-form"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          data-testid="user-form-cancel"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          <span>بازگشت به فهرست کاربران</span>
        </button>

        <button
          type="submit"
          data-testid="user-form-submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          <Save className="h-4 w-4" strokeWidth={1.75} />
          <span>
            {mode === 'create' ? 'ثبت کاربر آزمایشی' : 'ذخیره تغییرات نمایشی'}
          </span>
        </button>
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          data-testid="user-form-errors"
          className="rounded-xl border p-4 text-[12.5px]"
          style={{
            borderColor:
              'color-mix(in srgb, var(--zohor-status-revision) 45%, transparent)',
            backgroundColor:
              'color-mix(in srgb, var(--zohor-status-revision) 7%, white)',
          }}
        >
          <div
            className="flex items-center gap-2 font-semibold"
            style={{ color: 'var(--zohor-status-revision)' }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>لطفاً خطاهای زیر را اصلاح کنید:</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pr-5 text-zohor-text/90">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <section className="zohor-card p-5 space-y-4">
        <h3 className="border-b border-zohor-border pb-3 text-[14.5px] font-semibold text-zohor-text">
          اطلاعات حساب نمایشی (بدون تولید داده شخصی واقعی)
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="user-id"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              شناسه کاربر <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="user-id"
              data-testid="user-input-id"
              type="text"
              dir="ltr"
              disabled={mode === 'edit'}
              value={id}
              onChange={(e) => {
                markDirty();
                setId(e.target.value);
              }}
              placeholder="usr-content-07"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text disabled:bg-zohor-cream-subtle disabled:text-zohor-secondary focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="user-username"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نام کاربری / ایمیل آزمایشی <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="user-username"
              data-testid="user-input-email"
              type="text"
              dir="ltr"
              value={usernameOrEmail}
              onChange={(e) => {
                markDirty();
                setUsernameOrEmail(e.target.value);
              }}
              placeholder="editor.demo@zohor-sample.local"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="user-display-name"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نام نمایشی <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="user-display-name"
              data-testid="user-input-display-name"
              type="text"
              value={displayName}
              onChange={(e) => {
                markDirty();
                setDisplayName(e.target.value);
              }}
              placeholder="مثلاً همکار تحریریه (نمونه ۷)"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="user-full-name"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نام و نام خانوادگی (آزمایشی) <span className="text-zohor-primary">*</span>
            </label>
            <input
              id="user-full-name"
              data-testid="user-input-full-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                markDirty();
                setFullName(e.target.value);
              }}
              placeholder="مثلاً حساب آزمایشی تحریریه — نمونه ز"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="user-role"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              نقش فعال نسخه اول
            </label>
            <select
              id="user-role"
              data-testid="user-input-role"
              value={role}
              onChange={(e) => {
                markDirty();
                setRole(e.target.value as ActiveAdminRoleId);
              }}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {ACTIVE_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} ({r.availabilityLabel})
                </option>
              ))}
              {FUTURE_ROLES.map((r) => (
                <option key={r.id} value={r.id} disabled>
                  {r.label} — {r.availabilityLabel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="user-status"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              وضعیت حساب
            </label>
            <select
              id="user-status"
              data-testid="user-input-status"
              value={status}
              onChange={(e) => {
                markDirty();
                setStatus(e.target.value as UserAccountStatus);
              }}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {USER_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="user-scholarly-tag"
              className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
            >
              برچسب مسئولیت پژوهشی (اختیاری)
            </label>
            <input
              id="user-scholarly-tag"
              type="text"
              value={scholarlyTag}
              onChange={(e) => {
                markDirty();
                setScholarlyTag(e.target.value);
              }}
              placeholder="مثلاً ارزیاب اولیه متون (نمونه)"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3.5 py-2.5 text-[12px] text-zohor-secondary">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zohor-primary" strokeWidth={1.75} />
          <span>
            نقش‌های آینده ({FUTURE_ROLES.map((r) => r.label).join('، ')}) در
            معماری پیش‌بینی شده‌اند اما در نسخه اول غیرفعال و غیرقابل انتخاب
            هستند.
          </span>
        </div>

        <div>
          <label
            htmlFor="user-notes"
            className="mb-1.5 block text-[12.5px] font-medium text-zohor-text"
          >
            توضیحات مدیریتی
          </label>
          <textarea
            id="user-notes"
            data-testid="user-input-notes"
            rows={3}
            value={adminNotes}
            onChange={(e) => {
              markDirty();
              setAdminNotes(e.target.value);
            }}
            placeholder="توضیح درباره محدوده وظایف آزمایشی یا یادداشت مدیریتی..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </section>
    </form>
  );
}
