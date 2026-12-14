import { useState } from 'react';
import {
  Globe,
  LayoutTemplate,
  ListTree,
  PanelBottom,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { AdminRolePreview } from '../../interactions/types';
import { FooterManagerTab } from '../components/FooterManagerTab';
import { HomeSectionsTab } from '../components/HomeSectionsTab';
import { MenuManagerTab } from '../components/MenuManagerTab';
import { SeoDemoTab } from '../components/SeoDemoTab';
import { SiteIdentityTab } from '../components/SiteIdentityTab';
import {
  formatSettingsTimestamp,
  INITIAL_SITE_SETTINGS,
} from '../sampleSiteSettings';
import type { SiteSettingsState, SiteSettingsTabId } from '../types';

interface SiteSettingsPageProps {
  externalSettings?: SiteSettingsState;
  onSettingsChange?: (next: SiteSettingsState) => void;
  activeRole?: AdminRolePreview;
}

const TABS: Array<{
  id: SiteSettingsTabId;
  label: string;
  icon: typeof Globe;
}> = [
  { id: 'identity', label: 'هویت و برند سایت', icon: Globe },
  { id: 'menu', label: 'منوی اصلی سایت', icon: ListTree },
  { id: 'footer', label: 'تنظیمات فوتر', icon: PanelBottom },
  { id: 'home_sections', label: 'بخش‌های صفحه اصلی', icon: LayoutTemplate },
  { id: 'seo', label: 'سئو و متادیتا (نمایشی)', icon: Search },
];

export function SiteSettingsPage({
  externalSettings,
  onSettingsChange,
  activeRole = 'super_admin',
}: SiteSettingsPageProps) {
  const [localSettings, setLocalSettings] = useState<SiteSettingsState>(
    INITIAL_SITE_SETTINGS,
  );
  const [activeTab, setActiveTab] = useState<SiteSettingsTabId>('identity');
  const [resetCount, setResetCount] = useState(0);

  const settings = externalSettings ?? localSettings;

  const updateSettings = (updater: (prev: SiteSettingsState) => SiteSettingsState) => {
    const next: SiteSettingsState = {
      ...updater(settings),
      updatedAtLabel: formatSettingsTimestamp(),
    };
    if (onSettingsChange) {
      onSettingsChange(next);
    } else {
      setLocalSettings(next);
    }
  };

  const handleResetDefaults = () => {
    const next: SiteSettingsState = {
      ...INITIAL_SITE_SETTINGS,
      updatedAtLabel: formatSettingsTimestamp(),
    };
    if (onSettingsChange) {
      onSettingsChange(next);
    } else {
      setLocalSettings(next);
    }
    setResetCount((c) => c + 1);
  };

  return (
    <div className="space-y-6" data-testid="site-settings-page">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-zohor-border pb-5">
        <div className="space-y-1">
          <h1 className="text-[20px] font-semibold tracking-tight text-zohor-text">
            تنظیمات عمومی و هویت سایت
          </h1>
          <p className="text-[13px] leading-6 text-zohor-secondary">
            پیکربندی نام برند، دارایی‌های موجود نشان و خوشامدگویی، منوی اصلی،
            فوتر، ترتیب بخش‌های صفحه اصلی و متادیتای نمایشی سایت عمومی ZOHOR.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-1.5 text-[12px] text-zohor-text">
            <ShieldCheck className="h-3.5 w-3.5 text-zohor-primary" />
            <span>
              نقش نمایشی فعال:{' '}
              <strong>
                {activeRole === 'super_admin' ? 'مدیر کل' : 'مدیر محتوا'}
              </strong>{' '}
              (صرفاً UI)
            </span>
          </span>
          <button
            type="button"
            onClick={handleResetDefaults}
            data-testid="settings-reset-defaults"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            بازنشانی به پیش‌فرض نمایشی
          </button>
        </div>
      </header>

      {/* Honest Frontend-only disclaimer */}
      <div className="rounded-xl border border-zohor-border bg-zohor-surface px-4 py-3 text-[12px] leading-6 text-zohor-secondary flex flex-wrap items-center justify-between gap-2">
        <span>
          تمامی تنظیمات این بخش صرفاً در حافظه موقت رابط کاربری (Frontend
          In-Memory) ذخیره می‌شوند و بدون اتصال به پایگاه داده، به‌صورت زنده در
          پیش‌نمایش سایت عمومی بازتاب می‌یابند؛ با بارگذاری مجدد صفحه به حالت
          اولیه بازمی‌گردند.
        </span>
        <span className="shrink-0 text-[11.5px] text-zohor-text/80 zohor-numerals">
          آخرین تغییر نشست: {settings.updatedAtLabel}
        </span>
      </div>

      {/* Tabs */}
      <nav
        aria-label="بخش‌های تنظیمات سایت"
        className="flex flex-wrap gap-2 border-b border-zohor-border pb-3"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              data-testid={`settings-tab-${tab.id}`}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] transition-colors ${
                isActive
                  ? 'bg-zohor-primary font-medium text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      <div key={`${activeTab}-${resetCount}`}>
        {activeTab === 'identity' && (
          <SiteIdentityTab
            identity={settings.identity}
            onSave={(nextIdentity) =>
              updateSettings((prev) => ({ ...prev, identity: nextIdentity }))
            }
          />
        )}
        {activeTab === 'menu' && (
          <MenuManagerTab
            menu={settings.menu}
            onSave={(nextMenu) =>
              updateSettings((prev) => ({ ...prev, menu: nextMenu }))
            }
          />
        )}
        {activeTab === 'footer' && (
          <FooterManagerTab
            footer={settings.footer}
            onSave={(nextFooter) =>
              updateSettings((prev) => ({ ...prev, footer: nextFooter }))
            }
          />
        )}
        {activeTab === 'home_sections' && (
          <HomeSectionsTab
            sections={settings.homeSections}
            onSave={(nextHome) =>
              updateSettings((prev) => ({ ...prev, homeSections: nextHome }))
            }
          />
        )}
        {activeTab === 'seo' && (
          <SeoDemoTab
            seo={settings.seo}
            onSave={(nextSeo) =>
              updateSettings((prev) => ({ ...prev, seo: nextSeo }))
            }
          />
        )}
      </div>
    </div>
  );
}
