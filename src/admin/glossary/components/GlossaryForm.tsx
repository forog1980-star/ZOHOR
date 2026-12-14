import { useState, type FormEvent } from 'react';
import { ArrowRight, Save } from 'lucide-react';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { getSelectableActiveTopics } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { formatGlossaryTimestamp, GLOSSARY_STATUSES } from '../metadata';
import type { GlossaryPublishStatus, GlossaryTerm } from '../types';

interface GlossaryFormProps {
  mode: 'create' | 'edit';
  initialTerm?: GlossaryTerm | null;
  allTerms: GlossaryTerm[];
  onSave: (term: GlossaryTerm) => void;
  onCancel: () => void;
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function GlossaryForm({
  mode,
  initialTerm,
  allTerms,
  onSave,
  onCancel,
}: GlossaryFormProps) {
  const activeTopics = getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS);

  const [id, setId] = useState(
    initialTerm?.id ?? `term-new-${allTerms.length + 1}`,
  );
  const [persianTerm, setPersianTerm] = useState(
    initialTerm?.persianTerm ?? '',
  );
  const [arabicInput, setArabicInput] = useState(
    initialTerm?.arabicEquivalents.join('، ') ?? '',
  );
  const [englishInput, setEnglishInput] = useState(
    initialTerm?.englishEquivalents.join(', ') ?? '',
  );
  const [shortDefinition, setShortDefinition] = useState(
    initialTerm?.shortDefinition ?? '',
  );
  const [detailedDefinition, setDetailedDefinition] = useState(
    initialTerm?.detailedDefinition ?? '',
  );
  const [researchNote, setResearchNote] = useState(
    initialTerm?.researchNote ?? '',
  );
  const [status, setStatus] = useState<GlossaryPublishStatus>(
    initialTerm?.status ?? 'draft',
  );
  const [topicIds, setTopicIds] = useState<string[]>(
    initialTerm?.topicIds ?? ['topic-mahdaviyat'],
  );
  const [sourceIds, setSourceIds] = useState<string[]>(
    initialTerm?.sourceIds ?? [],
  );
  const [relatedTermIds, setRelatedTermIds] = useState<string[]>(
    initialTerm?.relatedTermIds ?? [],
  );
  const [error, setError] = useState<string | null>(null);

  const toggleId = (
    targetId: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    if (list.includes(targetId)) {
      setter(list.filter((item) => item !== targetId));
    } else {
      setter([...list, targetId]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = id.trim();

    if (!/^[a-zA-Z0-9_-]{3,48}$/.test(trimmedId)) {
      setError(
        'شناسه اصطلاح باید بین ۳ تا ۴۸ کاراکتر و شامل حروف انگلیسی، عدد یا خط تیره باشد.',
      );
      return;
    }

    if (
      mode === 'create' &&
      allTerms.some((t) => t.id.toLowerCase() === trimmedId.toLowerCase())
    ) {
      setError('این شناسه اصطلاح قبلاً ثبت شده است؛ لطفاً شناسه یکتا وارد کنید.');
      return;
    }

    if (!persianTerm.trim() || !shortDefinition.trim() || !detailedDefinition.trim()) {
      setError('وارد کردن واژه فارسی، تعریف کوتاه و تعریف تفصیلی الزامی است.');
      return;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatGlossaryTimestamp(now);

    const record: GlossaryTerm = {
      id: trimmedId,
      persianTerm: persianTerm.trim(),
      arabicEquivalents: parseCommaList(arabicInput),
      englishEquivalents: parseCommaList(englishInput),
      shortDefinition: shortDefinition.trim(),
      detailedDefinition: detailedDefinition.trim(),
      researchNote: researchNote.trim() || undefined,
      topicIds,
      sourceIds,
      relatedTermIds: relatedTermIds.filter((rid) => rid !== trimmedId),
      status,
      createdAt: initialTerm?.createdAt ?? nowIso,
      createdAtLabel: initialTerm?.createdAtLabel ?? nowLabel,
      updatedAt: nowIso,
      updatedAtLabel: nowLabel,
      isSampleData: true,
    };

    setError(null);
    onSave(record);
  };

  return (
    <section
      aria-label={
        mode === 'create' ? 'ثبت اصطلاح جدید واژه‌نامه' : 'ویرایش اصطلاح واژه‌نامه'
      }
      data-testid="glossary-form"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-zohor-text">
            {mode === 'create'
              ? 'ثبت اصطلاح تخصصی جدید'
              : `ویرایش اصطلاح: ${initialTerm?.persianTerm ?? ''}`}
          </h2>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            تعاریف ثبت‌شده در این مرحله آزمایشی هستند و نباید بدون منبع معتبر
            به‌عنوان تعریف قطعی علمی منتشر شوند.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[12.5px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
        >
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>بازگشت به فهرست</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="zohor-card p-5 sm:p-6 space-y-5">
        {error && (
          <div
            role="alert"
            data-testid="glossary-form-error"
            className="rounded-lg border px-3.5 py-2.5 text-[12.5px] font-medium"
            style={{
              color: 'var(--zohor-status-revision)',
              borderColor:
                'color-mix(in srgb, var(--zohor-status-revision) 35%, transparent)',
              backgroundColor:
                'color-mix(in srgb, var(--zohor-status-revision) 8%, white)',
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              شناسه یکتا <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              dir="ltr"
              value={id}
              disabled={mode === 'edit'}
              onChange={(e) => setId(e.target.value)}
              data-testid="glossary-input-id"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text disabled:bg-zohor-cream-subtle/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              واژه فارسی <span className="text-zohor-primary">*</span>
            </label>
            <input
              type="text"
              value={persianTerm}
              onChange={(e) => setPersianTerm(e.target.value)}
              data-testid="glossary-input-term"
              placeholder="مثلاً توقیع یا انتظار"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              وضعیت انتشار نمایشی
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as GlossaryPublishStatus)}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            >
              {GLOSSARY_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              معادل‌های عربی (با ویرگول جدا کنید)
            </label>
            <input
              type="text"
              value={arabicInput}
              onChange={(e) => setArabicInput(e.target.value)}
              data-testid="glossary-input-arabic"
              placeholder="مثلاً: الانتظار، انتظار الفرج"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              معادل‌های انگلیسی (با کاما جدا کنید)
            </label>
            <input
              type="text"
              dir="ltr"
              value={englishInput}
              onChange={(e) => setEnglishInput(e.target.value)}
              data-testid="glossary-input-english"
              placeholder="e.g. Intizar, Active Expectation"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            تعریف کوتاه <span className="text-zohor-primary">*</span>
          </label>
          <textarea
            rows={2}
            value={shortDefinition}
            onChange={(e) => setShortDefinition(e.target.value)}
            data-testid="glossary-input-short"
            placeholder="تعریف کوتاه و روشن برای نمایش در فهرست واژه‌نامه..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            تعریف تفصیلی <span className="text-zohor-primary">*</span>
          </label>
          <textarea
            rows={3}
            value={detailedDefinition}
            onChange={(e) => setDetailedDefinition(e.target.value)}
            data-testid="glossary-input-detailed"
            placeholder="شرح تفصیلی اصطلاح همراه با تصریح وضعیت آزمایشی تا زمان بازبینی علمی..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            توضیح پژوهشی (اختیاری)
          </label>
          <input
            type="text"
            value={researchNote}
            onChange={(e) => setResearchNote(e.target.value)}
            placeholder="نکته روش‌شناختی، اختلاف کاربرد تاریخی یا ارجاع تکمیلی..."
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text"
          />
        </div>

        {/* Connections */}
        <div className="grid grid-cols-1 gap-4 border-t border-zohor-border pt-4 lg:grid-cols-3">
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              موضوعات علمی مرتبط (مرحله ۵)
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {activeTopics.map((item) => (
                <label key={item.id} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={topicIds.includes(item.id)}
                    onChange={() => toggleId(item.id, topicIds, setTopicIds)}
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{item.pathLabel}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              منابع مستند کتابخانه (مرحله ۶)
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {SAMPLE_SCIENTIFIC_SOURCES.slice(0, 10).map((src) => (
                <label key={src.id} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sourceIds.includes(src.id)}
                    onChange={() => toggleId(src.id, sourceIds, setSourceIds)}
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{src.persianTitle}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              اصطلاحات مرتبط
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {allTerms
                .filter((t) => t.id !== initialTerm?.id)
                .map((t) => (
                  <label key={t.id} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={relatedTermIds.includes(t.id)}
                      onChange={() =>
                        toggleId(t.id, relatedTermIds, setRelatedTermIds)
                      }
                      className="h-3.5 w-3.5 accent-[#80664F]"
                    />
                    <span className="truncate">{t.persianTerm}</span>
                  </label>
                ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-zohor-border pt-4">
          <button
            type="submit"
            data-testid="glossary-form-submit"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>{mode === 'create' ? 'ثبت اصطلاح' : 'ذخیره تغییرات'}</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
        </div>
      </form>
    </section>
  );
}
