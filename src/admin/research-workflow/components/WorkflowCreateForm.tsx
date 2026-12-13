import { useState, type FormEvent } from 'react';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { SAMPLE_CONTENT_ITEMS } from '../../content/sampleContentData';
import { SAMPLE_MEDIA_ITEMS } from '../../media/sampleMediaData';
import { SAMPLE_SCIENTIFIC_SOURCES } from '../../sources/sampleSourceData';
import { getSelectableActiveTopics } from '../../topics/metadata';
import { SAMPLE_SCIENTIFIC_TOPICS } from '../../topics/sampleTopicData';
import { SAMPLE_ADMIN_USERS } from '../../users/sampleUserData';
import {
  formatWorkflowTimestamp,
  WORKFLOW_RECORD_TYPE_MAP,
  WORKFLOW_RECORD_TYPES,
} from '../metadata';
import type { ResearchWorkflowRecord, WorkflowRecordType } from '../types';

interface WorkflowCreateFormProps {
  existingIds: string[];
  onSubmit: (record: ResearchWorkflowRecord) => void;
  onCancel: () => void;
}

export function WorkflowCreateForm({
  existingIds,
  onSubmit,
  onCancel,
}: WorkflowCreateFormProps) {
  const activeUsers = SAMPLE_ADMIN_USERS.filter((u) => u.status === 'active');
  const activeTopics = getSelectableActiveTopics(SAMPLE_SCIENTIFIC_TOPICS);

  const [customId, setCustomId] = useState(`wf-${901 + existingIds.length}`);
  const [title, setTitle] = useState('');
  const [recordType, setRecordType] = useState<WorkflowRecordType>('hadith');
  const [summary, setSummary] = useState('');
  const [requiresIndependentReview, setRequiresIndependentReview] = useState(
    WORKFLOW_RECORD_TYPE_MAP.hadith.defaultRequiresIndependentReview,
  );
  const [linkedContentId, setLinkedContentId] = useState<string>('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([
    'topic-mahdaviyat',
  ]);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([
    'src-al-kafi',
  ]);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);

  const [submitterUserId, setSubmitterUserId] = useState('usr-content-02');
  const [leadResearcherUserId, setLeadResearcherUserId] =
    useState('usr-content-02');
  const [initialEvaluatorUserId, setInitialEvaluatorUserId] =
    useState('usr-content-03');
  const [finalDecisionMakerUserId, setFinalDecisionMakerUserId] =
    useState('usr-super-01');
  const [publisherUserId, setPublisherUserId] = useState('usr-super-01');

  const [error, setError] = useState<string | null>(null);

  const handleRecordTypeChange = (nextType: WorkflowRecordType) => {
    setRecordType(nextType);
    setRequiresIndependentReview(
      WORKFLOW_RECORD_TYPE_MAP[nextType].defaultRequiresIndependentReview,
    );
  };

  const toggleSelection = (
    id: string,
    current: string[],
    setter: (next: string[]) => void,
  ) => {
    if (current.includes(id)) {
      setter(current.filter((item) => item !== id));
    } else {
      setter([...current, id]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = customId.trim() || `wf-${Date.now()}`;

    if (!/^[a-zA-Z0-9_-]{3,40}$/.test(trimmedId)) {
      setError(
        'شناسه گردش کار باید بین ۳ تا ۴۰ کاراکتر و شامل حروف انگلیسی، عدد یا خط تیره باشد.',
      );
      return;
    }

    if (existingIds.includes(trimmedId)) {
      setError('این شناسه گردش کار قبلاً ثبت شده است؛ لطفاً شناسه یکتا وارد کنید.');
      return;
    }

    if (!title.trim() || !summary.trim()) {
      setError('وارد کردن عنوان پرونده و خلاصه پژوهشی الزامی است.');
      return;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatWorkflowTimestamp(now);

    const newRecord: ResearchWorkflowRecord = {
      id: trimmedId,
      title: title.trim(),
      recordType,
      summary: summary.trim(),
      stage: 'draft',
      scientificStatus: 'unverified',
      publicationStatus: 'not_published',
      requiresIndependentReview,
      linkedContentId: linkedContentId || null,
      topicIds: selectedTopicIds,
      sourceIds: selectedSourceIds,
      mediaIds: selectedMediaIds,
      responsibilities: {
        submitterUserId,
        leadResearcherUserId,
        initialEvaluatorUserId: initialEvaluatorUserId || null,
        independentReviewerUserId: null,
        finalDecisionMakerUserId: finalDecisionMakerUserId || null,
        publisherUserId: publisherUserId || null,
      },
      evaluations: [],
      disagreements: [],
      timeline: [
        {
          id: `tl-${trimmedId}-1`,
          kind: 'created',
          actorUserId: submitterUserId,
          timestamp: nowIso,
          timestampLabel: nowLabel,
          summary: `ایجاد پرونده جدید «${title.trim()}» در مرحله پیش‌نویس (منتشرنشده)`,
        },
      ],
      createdAt: nowIso,
      createdAtLabel: nowLabel,
      updatedAt: nowIso,
      updatedAtLabel: nowLabel,
      isSampleData: true,
    };

    setError(null);
    onSubmit(newRecord);
  };

  return (
    <section
      aria-label="ایجاد پرونده گردش کار پژوهش"
      data-testid="workflow-create-form"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-zohor-text">
            ایجاد پرونده جدید در گردش کار پژوهش
          </h2>
          <p className="mt-1 text-[13px] text-zohor-secondary">
            هر پرونده جدید به‌طور پیش‌فرض در مرحله «پیش‌نویس» و وضعیت «منتشرنشده»
            ایجاد می‌شود و تنها پس از طی مراحل علمی قابل تأیید و انتشار مستقل است.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          data-testid="workflow-cancel-create"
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
            data-testid="workflow-create-error"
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              شناسه یکتای پرونده
            </label>
            <input
              type="text"
              dir="ltr"
              value={customId}
              onChange={(e) => setCustomId(e.target.value)}
              data-testid="workflow-input-id"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 font-mono text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              نوع رکورد علمی <span className="text-zohor-primary">*</span>
            </label>
            <select
              value={recordType}
              onChange={(e) =>
                handleRecordTypeChange(e.target.value as WorkflowRecordType)
              }
              data-testid="workflow-input-type"
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              {WORKFLOW_RECORD_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
              اتصال به رکورد محتوا (مرحله ۲)
            </label>
            <select
              value={linkedContentId}
              onChange={(e) => setLinkedContentId(e.target.value)}
              className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3 text-[12.5px] text-zohor-text focus:border-zohor-primary focus:outline-none"
            >
              <option value="">بدون اتصال مستقیم (مستقل)</option>
              {SAMPLE_CONTENT_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} — {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            عنوان پرونده پژوهشی <span className="text-zohor-primary">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-testid="workflow-input-title"
            placeholder="مثلاً بررسی تطبیقی نقل روایت انتظار در منابع متقدم قرن چهارم"
            className="h-10 w-full rounded-lg border border-zohor-border bg-zohor-surface px-3.5 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] font-medium text-zohor-text">
            خلاصه علمی و دامنه بررسی <span className="text-zohor-primary">*</span>
          </label>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            data-testid="workflow-input-summary"
            placeholder="خلاصه روشن از موضوع پرونده، منابع اولیه و نکات نیازمند بررسی علمی..."
            className="w-full rounded-lg border border-zohor-border bg-zohor-surface p-3 text-[13px] text-zohor-text focus:border-zohor-primary focus:outline-none"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-zohor-border bg-zohor-cream-subtle/60 px-3.5 py-2.5 text-[12.5px] text-zohor-text">
          <input
            type="checkbox"
            checked={requiresIndependentReview}
            onChange={(e) => setRequiresIndependentReview(e.target.checked)}
            data-testid="workflow-input-requires-independent"
            className="h-4 w-4 accent-[#80664F]"
          />
          <span>
            نیازمند بازبینی مستقل علمی توسط شخصی غیر از ثبت‌کننده و ارزیاب اولیه
          </span>
        </label>

        {/* Separated Responsibilities */}
        <div className="border-t border-zohor-border pt-4 space-y-3">
          <div className="text-[13.5px] font-semibold text-zohor-text">
            تفکیک مسئولیت‌ها در گردش کار (متصل به کاربران آزمایشی مرحله ۸)
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                ثبت‌کننده اولیه
              </label>
              <select
                value={submitterUserId}
                onChange={(e) => setSubmitterUserId(e.target.value)}
                data-testid="workflow-input-submitter"
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
              >
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                پژوهشگر مسئول
              </label>
              <select
                value={leadResearcherUserId}
                onChange={(e) => setLeadResearcherUserId(e.target.value)}
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
              >
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                ارزیاب اولیه پیشنهادی
              </label>
              <select
                value={initialEvaluatorUserId}
                onChange={(e) => setInitialEvaluatorUserId(e.target.value)}
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
              >
                <option value="">تعیین در مرحله بررسی</option>
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                مسئول تصمیم نهایی
              </label>
              <select
                value={finalDecisionMakerUserId}
                onChange={(e) => setFinalDecisionMakerUserId(e.target.value)}
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
              >
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-zohor-text">
                مسئول انتشار (جدا از ارزیابی علمی)
              </label>
              <select
                value={publisherUserId}
                onChange={(e) => setPublisherUserId(e.target.value)}
                className="h-9 w-full rounded-lg border border-zohor-border bg-zohor-surface px-2.5 text-[12.5px] text-zohor-text"
              >
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Cross-module scholarly references */}
        <div className="border-t border-zohor-border pt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              موضوعات علمی مرتبط (مرحله ۵)
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {activeTopics.slice(0, 10).map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 text-zohor-text"
                >
                  <input
                    type="checkbox"
                    checked={selectedTopicIds.includes(item.id)}
                    onChange={() =>
                      toggleSelection(
                        item.id,
                        selectedTopicIds,
                        setSelectedTopicIds,
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{item.pathLabel}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              منابع علمی مرتبط (مرحله ۶)
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {SAMPLE_SCIENTIFIC_SOURCES.slice(0, 8).map((src) => (
                <label
                  key={src.id}
                  className="flex cursor-pointer items-center gap-2 text-zohor-text"
                >
                  <input
                    type="checkbox"
                    checked={selectedSourceIds.includes(src.id)}
                    onChange={() =>
                      toggleSelection(
                        src.id,
                        selectedSourceIds,
                        setSelectedSourceIds,
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{src.persianTitle}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-zohor-text">
              رسانه‌های پشتیبان (مرحله ۷)
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-zohor-border bg-zohor-surface p-2.5 text-[12px]">
              {SAMPLE_MEDIA_ITEMS.map((med) => (
                <label
                  key={med.id}
                  className="flex cursor-pointer items-center gap-2 text-zohor-text"
                >
                  <input
                    type="checkbox"
                    checked={selectedMediaIds.includes(med.id)}
                    onChange={() =>
                      toggleSelection(
                        med.id,
                        selectedMediaIds,
                        setSelectedMediaIds,
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#80664F]"
                  />
                  <span className="truncate">{med.title}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-zohor-border pt-4">
          <button
            type="submit"
            data-testid="workflow-submit-create"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-zohor-primary px-5 text-[13px] font-medium text-white hover:bg-zohor-primary-hover"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
            <span>ثبت پرونده در مرحله پیش‌نویس</span>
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
