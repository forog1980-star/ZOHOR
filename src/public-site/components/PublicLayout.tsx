import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  ChevronDown,
  Globe,
  LayoutDashboard,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { LANGUAGE_LABELS } from '../../admin/site-settings/sampleSiteSettings';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface PublicLayoutProps {
  currentHash: string;
  onNavigateHash: (hash: string) => void;
  onOpenAdmin: () => void;
  children: ReactNode;
}

export function PublicLayout({
  currentHash,
  onNavigateHash,
  onOpenAdmin,
  children,
}: PublicLayoutProps) {
  const { siteSettings } = useZohorDemoStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const activeMenuItems = [...siteSettings.menu]
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const activeFooterSections = [...siteSettings.footer.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdownId(null);
    setLangMenuOpen(false);
  }, [currentHash]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      onNavigateHash('#site/search');
      return;
    }
    onNavigateHash(`#site/search?q=${encodeURIComponent(q)}`);
  };

  const handleMenuLinkClick = (href: string, linkType: 'internal' | 'external') => {
    if (linkType === 'internal') {
      onNavigateHash(href.startsWith('#') ? href : `#site`);
      setMobileMenuOpen(false);
      setOpenDropdownId(null);
    }
  };

  return (
    <div
      dir="rtl"
      lang="fa"
      data-testid="public-site-shell"
      className="flex min-h-screen w-full flex-col bg-zohor-bg text-zohor-text"
    >
      {/* Top quiet utility strip */}
      <div className="border-b border-zohor-border/80 bg-zohor-surface">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11.5px] text-zohor-secondary sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zohor-text/90">
              {siteSettings.identity.persianTitle} ({siteSettings.identity.siteName})
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              {siteSettings.identity.shortDescription}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {/* Future multilingual selector (honest "coming soon" labels, zero machine translation) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                data-testid="public-lang-selector"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-zohor-text hover:bg-zohor-cream-subtle"
              >
                <Globe className="h-3.5 w-3.5 text-zohor-primary" />
                <span>فارسی</span>
                <ChevronDown className="h-3 w-3 text-zohor-secondary" />
              </button>
              {langMenuOpen && (
                <div
                  data-testid="public-lang-dropdown"
                  className="absolute left-0 top-full z-40 mt-1 w-48 rounded-xl border border-zohor-border bg-zohor-surface p-2 shadow-lg"
                >
                  <div className="flex items-center justify-between rounded-lg bg-zohor-cream-subtle px-2.5 py-1.5 text-[12px] font-medium text-zohor-text">
                    <span>فارسی (FA)</span>
                    <span className="text-[10.5px] text-zohor-primary">فعال</span>
                  </div>
                  {siteSettings.identity.plannedLanguages.map((code) => (
                    <div
                      key={code}
                      className="mt-1 flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] text-zohor-secondary"
                    >
                      <span>
                        {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].native})
                      </span>
                      <span className="text-[10.5px]">به‌زودی</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              data-testid="public-back-to-admin"
              className="inline-flex items-center gap-1.5 rounded-md border border-zohor-border bg-zohor-bg px-2.5 py-1 text-[11.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-zohor-primary" />
              <span>پنل مدیریت</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header: Brand + Search + Mobile menu button */}
      <header className="sticky top-0 z-30 border-b border-zohor-border bg-zohor-surface/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-3.5">
            {/* Brand Identity (existing selected logo asset) */}
            <button
              type="button"
              onClick={() => onNavigateHash('#site')}
              data-testid="public-brand-home"
              className="flex items-center gap-3 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
            >
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-zohor-border bg-zohor-cream-subtle">
                <img
                  src={siteSettings.identity.selectedLogoAsset}
                  alt={`نشان ${siteSettings.identity.siteName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-[18px] font-bold tracking-tight text-zohor-text">
                    {siteSettings.identity.persianTitle}
                  </span>
                  <span
                    dir="ltr"
                    className="text-[12px] font-medium tracking-[0.16em] text-zohor-primary uppercase"
                  >
                    {siteSettings.identity.siteName}
                  </span>
                </div>
                <p className="hidden truncate text-[11.5px] text-zohor-secondary sm:block">
                  دانش‌نامه پژوهش‌محور مهدویت
                </p>
              </div>
            </button>

            {/* Global Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden flex-1 max-w-md md:flex items-center gap-2"
              data-testid="public-header-search-form"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary" />
                <input
                  type="search"
                  data-testid="public-header-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="جست‌وجو در آیات، روایات، موضوعات، منابع و واژه‌نامه..."
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-bg pr-9 pl-3 text-[13px] text-zohor-text placeholder:text-zohor-secondary/80 focus:border-zohor-primary focus:bg-zohor-surface focus:outline-none"
                />
              </div>
              <button
                type="submit"
                data-testid="public-header-search-submit"
                className="inline-flex h-10 shrink-0 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
              >
                جست‌وجو
              </button>
            </form>

            {/* Mobile Menu Trigger */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => onNavigateHash('#site/search')}
                aria-label="جست‌وجو"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zohor-border bg-zohor-bg text-zohor-text md:hidden"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                data-testid="public-mobile-menu-open"
                aria-label="باز کردن منوی سایت"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zohor-border bg-zohor-bg text-zohor-text"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Desktop Navigation Bar driven live by Phase 11 siteSettings.menu */}
          <nav
            aria-label="منوی اصلی سایت عمومی ZOHOR"
            data-testid="public-main-nav"
            className="hidden border-t border-zohor-border/70 py-1.5 lg:block"
          >
            <ul className="flex flex-wrap items-center gap-1">
              {activeMenuItems.map((item) => {
                const activeChildren = item.children.filter((c) => c.enabled);
                const isActive =
                  currentHash === item.href ||
                  (item.href !== '#site' && currentHash.startsWith(`${item.href}/`));
                const isOpen = openDropdownId === item.id;

                return (
                  <li key={item.id} className="relative">
                    <div className="flex items-center">
                      {item.linkType === 'external' ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md px-3 py-2 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                        >
                          {item.title}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMenuLinkClick(item.href, 'internal')}
                          className={`rounded-md px-3 py-2 text-[13px] transition-colors ${
                            isActive
                              ? 'bg-zohor-cream font-semibold text-zohor-primary'
                              : 'font-normal text-zohor-text/90 hover:bg-zohor-cream-subtle hover:text-zohor-text'
                          }`}
                        >
                          {item.title}
                        </button>
                      )}
                      {activeChildren.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdownId((prev) =>
                              prev === item.id ? null : item.id,
                            )
                          }
                          aria-label={`زیرمنوی ${item.title}`}
                          className="rounded p-1 text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {activeChildren.length > 0 && isOpen && (
                      <div className="absolute right-0 top-full z-40 mt-1 min-w-[200px] rounded-xl border border-zohor-border bg-zohor-surface p-1.5 shadow-lg">
                        {activeChildren.map((sub) =>
                          sub.linkType === 'external' ? (
                            <a
                              key={sub.id}
                              href={sub.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg px-3 py-2 text-[12.5px] text-zohor-text hover:bg-zohor-cream-subtle"
                            >
                              {sub.title}
                            </a>
                          ) : (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() =>
                                handleMenuLinkClick(sub.href, 'internal')
                              }
                              className="block w-full rounded-lg px-3 py-2 text-right text-[12.5px] text-zohor-text hover:bg-zohor-cream-subtle"
                            >
                              {sub.title}
                            </button>
                          ),
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="منوی موبایل ZOHOR"
        >
          <div
            className="absolute inset-0 bg-zohor-text/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[290px] max-w-[85vw] flex-col border-l border-zohor-border bg-zohor-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-zohor-border px-4 py-3.5">
              <span className="text-[15px] font-semibold text-zohor-text">
                {siteSettings.identity.persianTitle} ({siteSettings.identity.siteName})
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="بستن منو"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zohor-secondary hover:bg-zohor-cream-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {activeMenuItems.map((item) => (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      item.linkType === 'internal'
                        ? handleMenuLinkClick(item.href, 'internal')
                        : undefined
                    }
                    className="block w-full rounded-lg px-3 py-2.5 text-right text-[13.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    {item.title}
                  </button>
                  {item.children
                    .filter((c) => c.enabled)
                    .map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleMenuLinkClick(sub.href, 'internal')}
                        className="block w-full rounded-lg pr-7 pl-3 py-1.5 text-right text-[12.5px] text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                      >
                        {sub.title}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          {children}
        </div>
      </main>

      {/* Structured Footer driven live by Phase 11 siteSettings.footer */}
      <footer
        data-testid="public-site-footer"
        className="mt-12 border-t border-zohor-border bg-zohor-surface"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <h2 className="text-[16px] font-semibold text-zohor-text">
                {siteSettings.footer.title}
              </h2>
              <p className="text-[13px] leading-7 text-zohor-secondary">
                {siteSettings.footer.description}
              </p>
              <p className="text-[12px] text-zohor-secondary">
                {siteSettings.footer.contactNote}
              </p>
              <div className="pt-1 text-[12px] text-zohor-secondary space-y-1">
                <div>نشانی: {siteSettings.identity.contactAddress}</div>
                <div>
                  رایانامه:{' '}
                  <span dir="ltr" className="inline-block">
                    {siteSettings.identity.contactEmail}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 md:col-span-7">
              {activeFooterSections.map((sec) => (
                <div key={sec.id} className="space-y-3">
                  <h3 className="text-[13.5px] font-semibold text-zohor-text">
                    {sec.title}
                  </h3>
                  <ul className="space-y-2 text-[12.5px]">
                    {sec.links
                      .filter((l) => l.enabled)
                      .map((link) => (
                        <li key={link.id}>
                          {link.linkType === 'external' ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-zohor-secondary hover:text-zohor-primary"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onNavigateHash(link.href)}
                              className="text-right text-zohor-secondary hover:text-zohor-primary"
                            >
                              {link.label}
                            </button>
                          )}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-1.5 border-t border-zohor-border pt-5 text-[11.5px] leading-6 text-zohor-secondary">
            <p>{siteSettings.footer.copyrightNotice}</p>
            <p>{siteSettings.footer.legalNotice}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
