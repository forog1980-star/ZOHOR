import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Info,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  isContentPubliclyVisible,
  isGlossaryTermPubliclyVisible,
  isLearningPathPubliclyVisible,
  isSourcePubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';
import { QuranExternalSection } from '../components/QuranExternalSection';

interface PageNavProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicQuranPage({ onNavigateHash }: PageNavProps) {
  const { contents } = useZohorDemoStore();
  const quranRefs = contents.filter(
    (c) => isContentPubliclyVisible(c) && c.type === 'quran_ref',
  );

  return (
    <div className="space-y-7" data-testid="public-quran-page">
      <QuranExternalSection />

      <section className="space-y-4">
        <h2 className="text-[18px] font-semibold text-zohor-text">
          فهرست ارجاعات قرآنی منتشرشده در دانش‌نامه ({quranRefs.length})
        </h2>
        {quranRefs.length === 0 ? (
          <div
            data-testid="public-quran-empty"
            className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-2"
          >
            <p className="text-[14px] font-medium text-zohor-text">
              در حال حاضر ارجاع قرآنی منتشرشده‌ای در این فهرست وجود ندارد.
            </p>
            <p className="text-[12.5px] text-zohor-secondary">
              تنها ارجاعات قرآنی دارای وضعیت «منتشرشده» در سایت عمومی نمایش داده می‌شوند.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {quranRefs.map((ref) => (
              <article
                key={ref.id}
                onClick={() => onNavigateHash(`#site/narrations/${ref.id}`)}
                className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-5 hover:border-zohor-primary/50 space-y-2"
              >
                <div className="flex items-center justify-between text-[12px] text-zohor-secondary">
                  <span className="font-medium text-zohor-primary">
                    {ref.type === 'quran_ref'
                      ? `سوره ${ref.payload.surahName} (${ref.payload.ayahRange})`
                      : ''}
                  </span>
                  <span>{ref.topic}</span>
                </div>
                <h3 className="text-[16px] font-semibold text-zohor-text">
                  {ref.title}
                </h3>
                <p className="text-[13px] leading-7 text-zohor-secondary">
                  {ref.summary}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function PublicAboutPage({ onNavigateHash }: PageNavProps) {
  const { siteSettings } = useZohorDemoStore();

  return (
    <div className="mx-auto max-w-4xl space-y-7" data-testid="public-about-page">
      <header className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Info className="h-4 w-4" />
          <span>معرفی و روش‌شناسی پایگاه</span>
        </div>
        <h1 className="text-[26px] font-semibold text-zohor-text">
          درباره {siteSettings.identity.persianTitle} (
          {siteSettings.identity.siteName})
        </h1>
        <p className="text-[14.5px] leading-8 text-zohor-text/90">
          {siteSettings.identity.fullDescription}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 space-y-2.5">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-zohor-text">
            <ShieldCheck className="h-4 w-4 text-zohor-primary" />
            اصول علمی و امانت‌داری منابع
          </h2>
          <ul className="space-y-2 text-[13px] leading-7 text-zohor-secondary list-disc pr-4">
            <li>استناد دقیق به منابع اولیه و کتاب‌شناسی کامل در تمامی مدخل‌ها.</li>
            <li>تفکیک شفاف میان گزارش‌های مستند، اختلاف دیدگاه‌ها و موارد نیازمند بررسی بیشتر.</li>
            <li>رعایت حقوق نشر، عدم بازنشر غیرمجاز آثار صوتی/تصویری و اولویت پیوند به منبع اصلی.</li>
            <li>بررسی تحریریه‌ای تمامی پرسش‌ها و دیدگاه‌های کاربران پیش از انتشار عمومی.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 space-y-2.5">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-zohor-text">
            <BookOpen className="h-4 w-4 text-zohor-primary" />
            راه‌های ارتباطی و مشارکت علمی
          </h2>
          <p className="text-[13px] leading-7 text-zohor-secondary">
            نشانی: {siteSettings.identity.contactAddress}
          </p>
          <p className="text-[13px] text-zohor-secondary">
            رایانامه:{' '}
            <span dir="ltr" className="inline-block font-medium text-zohor-text">
              {siteSettings.identity.contactEmail}
            </span>
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigateHash('#site/discussions')}
              className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
            >
              ارسال پرسش یا پیشنهاد علمی
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

interface SearchResultEntry {
  id: string;
  category:
    | 'موضوعات علمی'
    | 'آیات و روایات'
    | 'مقالات و پژوهش‌ها'
    | 'سخنرانی‌ها و آثار'
    | 'کتابخانه منابع'
    | 'واژه‌نامه تخصصی'
    | 'مسیرهای یادگیری';
  title: string;
  summary: string;
  topicLabel: string;
  href: string;
}

export function PublicSearchPage({
  initialQuery,
  onNavigateHash,
}: PageNavProps & { initialQuery: string }) {
  const { topics, contents, sources, glossaryTerms, learningPaths } =
    useZohorDemoStore();
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const allEntries = useMemo<SearchResultEntry[]>(() => {
    const activeTopics = topics.filter(isTopicPubliclyVisible);
    const topicTitleById = new Map(
      activeTopics.map((t) => [t.id, t.persianTitle]),
    );
    const list: SearchResultEntry[] = [];

    for (const t of activeTopics) {
      list.push({
        id: `t-${t.id}`,
        category: 'موضوعات علمی',
        title: t.persianTitle,
        summary: t.description,
        topicLabel: t.persianTitle,
        href: `#site/topics/${t.id}`,
      });
    }

    for (const c of contents.filter(isContentPubliclyVisible)) {
      if (c.type === 'quran_ref' || c.type === 'hadith') {
        list.push({
          id: `c-${c.id}`,
          category: 'آیات و روایات',
          title: c.title,
          summary: c.summary,
          topicLabel: c.topic,
          href: `#site/narrations/${c.id}`,
        });
      } else if (c.type === 'article') {
        list.push({
          id: `c-${c.id}`,
          category: 'مقالات و پژوهش‌ها',
          title: c.title,
          summary: c.summary,
          topicLabel: c.topic,
          href: `#site/articles/${c.id}`,
        });
      } else if (c.type === 'lecture') {
        list.push({
          id: `c-${c.id}`,
          category: 'سخنرانی‌ها و آثار',
          title: c.title,
          summary: c.summary,
          topicLabel: c.topic,
          href: `#site/lectures/${c.id}`,
        });
      }
    }

    for (const s of sources.filter(isSourcePubliclyVisible)) {
      list.push({
        id: `s-${s.id}`,
        category: 'کتابخانه منابع',
        title: s.persianTitle,
        summary: s.shortDescription,
        topicLabel:
          topicTitleById.get(s.topicIds[0] ?? '') ?? 'کتابخانه منابع',
        href: `#site/library/${s.id}`,
      });
    }

    for (const g of glossaryTerms.filter(isGlossaryTermPubliclyVisible)) {
      list.push({
        id: `g-${g.id}`,
        category: 'واژه‌نامه تخصصی',
        title: g.persianTerm,
        summary: g.shortDefinition,
        topicLabel:
          topicTitleById.get(g.topicIds[0] ?? '') ?? 'واژه‌نامه تخصصی',
        href: `#site/glossary/${g.id}`,
      });
    }

    for (const lp of learningPaths.filter(isLearningPathPubliclyVisible)) {
      list.push({
        id: `lp-${lp.id}`,
        category: 'مسیرهای یادگیری',
        title: lp.persianTitle,
        summary: lp.shortDescription,
        topicLabel:
          topicTitleById.get(lp.topicIds[0] ?? '') ?? 'مسیر یادگیری',
        href: `#site/learning/${lp.id}`,
      });
    }

    return list;
  }, [topics, contents, sources, glossaryTerms, learningPaths]);

  const results = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.topicLabel.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [allEntries, activeQuery, categoryFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveQuery(inputQuery);
  };

  const categories = [
    'موضوعات علمی',
    'آیات و روایات',
    'مقالات و پژوهش‌ها',
    'سخنرانی‌ها و آثار',
    'کتابخانه منابع',
    'واژه‌نامه تخصصی',
    'مسیرهای یادگیری',
  ];

  return (
    <div className="space-y-6" data-testid="public-search-page">
      <header className="space-y-4 border-b border-zohor-border pb-5">
        <h1 className="text-[24px] font-semibold text-zohor-text">
          جست‌وجوی جامع دانش‌نامه ZOHOR
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 max-w-2xl">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary" />
            <input
              type="search"
              data-testid="public-search-page-input"
              value={inputQuery}
              onChange={(e) => {
                setInputQuery(e.target.value);
                setActiveQuery(e.target.value);
              }}
              placeholder="جست‌وجو در همه ۷ بخش دانش‌نامه (مثلاً غیبت، انتظار، نشانه، الکافی)..."
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px]"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            جست‌وجو
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-[12px] font-medium ${
              categoryFilter === 'all'
                ? 'bg-zohor-primary text-white'
                : 'border border-zohor-border bg-zohor-surface text-zohor-text'
            }`}
          >
            همه بخش‌ها ({allEntries.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-medium ${
                categoryFilter === cat
                  ? 'bg-zohor-primary text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="text-[12.5px] text-zohor-secondary zohor-numerals">
        {results.length} نتیجه یافت شد
        {activeQuery.trim() ? ` برای «${activeQuery.trim()}»` : ''}
      </div>

      <div className="space-y-3" data-testid="public-search-results">
        {results.map((item) => (
          <article
            key={item.id}
            onClick={() => onNavigateHash(item.href)}
            className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-4 transition-colors hover:border-zohor-primary/50 space-y-1.5"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-zohor-secondary">
              <span className="rounded bg-zohor-cream px-2 py-0.5 font-medium text-zohor-primary">
                {item.category}
              </span>
              <span>موضوع مرتبط: {item.topicLabel}</span>
            </div>
            <h2 className="text-[15.5px] font-semibold text-zohor-text">
              {item.title}
            </h2>
            <p className="text-[12.5px] leading-6 text-zohor-secondary line-clamp-2">
              {item.summary}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PublicNotFoundPage({
  rawPath,
  onNavigateHash,
}: PageNavProps & { rawPath: string }) {
  return (
    <section
      data-testid="public-404-page"
      className="mx-auto max-w-xl rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div className="space-y-1.5">
        <p className="text-[12px] font-semibold tracking-widest text-zohor-primary zohor-numerals">
          404
        </p>
        <h1 className="text-[20px] font-semibold text-zohor-text">
          صفحه موردنظر در سایت عمومی یافت نشد
        </h1>
        <p className="text-[13px] leading-7 text-zohor-secondary">
          نشانی{' '}
          <span dir="ltr" className="font-mono text-[12px] text-zohor-text">
            #site/{rawPath}
          </span>{' '}
          در ساختار فعلی دانش‌نامه ZOHOR وجود ندارد یا جابه‌جا شده است.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => onNavigateHash('#site')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
        >
          بازگشت به صفحه اصلی سایت
        </button>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/search')}
          className="inline-flex h-9 items-center rounded-lg border border-zohor-border bg-zohor-bg px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          جست‌وجوی جامع
        </button>
      </div>
    </section>
  );
}
