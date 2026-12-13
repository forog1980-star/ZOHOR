import {
  Archive,
  ArrowRight,
  Pencil,
  Shield,
  UserCheck,
  UserX,
} from 'lucide-react';
import { ACTIVE_ROLES, ROLE_DEFINITION_MAP } from '../metadata';
import type { ActiveAdminRoleId, AdminUserRecord } from '../types';
import { RoleBadge } from './RoleBadge';
import { UserStatusBadge } from './UserStatusBadge';

interface UserDetailViewProps {
  user: AdminUserRecord;
  onBack: () => void;
  onEdit: () => void;
  onRequestRoleChange: (targetRole: ActiveAdminRoleId) => void;
  onRequestToggleActive: () => void;
  onRequestArchive: () => void;
}

export function UserDetailView({
  user,
  onBack,
  onEdit,
  onRequestRoleChange,
  onRequestToggleActive,
  onRequestArchive,
}: UserDetailViewProps) {
  const roleDef = ROLE_DEFINITION_MAP[user.role];
  const alternateRole: ActiveAdminRoleId =
    user.role === 'super_admin' ? 'content_manager' : 'super_admin';

  return (
    <div className="space-y-5" data-testid="user-detail-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="user-detail-back"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          <span>بازگشت به فهرست کاربران</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            data-testid="user-detail-edit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>ویرایش اطلاعات نمایشی</span>
          </button>

          {user.status !== 'archived' && (
            <>
              <button
                type="button"
                onClick={onRequestToggleActive}
                data-testid="user-detail-toggle-status"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
              >
                {user.status === 'active' ? (
                  <>
                    <UserX className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>غیرفعال‌سازی آزمایشی</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>فعال‌سازی آزمایشی</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onRequestArchive}
                data-testid="user-detail-archive"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
              >
                <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>آرشیو حساب</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="zohor-card p-5 sm:p-6 space-y-4 lg:col-span-7">
          <div className="space-y-2 border-b border-zohor-border pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} />
              <UserStatusBadge status={user.status} />
            </div>
            <h2 className="text-[18px] font-semibold text-zohor-text">
              {user.displayName}
            </h2>
            <p className="text-[13px] text-zohor-secondary">{user.fullName}</p>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-[12.5px] sm:grid-cols-2">
            <div>
              <dt className="text-zohor-secondary">شناسه پایدار کاربر</dt>
              <dd className="mt-0.5 font-mono text-zohor-text" dir="ltr">
                {user.id}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">نام کاربری / ایمیل آزمایشی</dt>
              <dd className="mt-0.5 font-mono text-zohor-text" dir="ltr">
                {user.usernameOrEmail}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">تاریخ ایجاد حساب آزمایشی</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {user.createdAtLabel}
              </dd>
            </div>
            <div>
              <dt className="text-zohor-secondary">آخرین فعالیت آزمایشی</dt>
              <dd className="zohor-numerals mt-0.5 text-zohor-text">
                {user.lastActivityLabel}
              </dd>
            </div>
            {user.scholarlyTag && (
              <div className="sm:col-span-2">
                <dt className="text-zohor-secondary">برچسب مسئولیت پژوهشی (نمایشی)</dt>
                <dd className="mt-0.5 text-zohor-text">{user.scholarlyTag}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-zohor-secondary">توضیحات مدیریتی</dt>
              <dd className="mt-1 leading-7 text-zohor-text/90">
                {user.adminNotes || 'توضیح مدیریتی ثبت نشده است.'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="zohor-card p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-zohor-border pb-3">
            <Shield className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <h3 className="text-[14.5px] font-semibold text-zohor-text">
              دامنه نقش فعال و تغییر نقش مجاز
            </h3>
          </div>

          <p className="text-[12.5px] leading-6 text-zohor-secondary">
            {roleDef.description}
          </p>

          <div className="space-y-2 text-[12px]">
            <div className="font-medium text-zohor-text">بخش‌های مجاز نمایشی:</div>
            <ul className="list-disc space-y-1 pr-5 text-zohor-secondary">
              {roleDef.allowedAreas.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {roleDef.restrictedAreas.length > 0 && (
            <div className="space-y-2 border-t border-zohor-border pt-3 text-[12px]">
              <div className="font-medium text-zohor-text">
                محدودیت‌های نمایشی این نقش:
              </div>
              <ul className="list-disc space-y-1 pr-5 text-zohor-secondary">
                {roleDef.restrictedAreas.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {user.status !== 'archived' && (
            <div className="border-t border-zohor-border pt-4 space-y-2">
              <div className="text-[12px] font-medium text-zohor-text">
                تغییر نقش در محدوده نقش‌های فعال نسخه اول (
                {ACTIVE_ROLES.map((r) => r.label).join(' / ')})
              </div>
              <button
                type="button"
                onClick={() => onRequestRoleChange(alternateRole)}
                data-testid="user-detail-change-role"
                className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3.5 text-[12.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream"
              >
                تغییر نقش نمایشی به «{ROLE_DEFINITION_MAP[alternateRole].label}»
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
