import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  Library,
  MessageSquareText,
  Mic,
  Scale,
  Sparkles,
} from 'lucide-react';
import { LEARNING_LEVEL_MAP } from '../../admin/learning/metadata';
import { SOURCE_TYPE_MAP } from '../../admin/sources/metadata';
import {
  isContentPubliclyVisible,
  isGlossaryTermPubliclyVisible,
  isLearningPathPubliclyVisible,
  isOfficialReplyPubliclyVisible,
  isQuestionPubliclyVisible,
  isSourcePubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';
import { CLAIM_STATUS_LABELS } from '../data/sampleClaimsData';
import { HomeBannerCarousel } from '../components/HomeBannerCarousel';
import { QuranExternalSection } from '../components/QuranExternalSection';

interface PublicHomePageProps {
  onNavigateHash: (hash: string) => void;
}

const QUICK_ACCESS_ITEMS = [
  { label: 'موضوعات علمی', href: '#site/topics', icon: Compass },
  { label: 'قرآن کریم', href: '#site/quran', icon: BookOpen },
  { label: 'آیات و روایات', href: '#site/narrations', icon: BookMarked },
  { label: 'مقالات پژوهشی', href: '#site/articles', icon: FileText },
  { label: 'مسیرهای یادگیری', href: '#site/learning', icon: GraduationCap },
  { label: 'واژه‌نامه تخصصی', href: '#site/glossary', icon: Sparkles },
  { label: 'کتابخانه منابع', href: '#site/library', icon: Library },
  { label: 'بررسی ادعاها', href: '#site/claims', icon: Scale },
];

export function PublicHomePage({ onNavigateHash }: PublicHomePageProps) {
  const {
    siteSettings,
    banners,
    topics,
    contents,
    sources,
    learningPaths,
    glossaryTerms,
    claims,
    questions,
  } = useZohorDemoStore();

  const orderedSections = [...siteSettings.homeSections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const publishedContents = contents.filter(isContentPubliclyVisible);
  const narrations = publishedContents.filter(
    (c) => c.type === 'quran_ref' || c.type === 'hadith',
  );
  const articles = publishedContents.filter((c) => c.type === 'article');
  const lectures = publishedContents.filter((c) => c.type === 'lecture');
  const approvedSources = sources.filter(isSourcePubliclyVisible);
  const activeTopics = topics.filter(isTopicPubliclyVisible);
  const activeLearning = learningPaths
    .filter(isLearningPathPubliclyVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const activeGlossary = glossaryTerms.filter(isGlossaryTermPubliclyVisible);
  const publishedQuestions = questions.filter(isQuestionPubliclyVisible);

  const renderSectionHeader = (
    title: string,
    subtitle: string,
    moreHref?: string,
    moreLabel = 'مشاهده همه',
  ) => (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-zohor-border pb-3.5">
      <div className="space-y-1">
        <h2 className="text-[19px] font-semibold tracking-tight text-zohor-text">
          {title}
        </h2>
        <p className="text-[12.5px] text-zohor-secondary">{subtitle}</p>
      </div>
      {moreHref && (
        <button
          type="button"
          onClick={() => onNavigateHash(moreHref)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zohor-primary hover:text-zohor-primary-hover"
        >
          <span>{moreLabel}</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-10" data-testid="public-home-page">
      {/* 1. Quick Access Strip (clean scholarly navigation inspired by reference layout) */}
      <section aria-label="دسترسی سریع بخش‌های دانش‌نامه">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {QUICK_ACCESS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => onNavigateHash(item.href)}
                className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-zohor-border bg-zohor-surface px-3 py-3.5 text-center transition-colors hover:border-zohor-primary/50 hover:bg-zohor-cream-subtle"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-bg text-zohor-primary transition-colors group-hover:bg-zohor-surface">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                <span className="text-[12px] font-medium text-zohor-text">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Central Banner Carousel (driven by Phase 3 active banners) */}
      <HomeBannerCarousel banners={banners} onNavigateHash={onNavigateHash} />

      {/* 3. Dedicated Quran Kareem Section (never republishes full text or fake URL) */}
      <QuranExternalSection compact />

      {/* 4. Configurable Home Sections driven live by Phase 11 Site Settings */}
      {orderedSections.map((sec) => {
        switch (sec.id) {
          case 'narrations': {
            const slice = narrations.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-narrations"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/narrations')}
                {slice.length === 0 ? (
                  <div
                    data-testid="home-section-empty-narrations"
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر آیه یا روایت منتشرشده‌ای برای نمایش عمومی ثبت نشده است.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {slice.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => onNavigateHash(`#site/narrations/${item.id}`)}
                        className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
                            <span className="font-medium text-zohor-primary">
                              {item.type === 'quran_ref'
                                ? 'ارجاع قرآنی'
                                : 'روایت و حدیث'}
                            </span>
                            <span>{item.topic}</span>
                          </div>
                          <h3 className="text-[15.5px] font-semibold leading-snug text-zohor-text">
                            {item.title}
                          </h3>
                          <p className="text-[13px] leading-6 text-zohor-secondary line-clamp-3">
                            {item.summary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[11.5px] text-zohor-secondary">
                          <span>
                            {item.type === 'hadith'
                              ? item.payload.bookName
                              : `سوره ${item.payload.surahName}`}
                          </span>
                          <span className="font-medium text-zohor-primary">
                            مطالعه مستند ←
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case 'topics': {
            const slice = activeTopics.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-topics"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/topics')}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {slice.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => onNavigateHash(`#site/topics/${topic.id}`)}
                      className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-right transition-colors hover:border-zohor-primary/50 hover:bg-zohor-cream-subtle/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[14.5px] font-semibold text-zohor-text">
                          {topic.persianTitle}
                        </h3>
                        <span className="text-[11px] text-zohor-secondary">
                          {topic.parentId ? 'زیرموضوع' : 'شاخه اصلی'}
                        </span>
                      </div>
                      <p className="mt-2 text-[12.5px] leading-6 text-zohor-secondary line-clamp-2">
                        {topic.description}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            );
          }

          case 'articles': {
            const slice = articles.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-articles"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/articles')}
                {slice.length === 0 ? (
                  <div
                    data-testid="home-section-empty-articles"
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر مقاله منتشرشده‌ای برای نمایش عمومی وجود ندارد.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {slice.map((art) => (
                      <article
                        key={art.id}
                        onClick={() => onNavigateHash(`#site/articles/${art.id}`)}
                        className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center"
                      >
                        <div className="space-y-1.5 md:col-span-9">
                          <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-zohor-secondary">
                            <span className="font-medium text-zohor-primary">
                              {art.topic}
                            </span>
                            <span>·</span>
                            <span>
                              نویسنده:{' '}
                              {art.type === 'article' ? art.payload.author : 'تحریریه'}
                            </span>
                          </div>
                          <h3 className="text-[16px] font-semibold text-zohor-text">
                            {art.title}
                          </h3>
                          <p className="text-[13px] leading-6 text-zohor-secondary">
                            {art.summary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between md:col-span-3 md:flex-col md:items-end md:gap-2">
                          <span className="text-[11.5px] text-zohor-secondary zohor-numerals">
                            {art.updatedAtLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-zohor-primary">
                            <span>مطالعه مقاله</span>
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case 'learning': {
            const slice = activeLearning.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-learning"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/learning')}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {slice.map((lp) => (
                    <article
                      key={lp.id}
                      onClick={() => onNavigateHash(`#site/learning/${lp.id}`)}
                      className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-cream-subtle/55 p-5 transition-colors hover:border-zohor-primary/60 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11.5px] text-zohor-secondary">
                          <span className="font-medium text-zohor-primary">
                            سطح {LEARNING_LEVEL_MAP[lp.level].label}
                          </span>
                          <span className="zohor-numerals">
                            {lp.steps.length} مرحله
                          </span>
                        </div>
                        <h3 className="text-[15.5px] font-semibold text-zohor-text">
                          {lp.persianTitle}
                        </h3>
                        <p className="text-[12.5px] leading-6 text-zohor-secondary">
                          {lp.shortDescription}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[12px]">
                        <span className="text-zohor-secondary zohor-numerals">
                          {lp.estimatedStudyMinutes
                            ? `حدود ${lp.estimatedStudyMinutes} دقیقه`
                            : 'مطالعه گام‌به‌گام'}
                        </span>
                        <span className="font-medium text-zohor-primary">
                          آغاز مسیر ←
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          }

          case 'lectures': {
            const slice = lectures.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-lectures"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/lectures')}
                {slice.length === 0 ? (
                  <div
                    data-testid="home-section-empty-lectures"
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر سخنرانی یا رسانه منتشرشده‌ای برای نمایش عمومی وجود ندارد.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {slice.map((lec) => (
                      <article
                        key={lec.id}
                        onClick={() => onNavigateHash(`#site/lectures/${lec.id}`)}
                        className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 flex items-start gap-4"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
                          <Mic className="h-5 w-5" strokeWidth={1.7} />
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <h3 className="text-[15px] font-semibold text-zohor-text">
                            {lec.title}
                          </h3>
                          <p className="text-[12.5px] leading-6 text-zohor-secondary">
                            {lec.summary}
                          </p>
                          {lec.type === 'lecture' && (
                            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11.5px] text-zohor-secondary">
                              <span>{lec.payload.speakerName}</span>
                              <span>·</span>
                              <span>{lec.payload.mediaType}</span>
                              <span>·</span>
                              <span className="zohor-numerals">{lec.payload.duration}</span>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case 'library': {
            const slice = approvedSources.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-library"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/library')}
                {slice.length === 0 ? (
                  <div
                    data-testid="home-section-empty-library"
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر منبع علمی تأییدشده‌ای برای نمایش عمومی وجود ندارد.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {slice.map((src) => (
                      <article
                        key={src.id}
                        onClick={() => onNavigateHash(`#site/library/${src.id}`)}
                        className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-4 transition-colors hover:border-zohor-primary/50 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-medium text-zohor-primary">
                            {SOURCE_TYPE_MAP[src.type].label} · {src.language}
                          </span>
                          <h3 className="text-[14px] font-semibold leading-snug text-zohor-text">
                            {src.persianTitle}
                          </h3>
                          <p className="text-[12px] leading-6 text-zohor-secondary line-clamp-2">
                            {src.shortDescription}
                          </p>
                        </div>
                        <span className="text-[11.5px] font-medium text-zohor-primary">
                          شناسنامه منبع ←
                        </span>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case 'glossary': {
            const slice = activeGlossary.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-glossary"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/glossary')}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {slice.map((term) => (
                    <article
                      key={term.id}
                      onClick={() => onNavigateHash(`#site/glossary/${term.id}`)}
                      className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-4 transition-colors hover:border-zohor-primary/50 space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[15px] font-semibold text-zohor-text">
                          {term.persianTerm}
                        </h3>
                        {term.arabicEquivalents[0] && (
                          <span className="text-[11.5px] text-zohor-secondary">
                            {term.arabicEquivalents[0]}
                          </span>
                        )}
                      </div>
                      <p className="text-[12.5px] leading-6 text-zohor-secondary line-clamp-3">
                        {term.shortDefinition}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          }

          case 'claims': {
            const slice = claims.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-claims"
                className="space-y-5"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/claims')}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {slice.map((clm) => (
                    <article
                      key={clm.id}
                      onClick={() => onNavigateHash('#site/claims')}
                      className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="rounded-md border border-zohor-border bg-zohor-cream-subtle px-2 py-0.5 font-medium text-zohor-text">
                          {CLAIM_STATUS_LABELS[clm.status]}
                        </span>
                        <span className="text-zohor-secondary">
                          {clm.relatedTopicLabel}
                        </span>
                      </div>
                      <h3 className="text-[14.5px] font-semibold leading-snug text-zohor-text">
                        {clm.claimTitle}
                      </h3>
                      <p className="text-[12.5px] leading-6 text-zohor-secondary line-clamp-2">
                        {clm.findingsSummary}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          }

          case 'discussions': {
            const slice = publishedQuestions.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid="home-section-discussions"
                className="space-y-5"
              >
                {renderSectionHeader(
                  sec.title,
                  sec.subtitle,
                  '#site/discussions',
                  'ورود به گفت‌وگو و ارسال پرسش',
                )}
                {slice.length === 0 ? (
                  <div
                    data-testid="home-section-empty-discussions"
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر پرسش منتشرشده‌ای برای نمایش عمومی وجود ندارد.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {slice.map((q) => {
                      const hasPublishedReply = isOfficialReplyPubliclyVisible(q);
                      return (
                        <article
                          key={q.id}
                          onClick={() => onNavigateHash('#site/discussions')}
                          className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 space-y-2"
                        >
                          <div className="flex items-center gap-2 text-[11.5px] text-zohor-secondary">
                            <MessageSquareText className="h-3.5 w-3.5 text-zohor-primary" />
                            <span>{q.relatedTopic}</span>
                            {hasPublishedReply && (
                              <>
                                <span>·</span>
                                <span>پاسخ رسمی تحریریه</span>
                              </>
                            )}
                          </div>
                          <h3 className="text-[14.5px] font-semibold text-zohor-text">
                            {q.title}
                          </h3>
                          {hasPublishedReply && q.officialReply && (
                            <p className="text-[12.5px] leading-6 text-zohor-secondary line-clamp-2">
                              {q.officialReply.body}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          }

          case 'activities':
          case 'latest': {
            const slice = publishedContents.slice(0, sec.itemCount);
            return (
              <section
                key={sec.id}
                data-testid={`home-section-${sec.id}`}
                className="space-y-4"
              >
                {renderSectionHeader(sec.title, sec.subtitle, '#site/search')}
                {slice.length === 0 ? (
                  <div
                    data-testid={`home-section-empty-${sec.id}`}
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-6 text-center text-[13px] text-zohor-secondary"
                  >
                    در حال حاضر محتوای منتشرشده‌ای برای نمایش در این بخش وجود ندارد.
                  </div>
                ) : (
                  <div className="divide-y divide-zohor-border rounded-xl border border-zohor-border bg-zohor-surface">
                    {slice.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-[13px]"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-zohor-text">
                            {item.title}
                          </span>
                          <span className="mx-2 text-zohor-secondary">·</span>
                          <span className="text-[12px] text-zohor-secondary">
                            {item.topic}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-zohor-secondary zohor-numerals">
                          {item.updatedAtLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          }
        }
      })}
    </div>
  );
}
