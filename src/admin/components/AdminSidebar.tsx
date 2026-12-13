import { useEffect } from 'react';
import {
  BookOpenText,
  ChevronRight,
  LayoutDashboard,
  MessageSquareText,
  PanelTop,
  Settings,
  X,
} from 'lucide-react';
import type { AdminLocaleDictionary } from '../i18n/fa';
import type { AdminNavItem, AdminRouteId } from '../types/admin';
import { ZohorMark } from './ZohorMark';

interface AdminSidebarProps {
  navItems: AdminNavItem[];
  activeRoute: AdminRouteId;
  onSelectRoute: (route: AdminRouteId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  dictionary: AdminLocaleDictionary;
}

function NavIcon({ icon, active }: { icon: AdminNavItem['icon']; active: boolean }) {
  const className = `h-[18px] w-[18px] shrink-0 transition-colors duration-150 ${
    active ? 'text-zohor-primary' : 'text-zohor-secondary group-hover:text-zohor-text'
  }`;

  switch (icon) {
    case 'dashboard':
      return <LayoutDashboard className={className} strokeWidth={1.7} />;
    case 'content':
      return <BookOpenText className={className} strokeWidth={1.7} />;
    case 'banners':
      return <PanelTop className={className} strokeWidth={1.7} />;
    case 'comments':
      return <MessageSquareText className={className} strokeWidth={1.7} />;
    case 'settings':
      return <Settings className={className} strokeWidth={1.7} />;
  }
}

export function AdminSidebar({
  navItems,
  activeRoute,
  onSelectRoute,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  dictionary,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (routeId: AdminRouteId) => {
    onSelectRoute(routeId);
    onCloseMobile();
  };

  const renderNavList = (isCollapsed: boolean) => (
    <nav
      aria-label={dictionary.sidebar.navigationAriaLabel}
      className="flex-1 overflow-y-auto px-3 py-5"
    >
      <ul className="space-y-1">
        {navItems.map((item) => {
          const isActive = item.id === activeRoute;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`group flex w-full items-center rounded-lg text-right transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary ${
                  isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'bg-zohor-cream text-zohor-text font-medium'
                    : 'text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text font-normal'
                }`}
              >
                <NavIcon icon={item.icon} active={isActive} />
                {!isCollapsed && (
                  <span className="truncate whitespace-nowrap text-[13.5px] leading-none">
                    {item.label}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar (right-docked in RTL) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-l border-zohor-border bg-zohor-surface transition-[width] duration-200 ease-out ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-[252px]'
        }`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-zohor-border ${
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          }`}
        >
          <ZohorMark
            collapsed={collapsed}
            wordmark={dictionary.brand.wordmark}
            subtitle={dictionary.brand.subtitle}
          />
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={dictionary.sidebar.collapseLabel}
              title={dictionary.sidebar.collapseLabel}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {renderNavList(collapsed)}

        {!collapsed && (
          <div className="shrink-0 border-t border-zohor-border px-3 py-3">
            <div className="px-2 py-0.5 text-[11.5px] leading-relaxed text-zohor-secondary">
              <div className="truncate font-medium text-zohor-text/80">
                {dictionary.brand.encyclopediaTitle}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-zohor-secondary">
                {dictionary.sidebar.phaseFootnote}
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Drawer Overlay */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-200 ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-zohor-text/25 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label={dictionary.sidebar.navigationAriaLabel}
          style={{ boxShadow: 'var(--zohor-shadow-drawer)' }}
          className={`absolute inset-y-0 right-0 flex w-[272px] max-w-[82vw] flex-col border-l border-zohor-border bg-zohor-surface transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-zohor-border px-4">
            <ZohorMark
              wordmark={dictionary.brand.wordmark}
              subtitle={dictionary.brand.subtitle}
            />
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={dictionary.sidebar.closeDrawerLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>

          {renderNavList(false)}

          <div className="shrink-0 border-t border-zohor-border px-5 py-3.5 text-[11.5px] text-zohor-secondary">
            <div className="font-medium text-zohor-text/80">
              {dictionary.brand.encyclopediaTitle}
            </div>
            <div className="mt-0.5 text-[11px]">{dictionary.sidebar.phaseFootnote}</div>
          </div>
        </aside>
      </div>
    </>
  );
}
