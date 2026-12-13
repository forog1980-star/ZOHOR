import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Info,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import {
  ACTIVE_ROLES,
  FUTURE_ROLES,
  ROLE_DEFINITION_MAP,
} from '../metadata';
import { V1_PERMISSION_MATRIX } from '../permissions';
import { SAMPLE_ADMIN_USERS } from '../sampleUserData';
import type {
  ActiveAdminRoleId,
  AdminUserRecord,
  UserFilterState,
} from '../types';
import { RoleBadge } from '../components/RoleBadge';
import {
  UserConfirmDialog,
  type UserConfirmKind,
} from '../components/UserConfirmDialog';
import { UserDetailView } from '../components/UserDetailView';
import { UserFilters } from '../components/UserFilters';
import { UserForm } from '../components/UserForm';
import { UserList } from '../components/UserList';

interface UserManagementPageProps {
  activeRole: ActiveAdminRoleId;
  onChangeActiveRole: (role: ActiveAdminRoleId) => void;
}

type UserViewMode =
  | { kind: 'list' }
  | { kind: 'detail'; userId: string }
  | { kind: 'create' }
  | { kind: 'edit'; userId: string };

const INITIAL_FILTERS: UserFilterState = {
  query: '',
  role: 'all',
  status: 'all',
};

export function UserManagementPage({
  activeRole,
  onChangeActiveRole,
}: UserManagementPageProps) {
  const [users, setUsers] = useState<AdminUserRecord[]>(() => SAMPLE_ADMIN_USERS);
  const [filters, setFilters] = useState<UserFilterState>(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState<UserViewMode>({ kind: 'list' });
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dialogState, setDialogState] = useState<{
    kind: UserConfirmKind;
    userId?: string;
    targetRole?: ActiveAdminRoleId;
  } | null>(null);

  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((u) => u.status === 'active').length,
      superAdmins: users.filter((u) => u.role === 'super_admin').length,
      contentManagers: users.filter((u) => u.role === 'content_manager').length,
    };
  }, [users]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.role !== 'all' ||
    filters.status !== 'all';

  const filteredUsers = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return users.filter((user) => {
      if (filters.role !== 'all' && user.role !== filters.role) return false;
      if (filters.status !== 'all' && user.status !== filters.status) return false;
      if (q) {
        const hay = [
          user.id,
          user.displayName,
          user.fullName,
          user.usernameOrEmail,
          user.scholarlyTag ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, filters]);

  const activeUser = useMemo(() => {
    if (viewMode.kind === 'detail' || viewMode.kind === 'edit') {
      return users.find((u) => u.id === viewMode.userId) ?? null;
    }
    return null;
  }, [users, viewMode]);

  const dialogUser = useMemo(() => {
    if (!dialogState?.userId) return null;
    return users.find((u) => u.id === dialogState.userId) ?? null;
  }, [users, dialogState]);

  const handleSaveUser = (saved: AdminUserRecord) => {
    const exists = users.some((u) => u.id === saved.id);
    setUsers((prev) =>
      exists
        ? prev.map((u) => (u.id === saved.id ? saved : u))
        : [saved, ...prev],
    );
    setIsFormDirty(false);
    setViewMode({ kind: 'detail', userId: saved.id });
    setFeedback(
      exists
        ? `اطلاعات نمایشی کاربر «${saved.displayName}» بروزرسانی شد.`
        : `کاربر آزمایشی «${saved.displayName}» با شناسه ${saved.id} ثبت شد.`,
    );
  };

  const handleConfirmDialog = () => {
    if (!dialogState) return;
    if (dialogState.kind === 'unsaved') {
      setIsFormDirty(false);
      setDialogState(null);
      setViewMode({ kind: 'list' });
      return;
    }

    if (!dialogState.userId) {
      setDialogState(null);
      return;
    }

    if (dialogState.kind === 'archive') {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === dialogState.userId ? { ...u, status: 'archived' } : u,
        ),
      );
      setFeedback('حساب آزمایشی بدون حذف دائمی به وضعیت «آرشیوشده» منتقل شد.');
    } else if (dialogState.kind === 'deactivate') {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === dialogState.userId ? { ...u, status: 'inactive' } : u,
        ),
      );
      setFeedback('حساب آزمایشی به‌صورت موقت غیرفعال شد.');
    } else if (dialogState.kind === 'activate') {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === dialogState.userId ? { ...u, status: 'active' } : u,
        ),
      );
      setFeedback('حساب آزمایشی مجدداً فعال شد.');
    } else if (dialogState.kind === 'change_role' && dialogState.targetRole) {
      const nextRole = dialogState.targetRole;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === dialogState.userId ? { ...u, role: nextRole } : u,
        ),
      );
      setFeedback(
        `نقش نمایشی کاربر به «${ROLE_DEFINITION_MAP[nextRole].label}» تغییر یافت.`,
      );
    }

    setDialogState(null);
  };

  if (viewMode.kind === 'create' || (viewMode.kind === 'edit' && activeUser)) {
    return (
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-[20px] font-semibold tracking-tight text-zohor-text">
            {viewMode.kind === 'create'
              ? 'افزودن کاربر آزمایشی جدید'
              : `ویرایش اطلاعات نمایشی: ${activeUser?.displayName}`}
          </h1>
          <p className="text-[12.5px] text-zohor-secondary">
            این فرم صرفاً داده‌های آزمایشی در حافظه موقت ایجاد می‌کند و هیچ
            حساب واقعی یا احراز هویتی ثبت نمی‌شود.
          </p>
        </header>

        <UserForm
          mode={viewMode.kind}
          initialUser={viewMode.kind === 'edit' ? activeUser : null}
          existingUsers={users}
          onDirtyChange={setIsFormDirty}
          onCancel={() => {
            if (isFormDirty) {
              setDialogState({ kind: 'unsaved' });
            } else {
              setViewMode({ kind: 'list' });
            }
          }}
          onSave={handleSaveUser}
        />

        <UserConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'unsaved'}
          user={dialogUser}
          targetRole={dialogState?.targetRole}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  if (viewMode.kind === 'detail' && activeUser) {
    return (
      <div className="space-y-5">
        {feedback && (
          <div
            role="status"
            data-testid="user-feedback-banner"
            className="flex items-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-4 py-3 text-[13px] text-zohor-text"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--zohor-status-published)' }}
              strokeWidth={1.75}
            />
            <span>{feedback}</span>
          </div>
        )}

        <UserDetailView
          user={activeUser}
          onBack={() => {
            setFeedback(null);
            setViewMode({ kind: 'list' });
          }}
          onEdit={() => {
            setFeedback(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'edit', userId: activeUser.id });
          }}
          onRequestRoleChange={(targetRole) =>
            setDialogState({
              kind: 'change_role',
              userId: activeUser.id,
              targetRole,
            })
          }
          onRequestToggleActive={() =>
            setDialogState({
              kind: activeUser.status === 'active' ? 'deactivate' : 'activate',
              userId: activeUser.id,
            })
          }
          onRequestArchive={() =>
            setDialogState({ kind: 'archive', userId: activeUser.id })
          }
        />

        <UserConfirmDialog
          open={dialogState !== null}
          kind={dialogState?.kind ?? 'archive'}
          user={dialogUser}
          targetRole={dialogState?.targetRole}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialogState(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="user-management-page">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-[21px] font-semibold tracking-tight text-zohor-text">
            مدیریت کاربران و نقش‌ها
          </h1>
          <p className="text-[13px] text-zohor-secondary">
            تعریف حساب‌های آزمایشی، تفکیک نقش‌های فعال نسخه اول و پیش‌بینی
            نقش‌های علمی آینده در پنل ZOHOR
          </p>
          <p className="text-[12px] text-zohor-secondary/90">
            تمامی کنترل‌های این بخش صرفاً نمایشی و در حافظه موقت رابط کاربری
            هستند و جایگزین احراز هویت یا کنترل دسترسی سمت سرور نیستند.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setIsFormDirty(false);
            setViewMode({ kind: 'create' });
          }}
          data-testid="user-create-btn"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap hover:bg-zohor-primary-hover"
        >
          <Plus className="h-4 w-4" strokeWidth={1.85} />
          <span>افزودن کاربر آزمایشی</span>
        </button>
      </header>

      {feedback && (
        <div
          role="status"
          data-testid="user-feedback-banner"
          className="flex items-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-4 py-3 text-[13px] text-zohor-text"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--zohor-status-published)' }}
            strokeWidth={1.75}
          />
          <span>{feedback}</span>
        </div>
      )}

      {/* KPI Strip + Role Preview Simulator */}
      <section className="zohor-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-zohor-border">
          <div className="sm:pl-4">
            <div className="text-[12px] text-zohor-secondary">کل کاربران آزمایشی</div>
            <div
              data-testid="user-stat-total"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none text-zohor-text"
            >
              {formatPersianNumber(stats.total)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">حساب‌های فعال</div>
            <div
              data-testid="user-stat-active"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-published)' }}
            >
              {formatPersianNumber(stats.active)}
            </div>
          </div>

          <div className="sm:px-4">
            <div className="text-[12px] text-zohor-secondary">مدیر کل</div>
            <div
              data-testid="user-stat-super-admin"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none text-zohor-primary"
            >
              {formatPersianNumber(stats.superAdmins)}
            </div>
          </div>

          <div className="sm:pr-4">
            <div className="text-[12px] text-zohor-secondary">مدیر محتوا</div>
            <div
              data-testid="user-stat-content-manager"
              className="zohor-numerals mt-1 text-[20px] font-semibold leading-none"
              style={{ color: 'var(--zohor-status-approved)' }}
            >
              {formatPersianNumber(stats.contentManagers)}
            </div>
          </div>
        </div>

        {/* Display-Only Role Preview Switcher */}
        <div className="flex flex-col gap-3 border-t border-zohor-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-[12px] text-zohor-secondary">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary"
              strokeWidth={1.75}
            />
            <div>
              <span className="font-medium text-zohor-text">
                پیش‌نمایش نمایشی کنترل دسترسی (فقط UI):
              </span>{' '}
              با تغییر نقش نمایشی به «مدیر محتوا»، منوی کاربران و تنظیمات پنهان
              شده و ورود مستقیم به مسیرهای غیرمجاز مسدود می‌شود.
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle p-1">
            {ACTIVE_ROLES.map((roleDef) => {
              const selected = activeRole === roleDef.id;
              return (
                <button
                  key={roleDef.id}
                  type="button"
                  onClick={() =>
                    onChangeActiveRole(roleDef.id as ActiveAdminRoleId)
                  }
                  aria-pressed={selected}
                  data-testid={`role-preview-switch-${roleDef.id}`}
                  className={`h-8 rounded-md px-3 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? 'bg-zohor-surface text-zohor-text shadow-xs'
                      : 'text-zohor-secondary hover:text-zohor-text'
                  }`}
                >
                  {roleDef.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filters & Users List */}
      <UserFilters
        filters={filters}
        totalCount={users.length}
        filteredCount={filteredUsers.length}
        hasActiveFilters={hasActiveFilters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      <UserList
        users={filteredUsers}
        hasActiveFilters={hasActiveFilters}
        onView={(user) => {
          setFeedback(null);
          setViewMode({ kind: 'detail', userId: user.id });
        }}
        onEdit={(user) => {
          setFeedback(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'edit', userId: user.id });
        }}
        onCreateNew={() => {
          setFeedback(null);
          setIsFormDirty(false);
          setViewMode({ kind: 'create' });
        }}
        onResetFilters={() => setFilters(INITIAL_FILTERS)}
      />

      {/* Roles Architecture: Active v1 vs Future Inactive Roles */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          aria-label="نقش‌های فعال و آینده"
          className="zohor-card p-5 space-y-4 lg:col-span-6"
        >
          <div className="border-b border-zohor-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-zohor-text">
              معماری نقش‌ها (نسخه اول و نقش‌های آینده)
            </h2>
            <p className="mt-0.5 text-[12px] text-zohor-secondary">
              در نسخه اول صرفاً دو نقش «مدیر کل» و «مدیر محتوا» فعال هستند.
            </p>
          </div>

          <div className="space-y-2.5">
            {ACTIVE_ROLES.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-zohor-border bg-zohor-surface p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <RoleBadge role={r.id} compact />
                  <span
                    className="text-[11px] font-medium"
                    style={{ color: 'var(--zohor-status-published)' }}
                  >
                    {r.availabilityLabel}
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-6 text-zohor-secondary">
                  {r.description}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-zohor-border pt-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-text">
              <Lock className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.75} />
              <span>نقش‌های آینده (غیرفعال / در انتظار راه‌اندازی)</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FUTURE_ROLES.map((r) => (
                <div
                  key={r.id}
                  data-testid={`future-role-card-${r.id}`}
                  className="rounded-lg border border-dashed border-zohor-border bg-zohor-cream-subtle/60 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-zohor-text">
                      {r.label}
                    </span>
                    <span className="text-[10.5px] text-zohor-secondary">
                      در انتظار راه‌اندازی
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-5 text-zohor-secondary">
                    {r.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Permissions Matrix */}
        <section
          aria-label="ماتریس دسترسی نمایشی نسخه اول"
          className="zohor-card p-5 space-y-4 lg:col-span-6"
        >
          <div className="border-b border-zohor-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-zohor-text">
              ماتریس دسترسی نمایشی نسخه اول
            </h2>
            <p className="mt-0.5 text-[12px] text-zohor-secondary">
              مقایسه نمایشی محدوده دسترسی «مدیر کل» و «مدیر محتوا» در رابط کاربری
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-[12px]">
              <thead>
                <tr className="border-b border-zohor-border text-zohor-secondary">
                  <th className="py-2 pl-2 font-medium">حوزه عملکرد</th>
                  <th className="w-20 py-2 text-center font-medium">مدیر کل</th>
                  <th className="w-24 py-2 text-center font-medium">مدیر محتوا</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zohor-border/70">
                {V1_PERMISSION_MATRIX.map((row) => (
                  <tr key={row.area}>
                    <td className="py-2.5 pl-2">
                      <div className="font-medium text-zohor-text">{row.area}</div>
                      <div className="text-[11px] text-zohor-secondary">
                        {row.note}
                      </div>
                    </td>
                    <td className="py-2.5 text-center">
                      {row.superAdmin ? (
                        <span
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                          style={{
                            color: 'var(--zohor-status-published)',
                            backgroundColor:
                              'color-mix(in srgb, var(--zohor-status-published) 12%, transparent)',
                          }}
                          aria-label="مجاز"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        </span>
                      ) : (
                        <Minus className="mx-auto h-3.5 w-3.5 text-zohor-secondary" />
                      )}
                    </td>
                    <td className="py-2.5 text-center">
                      {row.contentManager ? (
                        <span
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                          style={{
                            color: 'var(--zohor-status-published)',
                            backgroundColor:
                              'color-mix(in srgb, var(--zohor-status-published) 12%, transparent)',
                          }}
                          aria-label="مجاز"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        </span>
                      ) : (
                        <span
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                          style={{
                            color: 'var(--zohor-status-revision)',
                            backgroundColor:
                              'color-mix(in srgb, var(--zohor-status-revision) 10%, transparent)',
                          }}
                          aria-label="غیرمجاز"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-zohor-border bg-zohor-cream-subtle p-3 text-[11.5px] leading-6 text-zohor-secondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-zohor-primary" strokeWidth={1.75} />
            <span>
              اعمال واقعی احراز هویت، نشست‌ها، مجوزهای سمت سرور و RLS صرفاً در
              مراحل زیرساختی Backend پیاده‌سازی خواهد شد.
            </span>
          </div>
        </section>
      </div>

      <UserConfirmDialog
        open={dialogState !== null}
        kind={dialogState?.kind ?? 'archive'}
        user={dialogUser}
        targetRole={dialogState?.targetRole}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogState(null)}
      />
    </div>
  );
}
