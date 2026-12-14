import { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { getSelectableActiveTopics } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { GlossaryDetailView } from '../components/GlossaryDetailView';
import { GlossaryForm } from '../components/GlossaryForm';
import {
  formatGlossaryTimestamp,
  GLOSSARY_STATUS_MAP,
  GLOSSARY_STATUSES,
  normalizeFirstPersianLetter,
  PERSIAN_ALPHABET_LETTERS,
} from '../metadata';
import { SAMPLE_GLOSSARY_TERMS } from '../sampleGlossaryData';
import type {
  GlossaryFilterState,
  GlossaryPublishStatus,
  GlossaryTerm,
} from '../types';

type ViewMode = 'list' | 'detail' | 'create' | 'edit';

const INITIAL_FILTERS: GlossaryFilterState = {
  query: '',
  letter: 'all',
  topicId: 'all',
  status: 'all',
};

interface GlossaryPageProps {
  externalTerms?: GlossaryTerm[];
  onTermsChange?: (next: GlossaryTerm[]) => void;
}

export function GlossaryPage({
  externalTerms,
  onTermsChange,
}: GlossaryPageProps) {
  const [localTerms, setLocalTerms] = useState<GlossaryTerm[]>(
    () => SAMPLE_GLOSSARY_TERMS,
  );
  const terms = externalTerms ?? localTerms;
  const setTerms = (updater: (prev: GlossaryTerm[]) => GlossaryTerm[]) => {
    const next = updater(terms);
    if (onTermsChange) {
      onTermsChange(next);
    } else {
      setLocalTerms(next);
    }
  };

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<GlossaryFilterState>(INITIAL_FILTERS);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeTopics = useMemo(
    () => getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS),
    [],
  );

  const selectedTerm = useMemo(
    () => terms.find((t) => t.id === selectedId) ?? null,
    [terms, selectedId],
  );

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.letter !== 'all' ||
    filters.topicId !== 'all' ||
    filters.status !== 'all';

  const filteredTerms = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return terms
      .filter((term) => {
        if (filters.status !== 'all' && term.status !== filters.status) {
          return false;
        }
        if (
          filters.topicId !== 'all' &&
          !term.topicIds.includes(filters.topicId)
        ) {
          return false;
        }
        if (
          filters.letter !== 'all' &&
          normalizeFirstPersianLetter(term.persianTerm) !== filters.letter
        ) {
          return false;
        }
        if (q) {
          const hay = `${term.id} ${term.persianTerm} ${term.arabicEquivalents.join(' ')} ${term.englishEquivalents.join(' ')} ${term.shortDefinition}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.persianTerm.localeCompare(b.persianTerm, 'fa'));
  }, [terms, filters]);

  const handleSaveTerm = (record: GlossaryTerm) => {
    if (viewMode === 'create') {
      setTerms((prev) => [record, ...prev]);
      setFeedback(`اصطلاح «${record.persianTerm}» در واژه‌نامه موقت ثبت شد.`);
    } else {
      setTerms((prev) => prev.map((t) => (t.id === record.id ? record : t)));
      setFeedback(`تغییرات اصطلاح «${record.persianTerm}» ذخیره شد.`);
    }
    setSelectedId(record.id);
    setViewMode('detail');
  };

  const handleArchiveTerm = (target: GlossaryTerm) => {
    const now = new Date();
    setTerms((prev) =>
      prev.map((t) =>
        t.id === target.id
          ? {
              ...t,
              status: 'archived',
              updatedAt: now.toISOString(),
              updatedAtLabel: formatGlossaryTimestamp(now),
            }
          : t,
      ),
    );
    setFeedback(`اصطلاح «${target.persianTerm}» به‌صورت غیرمخرب آرشیو شد.`);
  };

  return (
    <div className="space-y-6" data-testid="glossary-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[20px] font-semibold text-zohor-text">
            مدیریت واژه‌نامه تخصصی
          </h1>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            ثبت، دسته‌بندی و پیش‌نمایش اصطلاحات تخصصی مهدویت همراه با معادل‌های
            عربی و انگلیسی و پیوند به موضوعات و منابع (داده آزمایشی).
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            type="button"
            onClick={() => setViewMode('create')}
            data-testid="glossary-create-btn"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>ثبت اصطلاح جدید</span>
          </button>
        )}
      </header>

      {feedback && (
        <div
          role="status"
          data-testid="glossary-feedback-banner"
          className="flex items-start justify-between gap-3 rounded-xl border border-zohor-border bg-zohor-cream-subtle px-4 py-3 text-[12.5px] text-zohor-text"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-zohor-primary" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="بستن پیام"
            className="text-zohor-secondary hover:text-zohor-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {viewMode === 'create' || (viewMode === 'edit' && selectedTerm) ? (
        <GlossaryForm
          mode={viewMode}
          initialTerm={viewMode === 'edit' ? selectedTerm : null}
          allTerms={terms}
          onSave={handleSaveTerm}
          onCancel={() => setViewMode(selectedTerm ? 'detail' : 'list')}
        />
      ) : viewMode === 'detail' && selectedTerm ? (
        <GlossaryDetailView
          term={selectedTerm}
          allTerms={terms}
          onBack={() => setViewMode('list')}
          onEdit={(t) => {
            setSelectedId(t.id);
            setViewMode('edit');
          }}
          onArchive={handleArchiveTerm}
          onSelectRelated={(rid) => {
            if (terms.some((t) => t.id === rid)) {
              setSelectedId(rid);
            }
          }}
        />
      ) : (
        <div className="space-y-5">
          {/* Alphabetical + Search Filters */}
          <section className="zohor-card p-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zohor-secondary" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) =>
                    setFilters({ ...filters, query: e.target.value })
                  }
                  placeholder="جست‌وجوی واژه فارسی، معادل عربی یا انگلیسی..."
                  data-testid="glossary-search-input"
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface pr-9 pl-3 text-[13px] text-zohor-text"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  aria-label="دسته‌بندی موضوعی"
                  value={filters.topicId}
                  onChange={(e) =>
                    setFilters({ ...filters, topicId: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                >
                  <option value="all">همه موضوعات علمی</option>
                  {activeTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.persianTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="فیلتر وضعیت"
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      status: e.target.value as GlossaryPublishStatus | 'all',
                    })
                  }
                  className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text"
                >
                  <option value="all">همه وضعیت‌ها</option>
                  {GLOSSARY_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Persian Alphabet Filter Bar */}
            <div
              className="flex flex-wrap items-center gap-1 border-t border-zohor-border/70 pt-3"
              aria-label="فیلتر حروف الفبا"
            >
              <button
                type="button"
                onClick={() => setFilters({ ...filters, letter: 'all' })}
                data-testid="glossary-letter-all"
                className={`h-7 rounded-md px-2.5 text-[12px] transition-colors ${
                  filters.letter === 'all'
                    ? 'bg-zohor-primary text-white font-medium'
                    : 'bg-zohor-cream-subtle/60 text-zohor-text hover:bg-zohor-cream'
                }`}
              >
                همه
              </button>
              {PERSIAN_ALPHABET_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setFilters({ ...filters, letter })}
                  data-testid={`glossary-letter-${letter}`}
                  className={`h-7 min-w-7 rounded-md px-2 text-[12px] transition-colors ${
                    filters.letter === letter
                      ? 'bg-zohor-primary text-white font-medium'
                      : 'text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-zohor-secondary">
              <span className="zohor-numerals" data-testid="glossary-list-count">
                نمایش {formatPersianNumber(filteredTerms.length)} اصطلاح از مجموع{' '}
                {formatPersianNumber(terms.length)} مدخل واژه‌نامه
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="inline-flex items-center gap-1 text-zohor-primary hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>بازنشانی فیلترها</span>
                </button>
              )}
            </div>
          </section>

          {/* Terms List */}
          {filteredTerms.length === 0 ? (
            <section className="zohor-card p-10 text-center text-[13.5px] text-zohor-secondary">
              هیچ اصطلاحی با فیلترهای انتخاب‌شده یافت نشد.
            </section>
          ) : (
            <div className="zohor-card divide-y divide-zohor-border/80">
              {filteredTerms.map((term) => {
                const st = GLOSSARY_STATUS_MAP[term.status];
                return (
                  <article
                    key={term.id}
                    data-testid={`glossary-row-${term.id}`}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(term.id);
                            setViewMode('detail');
                          }}
                          className="text-[15px] font-semibold text-zohor-text hover:text-zohor-primary"
                        >
                          {term.persianTerm}
                        </button>
                        {term.arabicEquivalents[0] && (
                          <span className="text-[12.5px] text-zohor-secondary">
                            ({term.arabicEquivalents[0]})
                          </span>
                        )}
                        {term.englishEquivalents[0] && (
                          <span
                            className="text-[12px] text-zohor-secondary"
                            dir="ltr"
                          >
                            {term.englishEquivalents[0]}
                          </span>
                        )}
                        <span
                          style={{ color: st.toneToken }}
                          className="text-[11.5px] font-medium"
                        >
                          · {st.label}
                        </span>
                      </div>
                      <p className="text-[12.5px] leading-6 text-zohor-secondary">
                        {term.shortDefinition}
                      </p>
                      <div className="zohor-numerals text-[11px] text-zohor-secondary">
                        <span className="font-mono" dir="ltr">
                          {term.id}
                        </span>{' '}
                        · {formatPersianNumber(term.topicIds.length)} موضوع ·{' '}
                        {formatPersianNumber(term.sourceIds.length)} منبع
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(term.id);
                          setViewMode('detail');
                        }}
                        data-testid={`glossary-open-${term.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>مشاهده</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(term.id);
                          setViewMode('edit');
                        }}
                        data-testid={`glossary-edit-${term.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12px] text-zohor-text hover:bg-zohor-cream-subtle"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>ویرایش</span>
                      </button>
                      {term.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleArchiveTerm(term)}
                          data-testid={`glossary-archive-${term.id}`}
                          aria-label={`آرشیو ${term.persianTerm}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-secondary hover:bg-zohor-cream-subtle hover:text-zohor-text"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
