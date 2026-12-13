import { useEffect } from 'react';
import { AlertTriangle, Archive, FolderGit2, Power, X } from 'lucide-react';
import { formatPersianNumber } from '../../i18n/fa';
import { TOPIC_CONTENT_TYPE_LABELS } from '../metadata';
import type { ScientificTopic, TopicDependencySummary } from '../types';

export type TopicDialogKind =
  | 'archive'
  | 'deactivate'
  | 'activate'
  | 'reparent'
  | 'unsaved';

interface TopicArchiveDialogProps {
  open: boolean;
  kind: TopicDialogKind;
  topic?: ScientificTopic | null;
  dependencies?: TopicDependencySummary | null;
  targetParentLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function TopicArchiveDialog({
  open,
  kind,
  topic,
  dependencies,
  targetParentLabel,
  onConfirm,
  onCancel,
}: TopicArchiveDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const titleByKind: Record<TopicDialogKind, string> = {
    archive: 'تأیید آرشیو موضوع علمی',
    deactivate: 'تأیید غیرفعال‌سازی موضوع علمی',
    activate: 'تأیید فعال‌سازی مجدد موضوع',
    reparent: 'تأیید تغییر موضوع والد و بررسی وابستگی‌ها',
    unsaved: 'تغییرات ذخیره‌نشده در فرم موضوع',
  };

  const confirmLabelByKind: Record<TopicDialogKind, string> = {
    archive: 'تأیید و آرشیو موضوع',
    deactivate: 'تأیید غیرفعال‌سازی',
    activate: 'تأیید فعال‌سازی',
    reparent: 'تأیید تغییر والد و ذخیره',
    unsaved: 'خروج بدون ذخیره',
  };

  const renderIcon = () => {
    switch (kind) {
      case 'archive':
        return <Archive className="h-[18px] w-[18px]" strokeWidth={1.75} />;
      case 'deactivate':
      case 'activate':
        return <Power className="h-[18px] w-[18px]" strokeWidth={1.75} />;
      case 'reparent':
        return <FolderGit2 className="h-[18px] w-[18px]" strokeWidth={1.75} />;
      case 'unsaved':
        return <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.75} />;
    }
  };

  const showDependencyBox =
    (kind === 'archive' || kind === 'deactivate' || kind === 'reparent') &&
    dependencies;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zohor-topic-dialog-title"
      data-testid="topic-confirm-dialog"
    >
      <div
        className="absolute inset-0 bg-zohor-text/30 backdrop-blur-[1px]"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-zohor-border bg-zohor-surface p-6 shadow-[0_18px_44px_-16px_rgba(64,54,46,0.24)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zohor-border bg-zohor-cream-subtle text-zohor-primary">
              {renderIcon()}
            </div>
            <h2
              id="zohor-topic-dialog-title"
              className="text-[15.5px] font-semibold text-zohor-text"
            >
              {titleByKind[kind]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن پنجره تأیید"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zohor-secondary transition-colors duration-150 hover:bg-zohor-cream-subtle hover:text-zohor-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-[13.5px] leading-7 text-zohor-text/90">
          {kind === 'archive' && topic && (
            <>
              <p>
                موضوع علمی <strong className="font-semibold text-zohor-text">«{topic.persianTitle}»</strong> به وضعیت{' '}
                <strong className="font-semibold text-zohor-text">آرشیوشده</strong> منتقل می‌شود.
              </p>
              <p className="text-[12.5px] text-zohor-secondary">
                حذف فیزیکی موضوعات علمی در ZOHOR مجاز نیست؛ با آرشیو کردن، این موضوع از فهرست انتخاب محتوای جدید کنار گذاشته می‌شود اما تمام سوابق و ارجاعات تاریخی آن محفوظ می‌مانند.
              </p>
            </>
          )}

          {kind === 'deactivate' && topic && (
            <>
              <p>
                موضوع علمی <strong className="font-semibold text-zohor-text">«{topic.persianTitle}»</strong> غیرفعال خواهد شد.
              </p>
              <p className="text-[12.5px] text-zohor-secondary">
                موضوعات غیرفعال در فهرست انتخاب موضوع برای ثبت محتوای جدید نمایش داده نمی‌شوند، اما محتواها و سوابق تاریخی متصل به آن‌ها بدون تغییر باقی می‌مانند.
              </p>
            </>
          )}

          {kind === 'activate' && topic && (
            <p>
              موضوع علمی <strong className="font-semibold text-zohor-text">«{topic.persianTitle}»</strong> مجدداً فعال شده و در فهرست انتخاب موضوع برای محتوای جدید در دسترس قرار می‌گیرد.
            </p>
          )}

          {kind === 'reparent' && topic && (
            <>
              <p>
                موضوع <strong className="font-semibold text-zohor-text">«{topic.persianTitle}»</strong> به زیرمجموعه{' '}
                <strong className="font-semibold text-zohor-text">«{targetParentLabel || 'موضوع اصلی (بدون والد)'}»</strong> منتقل خواهد شد.
              </p>
              <p className="text-[12.5px] text-zohor-secondary">
                این تغییر بر مسیر سلسله‌مراتبی (Breadcrumb) موضوع و زیرشاخه‌های آن اثر می‌گذارد؛ پیش از تأیید، وابستگی‌های زیر را بررسی کنید.
              </p>
            </>
          )}

          {kind === 'unsaved' && (
            <p>
              تغییراتی در فرم موضوع ثبت کرده‌اید که هنوز ذخیره نشده‌اند. در صورت خروج، این تغییرات موقت از دست می‌روند.
            </p>
          )}

          {showDependencyBox && (
            <div
              data-testid="topic-dependency-summary"
              className="rounded-lg border border-zohor-border bg-zohor-cream-subtle/70 p-3.5 text-[12.5px] space-y-2"
            >
              <div className="font-semibold text-zohor-text">
                گزارش وابستگی‌های این موضوع (داده آزمایشی):
              </div>

              <div className="zohor-numerals flex flex-wrap items-center gap-x-4 gap-y-1 text-zohor-text/85">
                <span>
                  زیرموضوع مستقیم: <strong>{formatPersianNumber(dependencies.directChildren.length)}</strong>
                </span>
                <span aria-hidden="true" className="text-zohor-border-strong">·</span>
                <span>
                  کل زیرشاخه‌ها: <strong>{formatPersianNumber(dependencies.totalDescendantsCount)}</strong>
                </span>
                <span aria-hidden="true" className="text-zohor-border-strong">·</span>
                <span>
                  محتوای نمونه مرتبط: <strong>{formatPersianNumber(dependencies.totalContentCount)}</strong>
                </span>
              </div>

              {dependencies.directChildren.length > 0 && (
                <div className="pt-1 border-t border-zohor-border/80">
                  <span className="text-zohor-secondary">زیرموضوعات مستقیم: </span>
                  <span className="text-zohor-text">
                    {dependencies.directChildren.map((child) => child.persianTitle).join('، ')}
                  </span>
                </div>
              )}

              {dependencies.directContent.length > 0 && (
                <div className="pt-1 border-t border-zohor-border/80 space-y-1">
                  <div className="text-zohor-secondary">نمونه محتواهای متصل مستقیم:</div>
                  <ul className="space-y-1 text-zohor-text">
                    {dependencies.directContent.slice(0, 4).map((item) => (
                      <li key={item.id} className="flex items-baseline justify-between gap-2 text-[12px]">
                        <span className="truncate">{item.title}</span>
                        <span className="shrink-0 text-[11px] text-zohor-secondary">
                          {TOPIC_CONTENT_TYPE_LABELS[item.contentType]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!dependencies.hasDependencies && (
                <div className="text-zohor-secondary">
                  در حال حاضر هیچ زیرموضوع یا محتوای نمونه متصلی برای این موضوع ثبت نشده است.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-zohor-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            data-testid="topic-dialog-cancel"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zohor-border bg-zohor-surface px-4 text-[13px] font-medium text-zohor-text whitespace-nowrap transition-colors duration-150 hover:bg-zohor-cream-subtle"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="topic-dialog-confirm"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zohor-primary px-4 text-[13px] font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-zohor-primary-hover"
          >
            {confirmLabelByKind[kind]}
          </button>
        </div>
      </div>
    </div>
  );
}
