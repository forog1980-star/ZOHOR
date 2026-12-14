import { useEffect, useState, type ReactNode } from 'react';
import { Globe, X } from 'lucide-react';
import type { AdminLocaleDictionary } from '../i18n/fa';
import type { AdminNavItem, AdminRouteId } from '../types/admin';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';

interface AdminLayoutProps {
  navItems: AdminNavItem[];
  activeRoute: AdminRouteId;
  onSelectRoute: (route: AdminRouteId) => void;
  dictionary: AdminLocaleDictionary;
  onOpenPublicSite?: () => void;
  children: ReactNode;
}

export function AdminLayout({
  navItems,
  activeRoute,
  onSelectRoute,
  dictionary,
  onOpenPublicSite,
  children,
}: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [publicSiteModalOpen, setPublicSiteModalOpen] = useState(false);

  const currentNavItem =
    navItems.find((item) => item.id === activeRoute) ?? navItems[0];

  useEffect(() => {
    if (!publicSiteModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPublicSiteModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [publicSiteModalOpen]);

  return (
    <div
      dir={dictionary.dir}
      lang={dictionary.locale}
      className="flex min-h-screen w-full bg-zohor-bg text-zohor-text"
    >
      <AdminSidebar
        navItems={navItems}
        activeRoute={activeRoute}
        onSelectRoute={onSelectRoute}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        dictionary={dictionary}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          currentPageTitle={currentNavItem.label}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          onOpenPublicSiteNotice={() => {
            if (onOpenPublicSite) {
              onOpenPublicSite();
            } else {
              setPublicSiteModalOpen(true);
            }
          }}
          dictionary={dictionary}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
      </div>

      {/* Honest informational modal for "مشاهده سایت عمومی" in Phase 1 */}
      {publicSiteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="zohor-public-site-modal-title"
        >
          <div
            className="absolute inset-0 bg-zohor-text/25 backdrop-blur-[1px]"
            onClick={() => setPublicSiteModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_16px_40px_-16px_rgba(64,54,46,0.2)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
                  <Globe className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </div>
                <h2
                  id="zohor-public-site-modal-title"
                  className="text-[15.5px] font-semibold text-zohor-text"
                >
                  {dictionary.publicSiteModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPublicSiteModalOpen(false)}
                aria-label={dictionary.publicSiteModal.closeLabel}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[13.5px] leading-7 text-zohor-text/90">
              <p>{dictionary.publicSiteModal.description}</p>
              <p className="text-[12.5px] text-zohor-secondary">
                {dictionary.publicSiteModal.phaseDetail}
              </p>
            </div>

            <div className="mt-6 flex justify-end border-t border-zohor-border pt-4">
              <button
                type="button"
                onClick={() => setPublicSiteModalOpen(false)}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
              >
                {dictionary.publicSiteModal.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
