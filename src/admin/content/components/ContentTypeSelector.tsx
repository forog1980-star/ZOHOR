import { ArrowRight, BookMarked, BookOpen, FileText, Mic, ScrollText } from 'lucide-react';
import { CONTENT_TYPES } from '../metadata';
import type { ContentType } from '../types';

interface ContentTypeSelectorProps {
  onSelectType: (type: ContentType) => void;
  onCancel: () => void;
}

function TypeIcon({ type }: { type: ContentType }) {
  const className = 'h-5 w-5 text-zohor-primary';
  switch (type) {
    case 'quran_ref':
      return <BookMarked className={className} strokeWidth={1.65} />;
    case 'hadith':
      return <ScrollText className={className} strokeWidth={1.65} />;
    case 'article':
      return <FileText className={className} strokeWidth={1.65} />;
    case 'book':
      return <BookOpen className={className} strokeWidth={1.65} />;
    case 'lecture':
      return <Mic className={className} strokeWidth={1.65} />;
  }
}

export function ContentTypeSelector({
  onSelectType,
  onCancel,
}: ContentTypeSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-zohor-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-zohor-primary">
            ثبت آزمایشی محتوای جدید · گام نخست
          </p>
          <h1 className="mt-1 text-[21px] sm:text-[23px] font-semibold tracking-tight text-zohor-text">
            انتخاب نوع محتوا
          </h1>
          <p className="mt-1 text-[13.5px] text-zohor-secondary">
            نوع محتوای مورد نظر را انتخاب کنید تا فرم اختصاصی متناسب با ماهیت آن نمایش داده شود.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:border-zohor-border-strong hover:bg-zohor-cream-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
        >
          <ArrowRight className="h-4 w-4 text-zohor-primary" strokeWidth={1.75} />
          <span>بازگشت به فهرست</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONTENT_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => onSelectType(type.id)}
            className="zohor-card zohor-card-interactive group flex w-full flex-col items-stretch justify-between p-5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zohor-primary"
          >
            <div className="flex w-full items-center justify-between gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zohor-cream-subtle transition-colors duration-150 group-hover:bg-zohor-cream"
                aria-hidden="true"
              >
                <TypeIcon type={type.id} />
              </span>
              <span className="text-[11.5px] font-medium text-zohor-primary">
                انتخاب فرم
              </span>
            </div>

            <div className="mt-4 w-full text-right">
              <div className="text-[15px] font-semibold text-zohor-text">
                {type.label}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-zohor-secondary">
                {type.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
