import { Eye, Pencil, UserPlus } from 'lucide-react';
import type { AdminUserRecord } from '../types';
import { RoleBadge } from './RoleBadge';
import { UserStatusBadge } from './UserStatusBadge';

interface UserListProps {
  users: AdminUserRecord[];
  hasActiveFilters: boolean;
  onView: (user: AdminUserRecord) => void;
  onEdit: (user: AdminUserRecord) => void;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function UserList({
  users,
  hasActiveFilters,
  onView,
  onEdit,
  onCreateNew,
  onResetFilters,
}: UserListProps) {
  if (users.length === 0) {
    return (
      <section className="zohor-card p-10 text-center">
        <p className="text-[14.5px] font-semibold text-zohor-text">
          {hasActiveFilters
            ? 'هیچ کاربری با فیلترهای انتخاب‌شده یافت نشد'
            : 'هیچ کاربر آزمایشی ثبت نشده است'}
        </p>
        <div className="mt-4 flex justify-center">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              بازنشانی فیلترها
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              <UserPlus className="h-4 w-4" strokeWidth={1.75} />
              <span>افزودن کاربر آزمایشی</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="فهرست کاربران آزمایشی پنل مدیریت"
      className="zohor-card overflow-hidden"
    >
      {/* Desktop Table */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-right">
          <thead>
            <tr className="border-b border-zohor-border bg-zohor-cream-subtle/80 text-[12px] font-medium text-zohor-secondary">
              <th className="w-[30%] px-4 py-3 font-medium">کاربر و شناسه</th>
              <th className="w-[24%] px-3 py-3 font-medium">نام کاربری / ایمیل آزمایشی</th>
              <th className="w-[14%] px-3 py-3 font-medium">نقش فعال</th>
              <th className="w-[11%] px-3 py-3 font-medium">وضعیت</th>
              <th className="w-[11%] px-3 py-3 font-medium">آخرین فعالیت</th>
              <th className="w-[10%] px-3 py-3 text-center font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zohor-border/75">
            {users.map((user) => (
              <tr
                key={user.id}
                data-testid={`user-row-${user.id}`}
                className="transition-colors hover:bg-zohor-cream-subtle/45"
              >
                <td className="px-4 py-3.5 align-top">
                  <button
                    type="button"
                    onClick={() => onView(user)}
                    className="block w-full truncate text-right text-[13px] font-semibold text-zohor-text hover:text-zohor-primary"
                  >
                    {user.displayName}
                  </button>
                  <div className="mt-0.5 truncate text-[11.5px] text-zohor-secondary">
                    {user.fullName} ·{' '}
                    <span className="font-mono" dir="ltr">
                      {user.id}
                    </span>
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div
                    className="truncate font-mono text-[12px] text-zohor-text"
                    dir="ltr"
                  >
                    {user.usernameOrEmail}
                  </div>
                  {user.scholarlyTag && (
                    <div className="mt-0.5 truncate text-[11px] text-zohor-secondary">
                      {user.scholarlyTag}
                    </div>
                  )}
                </td>

                <td className="px-3 py-3.5 align-top">
                  <RoleBadge role={user.role} compact />
                </td>

                <td className="px-3 py-3.5 align-top">
                  <UserStatusBadge status={user.status} compact />
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="zohor-numerals text-[11.5px] text-zohor-secondary">
                    {user.lastActivityLabel}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-top">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(user)}
                      aria-label={`مشاهده ${user.displayName}`}
                      title="مشاهده جزئیات"
                      data-testid={`user-view-${user.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                      aria-label={`ویرایش ${user.displayName}`}
                      title="ویرایش"
                      data-testid={`user-edit-${user.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tablet & Mobile Card List */}
      <div className="divide-y divide-zohor-border lg:hidden">
        {users.map((user) => (
          <article key={user.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onView(user)}
                  className="block w-full truncate text-right text-[13.5px] font-semibold text-zohor-text hover:text-zohor-primary"
                >
                  {user.displayName}
                </button>
                <div className="mt-0.5 text-[11.5px] text-zohor-secondary">
                  {user.fullName}
                </div>
              </div>
              <UserStatusBadge status={user.status} compact />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <RoleBadge role={user.role} compact />
              <span className="truncate font-mono text-zohor-secondary" dir="ltr">
                {user.usernameOrEmail}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-zohor-border/70 pt-2.5 text-[11.5px] text-zohor-secondary">
              <span className="zohor-numerals">{user.lastActivityLabel}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onView(user)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text"
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>جزئیات</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(user)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] font-medium text-zohor-text"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>ویرایش</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
