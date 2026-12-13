import { ArrowRight, BookOpenText, MessageSquareText, PanelTop, Settings } from 'lucide-react';
import type { AdminLocaleDictionary } from '../i18n/fa';
import type { AdminRouteId } from '../types/admin';

interface SectionPlaceholderPageProps {
  route: Exclude<AdminRouteId, 'dashboard'>;
  contextNote?: string | null;
  onBackToDashboard: () => void;
  dictionary: AdminLocaleDictionary;
}

function SectionIcon({ route }: { route: Exclude<AdminRouteId, 'dashboard'> }) {
  const className = 'h-5 w-5 text-zohor-primary';
  switch (route) {
    case 'content':
      return <BookOpenText className={className} strokeWidth={1.65} />;
    case 'banners':
      return <PanelTop className={className} strokeWidth={1.65} />;
    case 'comments':
      return <MessageSquareText className={className} strokeWidth={1.65} />;
    case 'settings':
      return <Settings className={className} strokeWidth={1.65} />;
  }
}

export function SectionPlaceholderPage({
  route,
  contextNote,
  onBackToDashboard,
  dictionary,
}: SectionPlaceholderPageProps) {
  const section = dictionary.placeholderPages.sections[route];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-zohor-primary">
            {dictionary.placeholderPages.developmentLabel}
          </p>
          <h1 className="mt-1 text-[21px] sm:text-[23px] font-semibold tracking-tight text-zohor-text">
            {section.title}
          </h1>
          <p className="mt-1 text-[13.5px] text-zohor-secondary">{section.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <ArrowRight className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <span>{dictionary.placeholderPages.backToDashboard}</span>
        </button>
      </div>

      <section className="zohor-card p-6 sm:p-7">
        <div className="flex items-start gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zohor-border bg-zohor-cream-subtle"
            aria-hidden="true"
          >
            <SectionIcon route={route} />
          </div>
          <div className="min-w-0 max-w-2xl">
            <p className="text-[14px] leading-7 text-zohor-text">{section.summary}</p>
            <p className="mt-2.5 text-[13px] leading-7 text-zohor-secondary">
              {dictionary.placeholderPages.phaseNotice}
            </p>
            {contextNote && (
              <p className="mt-3 border-t border-zohor-border pt-3 text-[12.5px] text-zohor-primary">
                {contextNote}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 border-t border-zohor-border pt-5">
          <h2 className="text-[13px] font-semibold text-zohor-text">
            محدوده پیش‌بینی‌شده برای مراحل بعدی
          </h2>
          <ul className="mt-3 space-y-2 text-[13px] text-zohor-secondary">
            {section.plannedScope.map((item, idx) => (
              <li key={item} className="flex items-baseline gap-2.5">
                <span className="zohor-numerals text-[12px] font-medium text-zohor-primary">
                  ۰{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
