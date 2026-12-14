import type { GlossaryPublishStatus } from './types';

export interface GlossaryStatusMeta {
  id: GlossaryPublishStatus;
  label: string;
  toneToken: string;
}

export const GLOSSARY_STATUSES: GlossaryStatusMeta[] = [
  { id: 'published_demo', label: 'منتشرشده (نمایشی)', toneToken: 'var(--zohor-status-published)' },
  { id: 'draft', label: 'پیش‌نویس', toneToken: 'var(--zohor-status-draft)' },
  { id: 'archived', label: 'آرشیوشده', toneToken: 'var(--zohor-status-archived)' },
];

export const GLOSSARY_STATUS_MAP: Record<GlossaryPublishStatus, GlossaryStatusMeta> =
  GLOSSARY_STATUSES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<GlossaryPublishStatus, GlossaryStatusMeta>);

export const PERSIAN_ALPHABET_LETTERS: string[] = [
  'ا',
  'ب',
  'ت',
  'ج',
  'ح',
  'خ',
  'د',
  'ر',
  'ز',
  'س',
  'ش',
  'ص',
  'ع',
  'غ',
  'ف',
  'ق',
  'ک',
  'م',
  'ن',
  'و',
  'ه',
  'ی',
];

export function normalizeFirstPersianLetter(text: string): string {
  const first = text.trim().charAt(0);
  if (first === 'آ' || first === 'أ' || first === 'إ') return 'ا';
  if (first === 'ك') return 'ک';
  if (first === 'ي') return 'ی';
  return first;
}

export function formatGlossaryTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return formatted.replace(/\s*[,،]\s*/, ' · ');
}
