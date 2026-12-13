import { Bell, ExternalLink, Menu, PanelRightOpen, UserRound } from 'lucide-react';
import type { AdminLocaleDictionary } from '../i18n/fa';

interface AdminTopbarProps {
  currentPageTitle: string;
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onOpenMobileDrawer: () => void;
  onOpenPublicSiteNotice: () => void;
  dictionary: AdminLocaleDictionary;
}

export function AdminTopbar({
  currentPageTitle,
  sidebarCollapsed,
  onExpandSidebar,
  onOpenMobileDrawer,
  onOpenPublicSiteNotice,
  dictionary,
}: AdminTopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 sm:h-16 shrink-0 items-center justify-between gap-4 border-b border-zohor-border bg-zohor-surface/95 px-4 sm:px-6 lg:px-8 backdrop-blur-[2px]">
      {/* Start Zone: Navigation trigger + Page Title & Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          aria-label={dictionary.sidebar.openDrawerLabel}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-text transition-colors duration-150 hover:bg-zohor-cream-subtle lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandSidebar}
            aria-label={dictionary.sidebar.expandLabel}
            title={dictionary.sidebar.expandLabel}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-text lg:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <PanelRightOpen className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}

        <div className="min-w-0">
          <nav
            aria-label="مسیر راهنما"
            className="hidden sm:flex items-center gap-1.5 text-[11.5px] text-zohor-secondary leading-none"
          >
            <span className="whitespace-nowrap">{dictionary.topbar.rootBreadcrumb}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate text-zohor-primary">{currentPageTitle}</span>
          </nav>
          <div className="truncate text-[14.5px] sm:text-[15px] font-semibold text-zohor-text sm:mt-1 leading-snug">
            {currentPageTitle}
          </div>
        </div>
      </div>

      {/* End Zone: Public site button + Display-only notifications + Sample Profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenPublicSiteNotice}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-3 sm:px-3.5 text-[12.5px] font-medium text-zohor-text whitespace-nowrap shrink-0 transition-all duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <ExternalLink className="h-3.5 w-3.5 text-zohor-primary shrink-0" strokeWidth={1.75} />
          <span className="hidden md:inline">{dictionary.topbar.viewPublicSite}</span>
          <span className="md:hidden">سایت عمومی</span>
        </button>

        {/* Display-only & disabled notifications control per Phase 1 specification */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label={dictionary.topbar.notificationsDisabledHint}
          title={dictionary.topbar.notificationsDisabledHint}
          className="inline-flex h-9 w-9 shrink-0 cursor-not-allowed items-center justify-center rounded-lg border border-zohor-border/70 bg-zohor-cream-subtle/60 text-zohor-secondary/60"
        >
          <Bell className="h-4 w-4" strokeWidth={1.65} />
        </button>

        <div className="h-5 w-px bg-zohor-border hidden sm:block" aria-hidden="true" />

        {/* Sample User Profile */}
        <div className="flex items-center gap-2.5 pr-0.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zohor-border bg-zohor-cream text-zohor-primary"
            aria-hidden="true"
          >
            <UserRound className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="hidden sm:block text-right leading-tight">
            <div className="whitespace-nowrap text-[13px] font-medium text-zohor-text">
              {dictionary.topbar.sampleUserName}
            </div>
            <div className="mt-0.5 whitespace-nowrap text-[11px] text-zohor-secondary">
              {dictionary.topbar.sampleUserRole}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
