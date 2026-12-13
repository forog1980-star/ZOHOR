import { HelpCircle, MessageSquareText, ShieldCheck } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { ADMIN_ROLE_POLICIES } from '../metadata';
import type { AdminRolePreview, InteractionTabId } from '../types';

interface InteractionTabsProps {
  activeTab: InteractionTabId;
  commentsCount: number;
  questionsCount: number;
  activeRole: AdminRolePreview;
  onSelectTab: (tab: InteractionTabId) => void;
  onChangeRole: (role: AdminRolePreview) => void;
}

export function InteractionTabs({
  activeTab,
  commentsCount,
  questionsCount,
  activeRole,
  onSelectTab,
  onChangeRole,
}: InteractionTabsProps) {
  const rolePolicy = ADMIN_ROLE_POLICIES[activeRole];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Primary Module Tabs */}
        <div
          role="tablist"
          aria-label="بخش‌های مدیریت تعاملات کاربران"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zohor-border bg-zohor-surface p-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-interactions-comments"
            aria-selected={activeTab === 'comments'}
            onClick={() => onSelectTab('comments')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary ${
              activeTab === 'comments'
                ? 'bg-zohor-cream text-zohor-text'
                : 'text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text'
            }`}
          >
            <MessageSquareText className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <span>نظرات و پاسخ‌های کاربران</span>
            <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
              ({formatPersianNumber(commentsCount)})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-interactions-questions"
            aria-selected={activeTab === 'questions'}
            onClick={() => onSelectTab('questions')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary ${
              activeTab === 'questions'
                ? 'bg-zohor-cream text-zohor-text'
                : 'text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text'
            }`}
          >
            <HelpCircle className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
            <span>پرسش‌ها و پاسخ رسمی ZOHOR</span>
            <span className="zohor-numerals text-[11.5px] text-zohor-secondary">
              ({formatPersianNumber(questionsCount)})
            </span>
          </button>
        </div>

        {/* Architectural UI Role Preview Selector (Strictly 2 active v1 roles) */}
        <div
          aria-label="پیش‌نمایش نقش مدیریتی در رابط کاربری"
          className="inline-flex items-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-3 py-1.5"
        >
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-zohor-secondary whitespace-nowrap">
            <ShieldCheck className="h-3.5 w-3.5 text-zohor-primary" strokeWidth={1.75} />
            <span>نقش نمایشی:</span>
          </span>
          <div className="inline-flex items-center rounded-lg bg-zohor-cream-subtle p-0.5">
            <button
              type="button"
              data-testid="role-preview-super-admin"
              aria-pressed={activeRole === 'super_admin'}
              onClick={() => onChangeRole('super_admin')}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                activeRole === 'super_admin'
                  ? 'bg-zohor-surface text-zohor-text shadow-2xs'
                  : 'text-zohor-secondary hover:text-zohor-text'
              }`}
            >
              مدیر کل
            </button>
            <button
              type="button"
              data-testid="role-preview-content-manager"
              aria-pressed={activeRole === 'content_manager'}
              onClick={() => onChangeRole('content_manager')}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                activeRole === 'content_manager'
                  ? 'bg-zohor-surface text-zohor-text shadow-2xs'
                  : 'text-zohor-secondary hover:text-zohor-text'
              }`}
            >
              مدیر محتوا
            </button>
          </div>
        </div>
      </div>

      {/* Transparent Role Boundary Strip (Frontend-only architectural notice) */}
      <div
        data-testid="role-boundary-notice"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zohor-border bg-zohor-cream-subtle/55 px-4 py-2.5 text-right text-[12px] text-zohor-secondary"
      >
        <div>
          <span className="font-semibold text-zohor-text">
            محدوده دسترسی {rolePolicy.label}:
          </span>{' '}
          <span>{rolePolicy.scopeSummary}</span>
        </div>
        {rolePolicy.restrictedCapabilities.length > 0 && (
          <div
            data-testid="content-manager-restrictions"
            className="text-[11.5px] text-[#7A5934]"
          >
            غیرمجاز در رابط کاربری: {rolePolicy.restrictedCapabilities.join(' · ')} (نمایشی بدون احراز هویت واقعی)
          </div>
        )}
      </div>
    </div>
  );
}
