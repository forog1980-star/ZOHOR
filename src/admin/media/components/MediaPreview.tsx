import {
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Music,
} from 'lucide-react';
import { formatFileSizePersian, MEDIA_TYPE_MAP } from '../metadata';
import type { MediaItem } from '../types';

interface MediaPreviewProps {
  item: Pick<
    MediaItem,
    | 'title'
    | 'mediaType'
    | 'fileName'
    | 'extension'
    | 'fileSizeBytes'
    | 'dimensions'
    | 'duration'
    | 'hostingMode'
    | 'localPreviewUrl'
    | 'samplePreviewTheme'
  >;
  compact?: boolean;
}

function SampleScholarlySvg({
  theme,
}: {
  theme: NonNullable<MediaItem['samplePreviewTheme']>;
}) {
  if (theme === 'manuscript') {
    return (
      <svg
        viewBox="0 0 320 180"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="320" height="180" fill="#F2E9DB" />
        <rect
          x="18"
          y="16"
          width="284"
          height="148"
          rx="6"
          fill="#FAF6EE"
          stroke="#C7B69E"
          strokeWidth="1.5"
        />
        <rect
          x="26"
          y="24"
          width="268"
          height="132"
          rx="3"
          fill="none"
          stroke="#DFD3C2"
          strokeWidth="1"
        />
        <line x1="60" y1="54" x2="260" y2="54" stroke="#80664F" strokeWidth="2" opacity="0.55" />
        <line x1="80" y1="74" x2="260" y2="74" stroke="#82796F" strokeWidth="1.5" opacity="0.45" />
        <line x1="68" y1="94" x2="260" y2="94" stroke="#82796F" strokeWidth="1.5" opacity="0.45" />
        <line x1="92" y1="114" x2="260" y2="114" stroke="#82796F" strokeWidth="1.5" opacity="0.45" />
        <line x1="120" y1="134" x2="260" y2="134" stroke="#82796F" strokeWidth="1.5" opacity="0.35" />
      </svg>
    );
  }

  if (theme === 'diagram') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="180" fill="#F5F1E8" />
        <line x1="42" y1="92" x2="278" y2="92" stroke="#80664F" strokeWidth="2" />
        {[64, 128, 192, 256].map((cx, i) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={92}
              r={10}
              fill={i === 0 ? '#80664F' : '#FFFFFF'}
              stroke="#80664F"
              strokeWidth="2"
            />
            <rect
              x={cx - 22}
              y={i % 2 === 0 ? 46 : 114}
              width="44"
              height="20"
              rx="4"
              fill="#EDE5D9"
              stroke="#D6CBBF"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (theme === 'architecture') {
    return (
      <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="180" fill="#EFE8DC" />
        <path
          d="M40 144 H280 M70 144 V86 Q160 36 250 86 V144"
          fill="#F9F6F0"
          stroke="#80664F"
          strokeWidth="1.75"
        />
        <path
          d="M112 144 V100 Q160 68 208 100 V144"
          fill="#EDE5D9"
          stroke="#9E8975"
          strokeWidth="1.25"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
      <rect width="320" height="180" fill="#F4EFE7" />
      <rect
        x="48"
        y="30"
        width="224"
        height="120"
        rx="8"
        fill="#FFFFFF"
        stroke="#D6CBBF"
      />
      <circle cx="160" cy="90" r="34" fill="#EDE5D9" stroke="#80664F" strokeWidth="1.5" />
      <circle cx="160" cy="90" r="22" fill="none" stroke="#80664F" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
}

export function MediaPreview({ item, compact = false }: MediaPreviewProps) {
  const typeMeta = MEDIA_TYPE_MAP[item.mediaType];

  if (item.mediaType === 'image') {
    return (
      <div
        data-testid="media-preview-box"
        className={`overflow-hidden rounded-lg border border-zohor-border bg-zohor-cream-subtle ${
          compact ? 'h-12 w-16 shrink-0' : 'aspect-[16/9] w-full'
        }`}
      >
        {item.localPreviewUrl ? (
          <img
            src={item.localPreviewUrl}
            alt={item.title || item.fileName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative h-full w-full">
            <SampleScholarlySvg theme={item.samplePreviewTheme ?? 'manuscript'} />
            {!compact && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-md border border-zohor-border/80 bg-zohor-surface/92 px-3 py-1.5 text-[11.5px] text-zohor-text">
                <span className="truncate font-medium">
                  پیش‌نمایش تصویری نمونه (بدون بارگذاری خارجی)
                </span>
                {item.dimensions && (
                  <span className="zohor-numerals shrink-0 text-zohor-secondary" dir="ltr">
                    {item.dimensions.width}×{item.dimensions.height}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (compact) {
    const Icon =
      item.mediaType === 'audio'
        ? Music
        : item.mediaType === 'video'
          ? Film
          : item.mediaType === 'pdf'
            ? FileText
            : item.mediaType === 'other_allowed'
              ? FileSpreadsheet
              : ImageIcon;

    return (
      <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span className="mt-0.5 font-mono text-[10px] uppercase text-zohor-secondary">
          {item.extension || typeMeta.shortLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="media-preview-box"
      className="rounded-lg border border-zohor-border bg-zohor-cream-subtle p-5 space-y-3"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface text-zohor-primary">
          {item.mediaType === 'audio' ? (
            <Music className="h-5 w-5" strokeWidth={1.75} />
          ) : item.mediaType === 'video' ? (
            <Film className="h-5 w-5" strokeWidth={1.75} />
          ) : item.mediaType === 'pdf' ? (
            <FileText className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <FileSpreadsheet className="h-5 w-5" strokeWidth={1.75} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-semibold text-zohor-text">
            {item.fileName || 'نام فایل ثبت نشده'}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-zohor-secondary">
            <span>{typeMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono uppercase">{item.extension || '—'}</span>
            <span aria-hidden="true">·</span>
            <span className="zohor-numerals">
              {formatFileSizePersian(item.fileSizeBytes)}
            </span>
            {item.duration && (
              <>
                <span aria-hidden="true">·</span>
                <span className="zohor-numerals">مدت: {item.duration}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {item.localPreviewUrl && item.mediaType === 'audio' && (
        <audio controls src={item.localPreviewUrl} className="w-full" />
      )}

      {item.localPreviewUrl && item.mediaType === 'video' && (
        <video
          controls
          src={item.localPreviewUrl}
          className="max-h-64 w-full rounded-md border border-zohor-border bg-black/5"
        />
      )}

      {!item.localPreviewUrl && (
        <p className="rounded-md border border-zohor-border/80 bg-zohor-surface px-3.5 py-2.5 text-[12px] leading-6 text-zohor-secondary">
          {item.hostingMode === 'referenced'
            ? 'این رسانه در حالت ارجاعی ثبت شده است و فایل اصلی در سرور منبع نگهداری می‌شود. در این مرحله هیچ بارگذاری یا پخش مستقیم از سرویس خارجی فعال نیست.'
            : 'این رکورد آزمایشی برای ارزیابی رابط مدیریت رسانه است. برای پیش‌نمایش موقت می‌توانید در فرم ویرایش یک فایل محلی مجاز انتخاب کنید (بدون ارسال به سرور).'}
        </p>
      )}
    </div>
  );
}
