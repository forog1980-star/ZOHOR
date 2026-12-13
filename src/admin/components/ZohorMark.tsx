interface ZohorMarkProps {
  collapsed?: boolean;
  wordmark: string;
  subtitle: string;
}

export function ZohorMark({ collapsed = false, wordmark, subtitle }: ZohorMarkProps) {
  return (
    <div
      className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} select-none`}
      aria-label={`${wordmark} — ${subtitle}`}
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 28 28"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="14" cy="14" r="10.2" />
          <ellipse cx="14" cy="14" rx="4.8" ry="10.2" />
          <path d="M4.2 11.2h19.6" />
          <path d="M4.2 16.8h19.6" />
        </svg>
      </div>

      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className="font-editorial text-[20px] font-semibold tracking-[0.14em] text-zohor-text leading-none">
            {wordmark}
          </div>
          <div className="mt-1 truncate text-[12px] font-normal text-zohor-secondary">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
}
