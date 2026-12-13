import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { BannerManagementPage } from './banners/pages/BannerManagementPage';
import { AdminLayout } from './components/AdminLayout';
import { SectionPlaceholderPage } from './components/SectionPlaceholderPage';
import { ContentManagementPage } from './content/pages/ContentManagementPage';
import { InteractionManagementPage } from './interactions/pages/InteractionManagementPage';
import type { AdminRolePreview } from './interactions/types';
import { faLocale } from './i18n/fa';
import { MediaManagementPage } from './media/pages/MediaManagementPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResearchWorkflowPage } from './research-workflow/pages/ResearchWorkflowPage';
import { SourceManagementPage } from './sources/pages/SourceManagementPage';
import { TopicManagementPage } from './topics/pages/TopicManagementPage';
import type { AdminRouteId } from './types/admin';
import { UserManagementPage } from './users/pages/UserManagementPage';
import {
  canRoleAccessRoute,
  getRestrictedRouteReason,
} from './users/permissions';

const VALID_ROUTES: ReadonlySet<string> = new Set<AdminRouteId>([
  'dashboard',
  'content',
  'topics',
  'sources',
  'media',
  'banners',
  'comments',
  'users',
  'research_workflow',
  'settings',
]);

function readRouteFromHash(): AdminRouteId {
  if (typeof window === 'undefined') return 'dashboard';
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_ROUTES.has(raw)) {
    return raw as AdminRouteId;
  }
  return 'dashboard';
}

export function AdminApp() {
  const [activeRoute, setActiveRoute] = useState<AdminRouteId>(() =>
    readRouteFromHash(),
  );
  const [actionContextNote, setActionContextNote] = useState<string | null>(
    null,
  );
  const [activeRole, setActiveRole] = useState<AdminRolePreview>('super_admin');

  useEffect(() => {
    const handleHashChange = () => {
      setActiveRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const visibleNavItems = useMemo(
    () =>
      faLocale.navItems.filter((item) =>
        canRoleAccessRoute(activeRole, item.id),
      ),
    [activeRole],
  );

  const roleDictionary = useMemo(() => {
    if (activeRole === 'super_admin') {
      return faLocale;
    }
    return {
      ...faLocale,
      topbar: {
        ...faLocale.topbar,
        sampleUserName: 'مدیر محتوا',
      },
    };
  }, [activeRole]);

  const handleSelectRoute = (route: AdminRouteId, contextNote?: string) => {
    if (!canRoleAccessRoute(activeRole, route)) {
      setActiveRoute(route);
      if (typeof window !== 'undefined') {
        window.location.hash = `#${route}`;
      }
      return;
    }
    setActiveRoute(route);
    setActionContextNote(contextNote ?? null);
    if (typeof window !== 'undefined') {
      window.location.hash = `#${route}`;
    }
  };

  const handleChangeRole = (nextRole: AdminRolePreview) => {
    setActiveRole(nextRole);
    if (!canRoleAccessRoute(nextRole, activeRoute)) {
      setActiveRoute('dashboard');
      if (typeof window !== 'undefined') {
        window.location.hash = '#dashboard';
      }
    }
  };

  const isRouteRestricted = !canRoleAccessRoute(activeRole, activeRoute);

  return (
    <AdminLayout
      navItems={visibleNavItems}
      activeRoute={isRouteRestricted ? 'dashboard' : activeRoute}
      onSelectRoute={(route) => handleSelectRoute(route)}
      dictionary={roleDictionary}
    >
      {activeRole === 'content_manager' && (
        <div
          data-testid="role-preview-banner"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-2.5 text-[12.5px] text-zohor-text"
        >
          <span>
            حالت پیش‌نمایش نقش نمایشی:{' '}
            <strong className="font-semibold">مدیر محتوا</strong> (منوی کاربران
            و تنظیمات پنهان و مسدود است — صرفاً UI).
          </span>
          <button
            type="button"
            onClick={() => handleChangeRole('super_admin')}
            data-testid="role-preview-return-super-admin"
            className="inline-flex h-8 items-center rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12px] font-medium text-zohor-text hover:bg-zohor-cream"
          >
            بازگشت به پیش‌نمایش مدیر کل
          </button>
        </div>
      )}

      {isRouteRestricted ? (
        <section
          data-testid="route-access-denied"
          className="zohor-card mx-auto max-w-xl p-6 sm:p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-[18px] font-semibold text-zohor-text">
              عدم دسترسی نمایشی به این بخش
            </h1>
            <p className="text-[13px] leading-7 text-zohor-secondary">
              {getRestrictedRouteReason(activeRoute)}
            </p>
            <p className="text-[11.5px] text-zohor-secondary">
              یادآوری: این محافظ مسیر صرفاً در سطح رابط کاربری (UI) است و
              جایگزین احراز هویت و کنترل دسترسی واقعی سمت سرور نیست.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleSelectRoute('dashboard')}
              data-testid="access-denied-back-dashboard"
              className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              بازگشت به داشبورد
            </button>
            <button
              type="button"
              onClick={() => handleChangeRole('super_admin')}
              data-testid="access-denied-switch-super-admin"
              className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              تغییر پیش‌نمایش به مدیر کل
            </button>
          </div>
        </section>
      ) : activeRoute === 'dashboard' ? (
        <DashboardPage
          dictionary={roleDictionary}
          onNavigate={handleSelectRoute}
        />
      ) : activeRoute === 'content' ? (
        <ContentManagementPage />
      ) : activeRoute === 'topics' ? (
        <TopicManagementPage />
      ) : activeRoute === 'sources' ? (
        <SourceManagementPage />
      ) : activeRoute === 'media' ? (
        <MediaManagementPage />
      ) : activeRoute === 'banners' ? (
        <BannerManagementPage />
      ) : activeRoute === 'comments' ? (
        <InteractionManagementPage
          activeRole={activeRole}
          onChangeRole={handleChangeRole}
        />
      ) : activeRoute === 'users' ? (
        <UserManagementPage
          activeRole={activeRole}
          onChangeActiveRole={handleChangeRole}
        />
      ) : activeRoute === 'research_workflow' ? (
        <ResearchWorkflowPage />
      ) : (
        <SectionPlaceholderPage
          route={activeRoute}
          contextNote={actionContextNote}
          onBackToDashboard={() => handleSelectRoute('dashboard')}
          dictionary={roleDictionary}
        />
      )}
    </AdminLayout>
  );
}
