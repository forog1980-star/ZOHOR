import { Archive, ArrowRight, BookOpen, Edit3, FolderTree, Link2 } from 'lucide-react';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { formatTopicPath } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { GLOSSARY_STATUS_MAP } from '../metadata';
import type { GlossaryTerm } from '../types';

interface GlossaryDetailViewProps {
  term: GlossaryTerm;
  allTerms: GlossaryTerm[];
  onBack: () => void;
  onEdit: (term: GlossaryTerm) => void;
  onArchive: (term: GlossaryTerm) => void;
  onSelectRelated: (termId: string) => void;
}

export function GlossaryDetailView({
  term,
  allTerms,
  onBack,
  onEdit,
  onArchive,
  onSelectRelated,
}: GlossaryDetailViewProps) {
  const statusMeta = GLOSSARY_STATUS_MAP[term.status];

  return (
    <div
      className="space-y-5"
      data-testid="glossary-detail"
      data-term-id={term.id}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="glossary-detail-back"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>بازگشت به فهرست واژه‌نامه</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(term)}
            data-testid="glossary-detail-edit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zohor-primary px-3.5 text-[12.5px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>ویرایش اصطلاح</span>
          </button>

          {term.status !== 'archived' && (
            <button
              type="button"
              onClick={() => onArchive(term)}
              data-testid="glossary-detail-archive"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle px-3 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>آرشیو غیرمخرب</span>
            </button>
          )}
        </div>
      </div>

      <section className="zohor-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zohor-border pb-3">
          <div>
            <h2 className="text-[20px] font-semibold text-zohor-text">
              {term.persianTerm}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-zohor-secondary">
              {term.arabicEquivalents.length > 0 && (
                <span>عربی: {term.arabicEquivalents.join(' · ')}</span>
              )}
              {term.englishEquivalents.length > 0 && (
                <span dir="ltr">{term.englishEquivalents.join(' · ')}</span>
              )}
            </div>
          </div>
          <div className="text-left text-[12px]">
            <div style={{ color: statusMeta.toneToken }} className="font-medium">
              {statusMeta.label}
            </div>
            <div className="font-mono text-[11px] text-zohor-secondary" dir="ltr">
              {term.id}
            </div>
          </div>
        </div>

        <div className="space-y-3 text-[13.5px] leading-7 text-zohor-text">
          <div>
            <div className="text-[12px] font-medium text-zohor-secondary">
              تعریف کوتاه
            </div>
            <p className="mt-0.5">{term.shortDefinition}</p>
          </div>

          <div>
            <div className="text-[12px] font-medium text-zohor-secondary">
              تعریف تفصیلی (داده آزمایشی)
            </div>
            <p className="mt-0.5 leading-8 text-zohor-text/90">
              {term.detailedDefinition}
            </p>
          </div>

          {term.researchNote && (
            <div className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 p-3.5 text-[12.5px] leading-6 text-zohor-secondary">
              <strong className="font-medium text-zohor-text">
                یادداشت پژوهشی:{' '}
              </strong>
              {term.researchNote}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-zohor-border pt-4 text-[12.5px] sm:grid-cols-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zohor-secondary">
              <FolderTree className="h-3.5 w-3.5 text-zohor-primary" />
              <span>موضوعات مرتبط</span>
            </div>
            <div className="text-zohor-text">
              {term.topicIds.length > 0
                ? term.topicIds
                    .map((tid) => formatTopicPath(SAMPLE_SCIENTIFIC_TOPICS, tid) || tid)
                    .join(' · ')
                : 'ثبت نشده'}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zohor-secondary">
              <BookOpen className="h-3.5 w-3.5 text-zohor-primary" />
              <span>منابع مستند</span>
            </div>
            <div className="text-zohor-text">
              {term.sourceIds.length > 0
                ? term.sourceIds
                    .map(
                      (sid) =>
                        SAMPLE_SCIENTIFIC_SOURCES.find((s) => s.id === sid)
                          ?.persianTitle ?? sid,
                    )
                    .join(' · ')
                : 'ثبت نشده'}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zohor-secondary">
              <Link2 className="h-3.5 w-3.5 text-zohor-primary" />
              <span>اصطلاحات مرتبط</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {term.relatedTermIds.length > 0 ? (
                term.relatedTermIds.map((rid) => {
                  const found = allTerms.find((t) => t.id === rid);
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectRelated(rid)}
                      className="text-zohor-primary hover:underline"
                    >
                      {found ? found.persianTerm : rid}
                    </button>
                  );
                })
              ) : (
                <span className="text-zohor-secondary">ثبت نشده</span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
