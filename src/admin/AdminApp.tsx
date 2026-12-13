import { useState } from 'react';
import { BannerManagementPage } from './banners/pages/BannerManagementPage';
import { AdminLayout } from './components/AdminLayout';
import { SectionPlaceholderPage } from './components/SectionPlaceholderPage';
import { ContentManagementPage } from './content/pages/ContentManagementPage';
import { faLocale } from './i18n/fa';
import { DashboardPage } from './pages/DashboardPage';
import type { AdminRouteId } from './types/admin';

export function AdminApp() {
  const [activeRoute, setActiveRoute] = useState<AdminRouteId>('dashboard');
  const [actionContextNote, setActionContextNote] = useState<string | null>(null);

  const handleSelectRoute = (route: AdminRouteId, contextNote?: string) => {
    setActiveRoute(route);
    setActionContextNote(contextNote ?? null);
  };

  return (
    <AdminLayout
      navItems={faLocale.navItems}
      activeRoute={activeRoute}
      onSelectRoute={(route) => handleSelectRoute(route)}
      dictionary={faLocale}
    >
      {activeRoute === 'dashboard' ? (
        <DashboardPage
          dictionary={faLocale}
          onNavigate={handleSelectRoute}
        />
      ) : activeRoute === 'content' ? (
        <ContentManagementPage />
      ) : activeRoute === 'banners' ? (
        <BannerManagementPage />
      ) : (
        <SectionPlaceholderPage
          route={activeRoute}
          contextNote={actionContextNote}
          onBackToDashboard={() => handleSelectRoute('dashboard')}
          dictionary={faLocale}
        />
      )}
    </AdminLayout>
  );
}
