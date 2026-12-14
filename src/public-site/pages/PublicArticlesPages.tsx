import { ArrowRight, FileText } from 'lucide-react';
import { isContentPubliclyVisible } from '../../shared/publicVisibility';
import { useZohorDemoStore } from '../../shared/zohorDemoStore';

interface ArticlesPagesProps {
  onNavigateHash: (hash: string) => void;
}

export function PublicArticlesPage({ onNavigateHash }: ArticlesPagesProps) {
  const { contents } = useZohorDemoStore();
  const articles = contents.filter(
    (c) => isContentPubliclyVisible(c) && c.type === 'article',
  );

  return (
    <div className="space-y-7" data-testid="public-articles-page">
      <header className="space-y-2 border-b border-zohor-border pb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-zohor-primary">
          <FileText className="h-4 w-4" />
          <span>جستارها و مقالات علمی</span>
        </div>
        <h1 className="text-[24px] font-semibold text-zohor-text">
          مقالات و پژوهش‌ها
        </h1>
        <p className="max-w-2xl text-[13.5px] leading-7 text-zohor-secondary">
          پژوهش‌های تحلیلی و مستند درباره مفاهیم، تاریخ، روش‌شناسی و پرسش‌های
          محوری حوزه مهدویت.
        </p>
      </header>

      {articles.length === 0 ? (
        <div
          data-testid="public-articles-empty"
          className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-2"
        >
          <p className="text-[14px] font-medium text-zohor-text">
            در حال حاضر مقاله منتشرشده‌ای برای نمایش عمومی وجود ندارد.
          </p>
          <p className="text-[12.5px] text-zohor-secondary">
            تنها مقالاتی با وضعیت «منتشرشده» در این بخش نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((art) => (
            <article
              key={art.id}
              onClick={() => onNavigateHash(`#site/articles/${art.id}`)}
              className="cursor-pointer rounded-2xl border border-zohor-border bg-zohor-surface p-6 transition-colors hover:border-zohor-primary/50 space-y-2.5"
            >
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
                <span className="font-medium text-zohor-primary">{art.topic}</span>
                <span>·</span>
                <span>
                  نویسنده: {art.type === 'article' ? art.payload.author : 'تحریریه'}
                </span>
                <span>·</span>
                <span className="zohor-numerals">{art.updatedAtLabel}</span>
              </div>
              <h2 className="text-[18px] font-semibold text-zohor-text">
                {art.title}
              </h2>
              <p className="text-[13.5px] leading-7 text-zohor-secondary">
                {art.summary}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function PublicArticleDetailPage({
  articleId,
  onNavigateHash,
}: ArticlesPagesProps & { articleId: string }) {
  const { contents } = useZohorDemoStore();
  const article = contents.find(
    (c) =>
      c.id === articleId &&
      isContentPubliclyVisible(c) &&
      c.type === 'article',
  );

  if (!article || article.type !== 'article') {
    return (
      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-8 text-center space-y-4">
        <h1 className="text-[18px] font-semibold text-zohor-text">
          مقاله موردنظر یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => onNavigateHash('#site/articles')}
          className="inline-flex h-9 items-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white"
        >
          بازگشت به مقالات
        </button>
      </div>
    );
  }

  return (
    <article
      className="mx-auto max-w-3xl space-y-7"
      data-testid="public-article-detail-page"
    >
      <button
        type="button"
        onClick={() => onNavigateHash('#site/articles')}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-zohor-secondary hover:text-zohor-primary"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        بازگشت به مقالات و پژوهش‌ها
      </button>

      <header className="space-y-3 border-b border-zohor-border pb-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-zohor-secondary">
          <span className="font-semibold text-zohor-primary">
            {article.topic}
          </span>
          <span>·</span>
          <span>نویسنده: {article.payload.author}</span>
          <span>·</span>
          <span className="zohor-numerals">
            تاریخ نگارش: {article.payload.writtenDate}
          </span>
          <span>·</span>
          <span>زبان: {article.payload.language}</span>
        </div>
        <h1 className="text-[24px] font-semibold leading-snug text-zohor-text sm:text-[28px]">
          {article.title}
        </h1>
        <p className="text-[14.5px] leading-8 text-zohor-secondary">
          {article.summary}
        </p>
      </header>

      <div className="rounded-2xl border border-zohor-border bg-zohor-surface p-6 sm:p-8 space-y-5">
        <div className="whitespace-pre-line text-[14.5px] leading-9 text-zohor-text">
          {article.payload.body}
        </div>

        {article.payload.references && (
          <div className="border-t border-zohor-border pt-5 space-y-2">
            <h2 className="text-[14.5px] font-semibold text-zohor-text">
              منابع و ارجاعات مقاله
            </h2>
            <p className="text-[13px] leading-7 text-zohor-secondary">
              {article.payload.references}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
