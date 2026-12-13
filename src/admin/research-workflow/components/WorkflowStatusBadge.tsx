import {
  PUBLICATION_STATE_LABELS,
  SCIENTIFIC_STATE_LABELS,
  WORKFLOW_STAGE_MAP,
} from '../metadata';
import type {
  ScientificVerificationState,
  WorkflowPublicationState,
  WorkflowStage,
} from '../types';

export function WorkflowStatusBadge({
  stage,
  compact = false,
}: {
  stage: WorkflowStage;
  compact?: boolean;
}) {
  const meta = WORKFLOW_STAGE_MAP[stage];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{
        color: meta.toneToken,
        borderColor: `color-mix(in srgb, ${meta.toneToken} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${meta.toneToken} 10%, transparent)`,
      }}
    >
      {meta.label}
    </span>
  );
}

export function ScientificStateBadge({
  state,
  compact = false,
}: {
  state: ScientificVerificationState;
  compact?: boolean;
}) {
  const meta = SCIENTIFIC_STATE_LABELS[state];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{
        color: meta.toneToken,
        borderColor: `color-mix(in srgb, ${meta.toneToken} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${meta.toneToken} 9%, transparent)`,
      }}
    >
      علمی: {meta.label}
    </span>
  );
}

export function PublicationStateBadge({
  state,
  compact = false,
}: {
  state: WorkflowPublicationState;
  compact?: boolean;
}) {
  const meta = PUBLICATION_STATE_LABELS[state];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11.5px]'
      }`}
      style={{
        color: meta.toneToken,
        borderColor: `color-mix(in srgb, ${meta.toneToken} 32%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${meta.toneToken} 9%, transparent)`,
      }}
    >
      انتشار: {meta.label}
    </span>
  );
}
