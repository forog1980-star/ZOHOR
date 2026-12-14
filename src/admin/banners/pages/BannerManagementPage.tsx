import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Link2,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { BannerConfirmDialog } from '../components/BannerConfirmDialog';
import { BannerFilters } from '../components/BannerFilters';
import { BannerForm } from '../components/BannerForm';
import { BannerList } from '../components/BannerList';
import { BannerPreview } from '../components/BannerPreview';
import { BannerStatusBadge } from '../components/BannerStatusBadge';
import {
  BANNER_ADMIN_STATE_LABELS,
  BANNER_LINK_TYPE_LABELS,
  computeBannerDisplayStatus,
  formatBannerDateTime,
} from '../metadata';
import { SAMPLE_BANNERS } from '../sampleBannerData';
import type { BannerFilterState, BannerItem } from '../types';

type BannerViewState =
  | { kind: 'list' }
  | { kind: 'create' }
  | { kind: 'edit'; bannerId: string }
  | { kind: 'detail'; bannerId: string };

const DEFAULT_FILTERS: BannerFilterState = {
  query: '',
  status: 'all',
  sortBy: 'order_asc',
};

const PAGE_SIZE = 5;

function nowLocalDateTime(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function toTimestamp(dateStr: string): number {
  if (!dateStr) return 0;
  const ms = new Date(dateStr).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

function compareBannersByDisplayOrder(a: BannerItem, b: BannerItem): number {
  if (a.displayOrder !== b.displayOrder) {
    return a.displayOrder - b.displayOrder;
  }
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

export interface BannerManagementPageProps {
  externalBanners?: BannerItem[];
  onBannersChange?: Dispatch<SetStateAction<BannerItem[]>>;
}

export function BannerManagementPage({
  externalBanners,
  onBannersChange,
}: BannerManagementPageProps = {}) {
  const [localBanners, setLocalBanners] = useState<BannerItem[]>(() =>
    SAMPLE_BANNERS.map((item) => ({ ...item })),
  );
  const banners = externalBanners ?? localBanners;
  const setBanners = onBannersChange ?? setLocalBanners;
  const [filters, setFilters] = useState<BannerFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<BannerViewState>({ kind: 'list' });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [pendingDeleteBanner, setPendingDeleteBanner] =
    useState<BannerItem | null>(null);
  const [pendingToggleBanner, setPendingToggleBanner] =
    useState<BannerItem | null>(null);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.status !== 'all' ||
    filters.sortBy !== DEFAULT_FILTERS.sortBy;

  // Ordered sequence for deterministic up/down reordering
  const orderedByDisplay = useMemo(() => {
    return [...banners].sort(compareBannersByDisplayOrder);
  }, [banners]);

  const filteredBanners = useMemo(() => {
    const query = filters.query.trim().toLowerCase();

    const matched = banners.filter((banner) => {
      if (query) {
        const inTitle = banner.title.toLowerCase().includes(query);
        const inDesc = banner.description.toLowerCase().includes(query);
        if (!inTitle && !inDesc) return false;
      }

      if (filters.status !== 'all') {
        const displayStatus = computeBannerDisplayStatus(banner);
        if (displayStatus !== filters.status) return false;
      }

      return true;
    });

    return matched.sort((a, b) => {
      switch (filters.sortBy) {
        case 'order_asc':
          return compareBannersByDisplayOrder(a, b);
        case 'order_desc':
          return -compareBannersByDisplayOrder(a, b);
        case 'start_desc':
          return toTimestamp(b.startAt) - toTimestamp(a.startAt);
        case 'start_asc':
          return toTimestamp(a.startAt) - toTimestamp(b.startAt);
        case 'updated_desc':
          return toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt);
        default:
          return 0;
      }
    });
  }, [banners, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredBanners.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedBanners = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredBanners.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredBanners, safePage]);

  const nextDefaultOrder = useMemo(() => {
    if (banners.length === 0) return 1;
    return Math.max(...banners.map((b) => b.displayOrder)) + 1;
  }, [banners]);

  const handleFiltersChange = (next: BannerFilterState) => {
    setFilters(next);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const canMoveUp = (bannerId: string) => {
    const idx = orderedByDisplay.findIndex((b) => b.id === bannerId);
    return idx > 0;
  };

  const canMoveDown = (bannerId: string) => {
    const idx = orderedByDisplay.findIndex((b) => b.id === bannerId);
    return idx >= 0 && idx < orderedByDisplay.length - 1;
  };

  const handleMoveOrder = (bannerId: string, direction: 'up' | 'down') => {
    setBanners((prev) => {
      const sorted = [...prev].sort(compareBannersByDisplayOrder);
      const currentIndex = sorted.findIndex((b) => b.id === bannerId);
      if (currentIndex === -1) return prev;

      const targetIndex =
        direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return prev;

      // Normalize sequential order numbers first so ties never block visible swapping
      const normalized = sorted.map((item, idx) => ({
        ...item,
        displayOrder: idx + 1,
      }));

      const currentOrder = normalized[currentIndex].displayOrder;
      normalized[currentIndex].displayOrder =
        normalized[targetIndex].displayOrder;
      normalized[targetIndex].displayOrder = currentOrder;

      const updatedMap = new Map(normalized.map((item) => [item.id, item]));
      return prev.map((item) => updatedMap.get(item.id) ?? item);
    });

    setFeedbackMessage('ترتیب نمایش بنرها در حافظه موقت رابط کاربری به‌روزرسانی شد.');
  };

  const handleCreateSubmit = (
    payload: Omit<BannerItem, 'id' | 'updatedAt' | 'isSampleData'>,
  ) => {
    const created: BannerItem = {
      ...payload,
      id: `bnr-local-${Date.now()}`,
      updatedAt: nowLocalDateTime(),
      isSampleData: false,
    };

    setBanners((prev) => [created, ...prev]);
    setFilters(DEFAULT_FILTERS);
    setPage(1);
    setView({ kind: 'list' });
    setFeedbackMessage(
      created.adminState === 'draft'
        ? `پیش‌نویس بنر «${created.title}» با موفقیت به فهرست اضافه شد.`
        : `بنر «${created.title}» با موفقیت در فهرست آزمایشی ثبت شد.`,
    );
  };

  const handleEditSubmit = (
    bannerId: string,
    payload: Omit<BannerItem, 'id' | 'updatedAt' | 'isSampleData'>,
  ) => {
    setBanners((prev) =>
      prev.map((item) =>
        item.id === bannerId
          ? {
              ...item,
              ...payload,
              updatedAt: nowLocalDateTime(),
            }
          : item,
      ),
    );
    setView({ kind: 'list' });
    setFeedbackMessage(`تغییرات بنر «${payload.title}» با موفقیت ذخیره شد.`);
  };

  const handleConfirmToggleActive = () => {
    if (!pendingToggleBanner) return;
    const target = pendingToggleBanner;
    const nextAdminState =
      target.adminState === 'enabled' ? 'disabled' : 'enabled';

    setBanners((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? {
              ...item,
              adminState: nextAdminState,
              updatedAt: nowLocalDateTime(),
            }
          : item,
      ),
    );

    setPendingToggleBanner(null);
    setFeedbackMessage(
      nextAdminState === 'disabled'
        ? `بنر «${target.title}» غیرفعال شد.`
        : `وضعیت مدیریتی بنر «${target.title}» فعال شد.`,
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteBanner) return;
    const target = pendingDeleteBanner;

    setBanners((prev) => prev.filter((item) => item.id !== target.id));
    setPendingDeleteBanner(null);
    if (view.kind !== 'list') {
      setView({ kind: 'list' });
    }
    setFeedbackMessage(`بنر «${target.title}» از فهرست آزمایشی حذف شد.`);
  };

  const activeEditBanner =
    view.kind === 'edit'
      ? banners.find((b) => b.id === view.bannerId) ?? null
      : null;

  const activeDetailBanner =
    view.kind === 'detail'
      ? banners.find((b) => b.id === view.bannerId) ?? null
      : null;

  // Create View
  if (view.kind === 'create') {
    return (
      <BannerForm
        mode="create"
        defaultDisplayOrder={nextDefaultOrder}
        onSubmit={handleCreateSubmit}
        onCancel={() => setView({ kind: 'list' })}
      />
    );
  }

  // Edit View
  if (view.kind === 'edit' && activeEditBanner) {
    return (
      <BannerForm
        mode="edit"
        initialBanner={activeEditBanner}
        defaultDisplayOrder={activeEditBanner.displayOrder}
        onSubmit={(payload) => handleEditSubmit(activeEditBanner.id, payload)}
        onCancel={() => setView({ kind: 'list' })}
      />
    );
  }

  // Detail & Live Preview View
  if (view.kind === 'detail' && activeDetailBanner) {
    const computedStatus = computeBannerDisplayStatus(activeDetailBanner);
    const isEnabled = activeDetailBanner.adminState === 'enabled';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="text-right">
            <button
              type="button"
              onClick={() => setView({ kind: 'list' })}
              className="mb-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-secondary transition-colors hover:text-zohor-primary"
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>بازگشت به فهرست بنرها</span>
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[19px] font-bold text-zohor-text">
                {activeDetailBanner.title}
              </h2>
              <BannerStatusBadge status={computedStatus} />
            </div>
            <p className="mt-1 text-[13px] text-zohor-secondary">
              مشاهده جزئیات و پیش‌نمایش دسکتاپ و موبایل بنر صفحه اصلی
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setView({ kind: 'edit', bannerId: activeDetailBanner.id })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-zohor-primary-hover"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>ویرایش بنر</span>
            </button>
            <button
              type="button"
              onClick={() => setPendingToggleBanner(activeDetailBanner)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 py-2 text-[12.5px] font-medium text-zohor-text transition-colors hover:bg-zohor-cream-subtle"
            >
              <Power className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{isEnabled ? 'غیرفعال‌سازی' : 'فعال‌سازی'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPendingDeleteBanner(activeDetailBanner)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8CFC9] bg-[#FAF0ED] px-3.5 py-2 text-[12.5px] font-medium text-[#8C4539] transition-colors hover:bg-[#F5E4DF]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>حذف</span>
            </button>
          </div>
        </div>

        <BannerPreview
          title={activeDetailBanner.title}
          description={activeDetailBanner.description}
          desktopImage={activeDetailBanner.desktopImage}
          mobileImage={activeDetailBanner.mobileImage}
          ctaText={activeDetailBanner.ctaText}
          linkType={activeDetailBanner.linkType}
          targetUrl={activeDetailBanner.targetUrl}
        />

        <section className="zohor-card p-5 text-right">
          <h3 className="border-b border-zohor-border pb-2.5 text-[14.5px] font-semibold text-zohor-text">
            مشخصات مدیریتی و زمان‌بندی
          </h3>

          <dl className="mt-4 grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">وضعیت نمایش (محاسبه‌شده)</dt>
              <dd className="mt-1">
                <BannerStatusBadge status={computedStatus} />
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">وضعیت مدیریتی ذخیره‌شده</dt>
              <dd className="mt-1 font-medium text-zohor-text">
                {BANNER_ADMIN_STATE_LABELS[activeDetailBanner.adminState]}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">ترتیب نمایش</dt>
              <dd className="zohor-numerals mt-1 font-medium text-zohor-text">
                {formatPersianNumber(activeDetailBanner.displayOrder)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">شروع نمایش</dt>
              <dd className="zohor-numerals mt-1 font-medium text-zohor-text">
                {formatBannerDateTime(activeDetailBanner.startAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">پایان نمایش</dt>
              <dd className="zohor-numerals mt-1 font-medium text-zohor-text">
                {formatBannerDateTime(activeDetailBanner.endAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">آخرین ویرایش</dt>
              <dd className="zohor-numerals mt-1 font-medium text-zohor-text">
                {formatBannerDateTime(activeDetailBanner.updatedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">متن دکمه اقدام (CTA)</dt>
              <dd className="mt-1 font-medium text-zohor-text">
                {activeDetailBanner.ctaText || 'تعیین نشده'}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">نوع لینک</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 font-medium text-zohor-text">
                {activeDetailBanner.linkType === 'external' ? (
                  <ExternalLink className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.7} />
                ) : (
                  <Link2 className="h-3.5 w-3.5 text-zohor-secondary" strokeWidth={1.7} />
                )}
                <span>{BANNER_LINK_TYPE_LABELS[activeDetailBanner.linkType]}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] text-zohor-secondary">آدرس مقصد</dt>
              <dd
                dir="ltr"
                className="mt-1 truncate text-right font-mono text-[12px] text-zohor-text"
              >
                {activeDetailBanner.targetUrl || '—'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Confirm Dialogs */}
        <BannerConfirmDialog
          open={Boolean(pendingToggleBanner)}
          title={
            pendingToggleBanner?.adminState === 'enabled'
              ? 'غیرفعال‌سازی بنر؟'
              : 'فعال‌سازی وضعیت مدیریتی بنر؟'
          }
          description={
            pendingToggleBanner?.adminState === 'enabled'
              ? `آیا از غیرفعال‌سازی بنر «${pendingToggleBanner.title}» مطمئن هستید؟ این بنر بلافاصله به وضعیت نمایش «غیرفعال» منتقل می‌شود.`
              : `آیا از فعال‌سازی بنر «${pendingToggleBanner?.title ?? ''}» مطمئن هستید؟ وضعیت نمایش نهایی براساس تاریخ شروع و پایان محاسبه خواهد شد.`
          }
          confirmLabel={
            pendingToggleBanner?.adminState === 'enabled'
              ? 'بله، غیرفعال شود'
              : 'بله، فعال شود'
          }
          tone={
            pendingToggleBanner?.adminState === 'enabled' ? 'warning' : 'primary'
          }
          onConfirm={handleConfirmToggleActive}
          onCancel={() => setPendingToggleBanner(null)}
        />

        <BannerConfirmDialog
          open={Boolean(pendingDeleteBanner)}
          title="حذف بنر از فهرست آزمایشی؟"
          description={`آیا از حذف بنر «${pendingDeleteBanner?.title ?? ''}» مطمئن هستید؟ این عملیات در حافظه موقت جلسه فعلی قابل بازگشت نیست.`}
          confirmLabel="بله، حذف شود"
          tone="danger"
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDeleteBanner(null)}
        />
      </div>
    );
  }

  // Main List View
  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="text-right">
          <h2 className="text-[20px] font-bold text-zohor-text">
            مدیریت بنرهای صفحه اصلی
          </h2>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            سازمان‌دهی، زمان‌بندی و پیش‌نمایش آزمایشی بنرهای صفحه نخست دانش‌نامه ZOHOR در حافظه موقت مرورگر.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedbackMessage(null);
            setView({ kind: 'create' });
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zohor-primary px-4 py-2.5 text-[13px] font-medium text-white shadow-xs transition-colors duration-150 hover:bg-zohor-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <Plus className="h-4 w-4" strokeWidth={1.9} />
          <span>افزودن بنر جدید</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          data-testid="banner-feedback-toast"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#CCE0D3] bg-[#EEF4F0] px-4 py-3 text-right text-[13px] text-[#2F5B42]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.85} />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="بستن اعلان"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#2F5B42]/80 transition-colors hover:bg-[#DCECE1] hover:text-[#2F5B42]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      )}

      {/* Search, Filter & Sort */}
      <BannerFilters
        filters={filters}
        totalCount={banners.length}
        filteredCount={filteredBanners.length}
        hasActiveFilters={hasActiveFilters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {/* Banner List */}
      <BannerList
        items={paginatedBanners}
        page={safePage}
        totalPages={totalPages}
        totalFilteredCount={filteredBanners.length}
        hasActiveFilters={hasActiveFilters}
        onPageChange={setPage}
        onView={(banner) => setView({ kind: 'detail', bannerId: banner.id })}
        onEdit={(banner) => setView({ kind: 'edit', bannerId: banner.id })}
        onRequestToggleActive={(banner) => setPendingToggleBanner(banner)}
        onRequestDelete={(banner) => setPendingDeleteBanner(banner)}
        onMoveOrder={handleMoveOrder}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        onResetFilters={handleResetFilters}
        onCreateNew={() => setView({ kind: 'create' })}
      />

      {/* Confirmation Modals */}
      <BannerConfirmDialog
        open={Boolean(pendingToggleBanner)}
        title={
          pendingToggleBanner?.adminState === 'enabled'
            ? 'غیرفعال‌سازی بنر؟'
            : 'فعال‌سازی وضعیت مدیریتی بنر؟'
        }
        description={
          pendingToggleBanner?.adminState === 'enabled'
            ? `آیا از غیرفعال‌سازی بنر «${pendingToggleBanner.title}» مطمئن هستید؟ این بنر بلافاصله به وضعیت نمایش «غیرفعال» منتقل می‌شود.`
            : `آیا از فعال‌سازی بنر «${pendingToggleBanner?.title ?? ''}» مطمئن هستید؟ وضعیت نمایش نهایی براساس تاریخ شروع و پایان محاسبه خواهد شد.`
        }
        confirmLabel={
          pendingToggleBanner?.adminState === 'enabled'
            ? 'بله، غیرفعال شود'
            : 'بله، فعال شود'
        }
        tone={
          pendingToggleBanner?.adminState === 'enabled' ? 'warning' : 'primary'
        }
        onConfirm={handleConfirmToggleActive}
        onCancel={() => setPendingToggleBanner(null)}
      />

      <BannerConfirmDialog
        open={Boolean(pendingDeleteBanner)}
        title="حذف بنر از فهرست آزمایشی؟"
        description={`آیا از حذف بنر «${pendingDeleteBanner?.title ?? ''}» مطمئن هستید؟ این عملیات در حافظه موقت جلسه فعلی قابل بازگشت نیست.`}
        confirmLabel="بله، حذف شود"
        tone="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteBanner(null)}
      />
    </div>
  );
}
