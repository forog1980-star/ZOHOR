import { useState } from 'react';
import { ArrowRight, BookOpen, Compass, GraduationCap, Library } from 'lucide-react';
import { resolveCanonicalTopicId } from '../../admin/content/metadata';
import {
  isContentPubliclyVisible,
  isGlossaryTermPubliclyVisible,
  isLearningPathPubliclyVisible,
  isSourcePubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface TopicsPagesProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicTopicsPage({ onNavigateHash }: TopicsPagesProps) {
  const { topics } = useZohorDemoStore();
  const [query, setQuery] = useState('');

  const activeTopics = topics.filter(isTopicPubliclyVisible);
  const roots = activeTopics
    .filter((t) => t.parentId === null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredRoots = roots.filter((root) => {
    if (!normalizedQuery) return true;
    const children = activeTopics.filter((t) => t.parentId === root.id);
    return (
      root.persianTitle.toLowerCase().includes(normalizedQuery) ||
      root.description.toLowerCase().includes(normalizedQuery) ||
      children.some((c) => c.persianTitle.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <div className="space-y-7" data-testid="public-topics-page">
      <header className="space-y-2 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Compass className="h-4 w-4" />
          <span>ساختار درختی و علمی دانش‌نامه</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          موضوعات علمی مهدویت
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          مرور منظم شاخه‌های اصلی و زیرموضوعات پژوهش‌های مهدوی با پیوند مستقیم به
          آیات، روایات، مقالات، منابع علمی و مسیرهای یادگیری مرتبط.
        </p>
        <div className="pt-2 max-w-md">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در موضوعات علمی..."
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredRoots.map((root) => {
          const children = activeTopics
            .filter((t) => t.parentId === root.id)
            .sort((a, b) => a.displayOrder - b.displayOrder);
          return (
            <section
              key={root.id}
              className="rounded-2xl border border-zohor-border bg-zohor-surface p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => onNavigateHash(`#site/topics/${root.id}`)}
                    className="text-right text-[17px] font-semibold text-zohor-text hover:text-zohor-primary"
                  >
                    {root.persianTitle}
                  </button>
                  {root.arabicTitle && (
                    <div className="text-[12px] text-zohor-secondary">
                      {root.arabicTitle}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateHash(`#site/topics/${root.id}`)}
                  className="shrink-0 rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1.5 text-[12px] font-medium text-zohor-primary hover:bg-zohor-cream-subtle"
                >
                  ورود به موضوع
                </button>
              </div>
              <p className="text-[13px] leading-7 text-zohor-secondary">
                {root.description}
              </p>

              {children.length > 0 && (
                <div className="border-t border-zohor-border/70 pt-3">
                  <div className="mb-2 text-[11.5px] font-medium text-zohor-secondary">
                    زیرموضوعات علمی:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() =>
                          onNavigateHash(`#site/topics/${child.id}`)
                        }
                        className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1.5 text-[12px] text-zohor-text hover:border-zohor-primary/50 hover:bg-zohor-cream-subtle"
                      >
                        {child.persianTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function PublicTopicDetailPage({
  topicId,
  onNavigateHash,
}: TopicsPagesProps & { topicId: string }) {
  const { topics, contents, sources, learningPaths, glossaryTerms } =
    useZohorDemoStore();
  const topic = topics.find(
    (t) => t.id === topicId && isTopicPubliclyVisible(t),
  );

  if (!topic) {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          موضوع موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/topics')}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به فهرست موضوعات
        </button>
      </div>
    );
  }

  const parentTopic = topic.parentId
    ? topics.find((t) => t.id === topic.parentId && isTopicPubliclyVisible(t))
    : null;
  const subTopics = topics.filter(
    (t) => t.parentId === topic.id && isTopicPubliclyVisible(t),
  );
  const relatedContents = contents.filter(
    (c) =>
      isContentPubliclyVisible(c) &&
      (resolveCanonicalTopicId(c.topic) === topic.id ||
        c.topic === topic.persianTitle),
  );
  const relatedSources = sources.filter(
    (s) => isSourcePubliclyVisible(s) && s.topicIds.includes(topic.id),
  );
  const relatedLearning = learningPaths.filter(
    (lp) => isLearningPathPubliclyVisible(lp) && lp.topicIds.includes(topic.id),
  );
  const relatedGlossary = glossaryTerms.filter(
    (g) => isGlossaryTermPubliclyVisible(g) && g.topicIds.includes(topic.id),
  );

  return (
    <div className="space-y-8" data-testid="public-topic-detail-page">
      <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-zohor-secondary">
        <button
          type="button"
          onClick={() => onNavigateHash('#site/topics')}
          className="inline-flex items-center gap-1 hover:text-zohor-primary"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          موضوعات علمی
        </button>
        {parentTopic && (
          <>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigateHash(`#site/topics/${parentTopic.id}`)}
              className="hover:text-zohor-primary"
            >
              {parentTopic.persianTitle}
            </button>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-zohor-text">{topic.persianTitle}</span>
      </div>

      <header className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 space-y-3">
        <h1 className="text-[24px] font-semibold text-zohor-text">
          {topic.persianTitle}
        </h1>
        {(topic.arabicTitle || topic.englishTitle) && (
          <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-zohor-secondary">
            {topic.arabicTitle && <span>عربی: {topic.arabicTitle}</span>}
            {topic.englishTitle && (
              <span dir="ltr">English: {topic.englishTitle}</span>
            )}
          </div>
        )}
        <p className="text-[14px] leading-8 text-zohor-text/90">
          {topic.description}
        </p>

        {subTopics.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h2 className="mb-2 text-[13px] font-semibold text-zohor-text">
              زیرموضوعات این شاخه
            </h2>
            <div className="flex flex-wrap gap-2">
              {subTopics.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigateHash(`#site/topics/${sub.id}`)}
                  className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1.5 text-[12.5px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  {sub.persianTitle}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold text-zohor-text">
              <BookOpen className="h-4 w-4 text-zohor-primary" />
              محتواهای مرتبط در دانش‌نامه ({relatedContents.length})
            </h2>
            {relatedContents.length === 0 ? (
              <p className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-[13px] text-zohor-secondary">
                برای این موضوع هنوز محتوای نمایشی مستقیم ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-3">
                {relatedContents.map((c) => {
                  const target =
                    c.type === 'article'
                      ? `#site/articles/${c.id}`
                      : c.type === 'lecture'
                        ? `#site/lectures/${c.id}`
                        : `#site/narrations/${c.id}`;
                  return (
                    <article
                      key={c.id}
                      onClick={() => onNavigateHash(target)}
                      className="cursor-pointer rounded-xl border border-zohor-border bg-zohor-surface p-4 hover:border-zohor-primary/50"
                    >
                      <h3 className="text-[15px] font-semibold text-zohor-text">
                        {c.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-6 text-zohor-secondary">
                        {c.summary}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold text-zohor-text">
              <Library className="h-4 w-4 text-zohor-primary" />
              منابع علمی مرتبط ({relatedSources.length})
            </h2>
            {relatedSources.length === 0 ? (
              <p className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-[13px] text-zohor-secondary">
                برای این موضوع در حال حاضر منبع علمی تأییدشده‌ای برای نمایش عمومی ثبت نشده است.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {relatedSources.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onNavigateHash(`#site/library/${s.id}`)}
                    className="rounded-xl border border-zohor-border bg-zohor-surface p-4 text-right hover:border-zohor-primary/50"
                  >
                    <div className="text-[14px] font-semibold text-zohor-text">
                      {s.persianTitle}
                    </div>
                    <p className="mt-1 text-[12px] text-zohor-secondary line-clamp-2">
                      {s.shortDescription}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-2xl border border-zohor-border bg-zohor-surface p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-[14.5px] font-semibold text-zohor-text">
              <GraduationCap className="h-4 w-4 text-zohor-primary" />
              مسیرهای یادگیری مرتبط
            </h2>
            {relatedLearning.length === 0 ? (
              <p className="text-[12.5px] text-zohor-secondary">
                مسیر یادگیری مستقیمی متصل نشده است.
              </p>
            ) : (
              <div className="space-y-2.5">
                {relatedLearning.map((lp) => (
                  <button
                    key={lp.id}
                    type="button"
                    onClick={() => onNavigateHash(`#site/learning/${lp.id}`)}
                    className="block w-full rounded-lg border border-zohor-border bg-zohor-bg p-3 text-right hover:bg-zohor-cream-subtle"
                  >
                    <div className="text-[13px] font-semibold text-zohor-text">
                      {lp.persianTitle}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-zohor-secondary zohor-numerals">
                      {lp.steps.length} مرحله آموزشی
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zohor-border bg-zohor-surface p-5 space-y-3">
            <h2 className="text-[14.5px] font-semibold text-zohor-text">
              واژه‌های تخصصی مرتبط
            </h2>
            {relatedGlossary.length === 0 ? (
              <p className="text-[12.5px] text-zohor-secondary">
                اصطلاح مستقیمی ثبت نشده است.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {relatedGlossary.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onNavigateHash(`#site/glossary/${g.id}`)}
                    className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
                  >
                    {g.persianTerm}
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
