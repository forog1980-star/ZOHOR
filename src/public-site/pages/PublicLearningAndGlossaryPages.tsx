import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, GraduationCap, Sparkles } from 'lucide-react';
import {
  normalizeFirstPersianLetter,
  PERSIAN_ALPHABET_LETTERS,
} from '../../admin/glossary/metadata';
import { LEARNING_LEVEL_MAP } from '../../admin/learning/metadata';
import {
  isContentPubliclyVisible,
  isGlossaryTermPubliclyVisible,
  isLearningPathPubliclyVisible,
  isSourcePubliclyVisible,
  isTopicPubliclyVisible,
} from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface PageNavProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicLearningPage({ onNavigateHash }: PageNavProps) {
  const { learningPaths, topics } = useZohorDemoStore();
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const publishedPaths = learningPaths
    .filter(isLearningPathPubliclyVisible)
    .filter((lp) => levelFilter === 'all' || lp.level === levelFilter)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-7" data-testid="public-learning-page">
      <header className="space-y-3 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <GraduationCap className="h-4 w-4" />
          <span>نقشه مطالعه گام‌به‌گام</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          مسیرهای یادگیری مهدویت
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          مسیرهای مطالعه ساختاریافته از سطح مقدماتی تا پژوهشی که محتواهای معتبر
          دانش‌نامه را در توالی منطقی و آموزشی سازمان‌دهی می‌کنند.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { id: 'all', label: 'همه سطوح' },
            { id: 'beginner', label: 'مقدماتی' },
            { id: 'intermediate', label: 'میانی' },
            { id: 'research', label: 'پژوهشی' },
          ].map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLevelFilter(lvl.id)}
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium ${
                levelFilter === lvl.id
                  ? 'bg-zohor-primary text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {publishedPaths.map((lp) => {
          const linkedTopics = topics.filter(
            (t) => isTopicPubliclyVisible(t) && lp.topicIds.includes(t.id),
          );
          return (
            <article
              key={lp.id}
              onClick={() => onNavigateHash(`#site/learning/${lp.id}`)}
              data-testid={`public-learning-card-${lp.id}`}
              className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-6 transition-colors hover:border-zohor-primary/50 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[12px] text-zohor-secondary">
                  <span className="font-semibold text-zohor-primary">
                    سطح {LEARNING_LEVEL_MAP[lp.level].label}
                  </span>
                  <span className="zohor-numerals">
                    {lp.steps.length} مرحله
                  </span>
                </div>
                <h2 className="text-[18px] font-semibold text-zohor-text">
                  {lp.persianTitle}
                </h2>
                <p className="text-[13.5px] leading-7 text-zohor-secondary">
                  {lp.shortDescription}
                </p>
                {linkedTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {linkedTopics.map((t) => (
                      <span
                        key={t.id}
                        className="rounded border border-zohor-border bg-zohor-bg px-2.5 py-0.5 text-[11.5px] text-zohor-secondary"
                      >
                        {t.persianTitle}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-zohor-border/70 pt-3 text-[12.5px]">
                <span className="inline-flex items-center gap-1 text-zohor-secondary zohor-numerals">
                  <Clock className="h-3.5 w-3.5" />
                  {lp.estimatedStudyMinutes
                    ? `${lp.estimatedStudyMinutes} دقیقه`
                    : 'بدون محدودیت زمانی'}
                </span>
                <span className="font-medium text-zohor-primary">
                  مشاهده مراحل مسیر ←
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function PublicLearningDetailPage({
  pathId,
  onNavigateHash,
}: PageNavProps & { pathId: string }) {
  const { learningPaths, contents, topics } = useZohorDemoStore();
  const path = learningPaths.find(
    (lp) => lp.id === pathId && isLearningPathPubliclyVisible(lp),
  );

  if (!path) {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          مسیر یادگیری موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/learning')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به مسیرهای یادگیری
        </button>
      </div>
    );
  }

  const linkedTopics = topics.filter(
    (t) => isTopicPubliclyVisible(t) && path.topicIds.includes(t.id),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-7" data-testid="public-learning-detail-page">
      <button
        type="button"
        onClick={() => onNavigateHash('#site/learning')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به مسیرهای یادگیری
      </button>

      <header className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
          <span className="font-semibold text-zohor-primary">
            سطح {LEARNING_LEVEL_MAP[path.level].label}
          </span>
          <span>·</span>
          <span className="zohor-numerals">{path.steps.length} مرحله</span>
          {path.estimatedStudyMinutes && (
            <>
              <span>·</span>
              <span className="zohor-numerals">
                زمان مطالعه پیشنهادی: {path.estimatedStudyMinutes} دقیقه
              </span>
            </>
          )}
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          {path.persianTitle}
        </h1>
        <p className="text-[14px] leading-8 text-zohor-secondary">
          {path.shortDescription}
        </p>

        {linkedTopics.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {linkedTopics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onNavigateHash(`#site/topics/${t.id}`)}
                className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
              >
                {t.persianTitle}
              </button>
            ))}
          </div>
        )}
      </header>

      <section className="space-y-4">
        <h2 className="text-[17px] font-semibold text-zohor-text">
          مراحل گام‌به‌گام مسیر یادگیری
        </h2>
        <div className="space-y-4">
          {[...path.steps]
            .sort((a, b) => a.order - b.order)
            .map((step) => {
              const stepContents = contents.filter(
                (c) =>
                  isContentPubliclyVisible(c) && step.contentIds.includes(c.id),
              );
              return (
                <div
                  key={step.id}
                  className="rounded-2xl border border-zohor-border bg-zohor-surface p-5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zohor-cream text-[13px] font-semibold text-zohor-primary zohor-numerals">
                      {step.order}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-[16px] font-semibold text-zohor-text">
                        {step.title}
                      </h3>
                      {step.summary && (
                        <p className="text-[13px] leading-7 text-zohor-secondary">
                          {step.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {stepContents.length > 0 && (
                    <div className="mr-11 space-y-2 border-t border-zohor-border/70 pt-3">
                      <div className="text-[11.5px] font-medium text-zohor-secondary">
                        محتواهای پیشنهادی این گام:
                      </div>
                      {stepContents.map((c) => {
                        const target =
                          c.type === 'article'
                            ? `#site/articles/${c.id}`
                            : c.type === 'lecture'
                              ? `#site/lectures/${c.id}`
                              : `#site/narrations/${c.id}`;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onNavigateHash(target)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-zohor-border bg-zohor-bg px-3.5 py-2.5 text-right text-[13px] text-zohor-text hover:border-zohor-primary/50 hover:bg-zohor-cream-subtle"
                          >
                            <span className="inline-flex items-center gap-2">
                              <BookOpen className="h-4 w-4 text-zohor-primary" />
                              <span className="font-medium">{c.title}</span>
                            </span>
                            <span className="text-[12px] text-zohor-primary">
                              مطالعه ←
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}

export function PublicGlossaryPage({ onNavigateHash }: PageNavProps) {
  const { glossaryTerms } = useZohorDemoStore();
  const [query, setQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('all');

  const publishedTerms = glossaryTerms
    .filter(isGlossaryTermPubliclyVisible)
    .filter((t) => {
      if (
        selectedLetter !== 'all' &&
        normalizeFirstPersianLetter(t.persianTerm) !== selectedLetter
      ) {
        return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        t.persianTerm.toLowerCase().includes(q) ||
        t.shortDefinition.toLowerCase().includes(q) ||
        t.arabicEquivalents.some((a) => a.toLowerCase().includes(q)) ||
        t.englishEquivalents.some((e) => e.toLowerCase().includes(q))
      );
    });

  return (
    <div className="space-y-7" data-testid="public-glossary-page">
      <header className="space-y-3 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <Sparkles className="h-4 w-4" />
          <span>فرهنگ اصطلاحات علمی مهدویت</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          واژه‌نامه تخصصی ZOHOR
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          تعریف کوتاه و تفصیلی واژگان کلیدی مهدویت‌پژوهی با معادل‌های عربی و
          انگلیسی و پیوند به منابع و اصطلاحات مرتبط.
        </p>

        <div className="pt-1 max-w-md">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در واژه، تعریف یا معادل عربی و انگلیسی..."
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px]"
          />
        </div>

        {/* Persian Alphabet Index */}
        <div className="flex flex-wrap gap-1.5 pt-2">
          <button
            type="button"
            onClick={() => setSelectedLetter('all')}
            className={`h-8 rounded-md px-2.5 text-[12px] font-medium ${
              selectedLetter === 'all'
                ? 'bg-zohor-primary text-white'
                : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
            }`}
          >
            همه
          </button>
          {PERSIAN_ALPHABET_LETTERS.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setSelectedLetter(letter)}
              className={`h-8 w-8 rounded-md text-[12px] font-medium ${
                selectedLetter === letter
                  ? 'bg-zohor-primary text-white'
                  : 'border border-zohor-border bg-zohor-surface text-zohor-text hover:bg-zohor-cream-subtle'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {publishedTerms.map((term) => (
          <article
            key={term.id}
            onClick={() => onNavigateHash(`#site/glossary/${term.id}`)}
            data-testid={`public-glossary-card-${term.id}`}
            className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-5 transition-colors hover:border-zohor-primary/50 space-y-2.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-semibold text-zohor-text">
                {term.persianTerm}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-zohor-secondary">
                {term.arabicEquivalents[0] && (
                  <span>{term.arabicEquivalents[0]}</span>
                )}
                {term.englishEquivalents[0] && (
                  <span dir="ltr">{term.englishEquivalents[0]}</span>
                )}
              </div>
            </div>
            <p className="text-[13px] leading-7 text-zohor-secondary">
              {term.shortDefinition}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PublicGlossaryDetailPage({
  termId,
  onNavigateHash,
}: PageNavProps & { termId: string }) {
  const { glossaryTerms, topics, sources } = useZohorDemoStore();
  const term = glossaryTerms.find(
    (t) => t.id === termId && isGlossaryTermPubliclyVisible(t),
  );

  if (!term) {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          اصطلاح موردنظر در واژه‌نامه یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/glossary')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به واژه‌نامه
        </button>
      </div>
    );
  }

  const linkedTopics = topics.filter(
    (t) => isTopicPubliclyVisible(t) && term.topicIds.includes(t.id),
  );
  const linkedSources = sources.filter(
    (s) => isSourcePubliclyVisible(s) && term.sourceIds.includes(s.id),
  );
  const relatedTerms = glossaryTerms.filter(
    (g) =>
      isGlossaryTermPubliclyVisible(g) && term.relatedTermIds.includes(g.id),
  );

  return (
    <article
      className="mx-auto max-w-3xl space-y-6"
      data-testid="public-glossary-detail-page"
    >
      <button
        type="button"
        onClick={() => onNavigateHash('#site/glossary')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به واژه‌نامه تخصصی
      </button>

      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-5">
        <div className="space-y-2 border-b border-zohor-border pb-4">
          <h1 className="text-[26px] font-semibold text-zohor-text">
            {term.persianTerm}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-zohor-secondary">
            {term.arabicEquivalents.length > 0 && (
              <span>معادل عربی: {term.arabicEquivalents.join('، ')}</span>
            )}
            {term.englishEquivalents.length > 0 && (
              <span dir="ltr">
                English: {term.englishEquivalents.join(', ')}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-[13.5px] font-semibold text-zohor-primary">
            تعریف کوتاه
          </h2>
          <p className="text-[14.5px] leading-8 text-zohor-text">
            {term.shortDefinition}
          </p>
        </div>

        {term.detailedDefinition && (
          <div className="space-y-2">
            <h2 className="text-[13.5px] font-semibold text-zohor-primary">
              توضیح تفصیلی و کاربرد علمی
            </h2>
            <p className="text-[14px] leading-8 text-zohor-text/90">
              {term.detailedDefinition}
            </p>
          </div>
        )}

        {linkedTopics.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h3 className="mb-2 text-[13px] font-semibold text-zohor-text">
              موضوعات علمی مرتبط
            </h3>
            <div className="flex flex-wrap gap-2">
              {linkedTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onNavigateHash(`#site/topics/${t.id}`)}
                  className="rounded-lg border border-zohor-border bg-zohor-bg px-3 py-1 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                >
                  {t.persianTitle}
                </button>
              ))}
            </div>
          </div>
        )}

        {linkedSources.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h3 className="mb-2 text-[13px] font-semibold text-zohor-text">
              منابع ارجاعی
            </h3>
            <div className="space-y-1.5">
              {linkedSources.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onNavigateHash(`#site/library/${s.id}`)}
                  className="block text-right text-[13px] text-zohor-primary hover:underline"
                >
                  {s.persianTitle}
                </button>
              ))}
            </div>
          </div>
        )}

        {relatedTerms.length > 0 && (
          <div className="border-t border-zohor-border pt-4">
            <h3 className="mb-2 text-[13px] font-semibold text-zohor-text">
              اصطلاحات مرتبط
            </h3>
            <div className="flex flex-wrap gap-2">
              {relatedTerms.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => onNavigateHash(`#site/glossary/${rt.id}`)}
                  className="rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 py-1 text-[12.5px] font-medium text-zohor-primary hover:bg-zohor-cream"
                >
                  {rt.persianTerm}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
