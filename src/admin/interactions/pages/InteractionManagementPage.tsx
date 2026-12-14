import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { InteractionDetailView } from '../components/InteractionDetailView';
import { InteractionFilters } from '../components/InteractionFilters';
import { InteractionList } from '../components/InteractionList';
import { InteractionTabs } from '../components/InteractionTabs';
import { ModerationDialog } from '../components/ModerationDialog';
import {
  ADMIN_ROLE_POLICIES,
  derivePublishStatusAfterModeration,
  deriveQuestionAnswerStatus,
  INTERACTION_TOPICS,
  MODERATION_STATUS_MAP,
  nowIsoLocal,
  OFFICIAL_REPLY_STATUS_LABELS,
  PUBLISH_STATUS_MAP,
} from '../metadata';
import {
  SAMPLE_COMMENTS,
  SAMPLE_QUESTIONS,
} from '../sampleInteractionData';
import type {
  AdminRolePreview,
  CommentFilterState,
  CommentItem,
  CommentReplyItem,
  InteractionTabId,
  ModerationStatus,
  OfficialReplyStatus,
  PublishStatus,
  QuestionFilterState,
  QuestionItem,
} from '../types';

interface InteractionManagementPageProps {
  activeRole?: AdminRolePreview;
  onChangeRole?: (role: AdminRolePreview) => void;
  externalComments?: CommentItem[];
  onCommentsChange?: Dispatch<SetStateAction<CommentItem[]>>;
  externalQuestions?: QuestionItem[];
  onQuestionsChange?: Dispatch<SetStateAction<QuestionItem[]>>;
}

const DEFAULT_COMMENT_FILTERS: CommentFilterState = {
  query: '',
  moderationStatus: 'all',
  publishStatus: 'all',
  submitterType: 'all',
  topic: 'all',
  sortBy: 'newest',
};

const DEFAULT_QUESTION_FILTERS: QuestionFilterState = {
  query: '',
  moderationStatus: 'all',
  answerStatus: 'all',
  topic: 'all',
  sortBy: 'newest',
};

const PAGE_SIZE = 5;

type PendingAction =
  | {
      kind: 'comment_moderation';
      commentId: string;
      nextStatus: ModerationStatus;
      subjectTitle: string;
      initialNote?: string;
    }
  | {
      kind: 'comment_publish';
      commentId: string;
      nextPublish: PublishStatus;
      subjectTitle: string;
    }
  | {
      kind: 'reply_moderation';
      commentId: string;
      replyId: string;
      nextStatus: ModerationStatus;
      subjectTitle: string;
      initialNote?: string;
    }
  | {
      kind: 'reply_publish';
      commentId: string;
      replyId: string;
      nextPublish: PublishStatus;
      subjectTitle: string;
    }
  | {
      kind: 'question_moderation';
      questionId: string;
      nextStatus: ModerationStatus;
      subjectTitle: string;
      initialNote?: string;
    }
  | {
      kind: 'question_publish';
      questionId: string;
      nextPublish: PublishStatus;
      subjectTitle: string;
    }
  | {
      kind: 'official_reply_status';
      questionId: string;
      nextStatus: OfficialReplyStatus;
      subjectTitle: string;
    };

function cloneInitialComments(): CommentItem[] {
  return SAMPLE_COMMENTS.map((c) => ({
    ...c,
    replies: c.replies.map((r) => ({ ...r })),
  }));
}

function cloneInitialQuestions(): QuestionItem[] {
  return SAMPLE_QUESTIONS.map((q) => ({
    ...q,
    officialReply: q.officialReply ? { ...q.officialReply } : null,
  }));
}

function toMs(dateStr: string): number {
  const ms = new Date(dateStr).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

function buildDialogMeta(action: PendingAction): {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'primary' | 'warning' | 'danger' | 'success';
  showNoteField: boolean;
  initialNote?: string;
} {
  if (
    action.kind === 'comment_moderation' ||
    action.kind === 'reply_moderation' ||
    action.kind === 'question_moderation'
  ) {
    const entityLabel =
      action.kind === 'comment_moderation'
        ? 'نظر کاربر'
        : action.kind === 'reply_moderation'
          ? 'پاسخ کاربر'
          : 'پرسش کاربر';
    const statusLabel = MODERATION_STATUS_MAP[action.nextStatus].label;

    if (action.nextStatus === 'approved') {
      return {
        title: `تأیید بررسی ${entityLabel}؟`,
        description:
          action.kind === 'comment_moderation'
            ? `وضعیت بررسی «${action.subjectTitle}» به «تأییدشده» و وضعیت انتشار به «آماده انتشار» تغییر می‌کند. توجه: تأیید نظر اصلی باعث تأیید یا انتشار خودکار پاسخ‌های آن نمی‌شود.`
            : `وضعیت بررسی «${action.subjectTitle}» به «تأییدشده» تغییر می‌کند و به‌صورت خودکار منتشر نمی‌شود؛ برای نمایش عمومی باید اقدام «انتشار» را جداگانه اجرا کنید.`,
        confirmLabel: 'بله، تأیید شود',
        tone: 'success',
        showNoteField: true,
        initialNote: action.initialNote,
      };
    }

    if (action.nextStatus === 'rejected') {
      return {
        title: `رد ${entityLabel}؟`,
        description: `وضعیت بررسی «${action.subjectTitle}» به «ردشده» و وضعیت انتشار آن به «منتشرنشده» تغییر می‌یابد و در گفت‌وگوی عمومی نمایش داده نخواهد شد.`,
        confirmLabel: 'بله، رد شود',
        tone: 'danger',
        showNoteField: true,
        initialNote: action.initialNote,
      };
    }

    if (action.nextStatus === 'archived') {
      return {
        title: `بایگانی ${entityLabel}؟`,
        description: `این مورد به‌جای حذف دائمی به وضعیت «بایگانی‌شده» منتقل و از انتشار عمومی خارج می‌شود.`,
        confirmLabel: 'بله، بایگانی شود',
        tone: 'warning',
        showNoteField: true,
        initialNote: action.initialNote,
      };
    }

    return {
      title: `تغییر وضعیت بررسی به «${statusLabel}»؟`,
      description: `وضعیت بررسی «${action.subjectTitle}» به «${statusLabel}» و وضعیت انتشار آن به «منتشرنشده» تنظیم می‌شود.`,
      confirmLabel: `تغییر به ${statusLabel}`,
      tone: 'warning',
      showNoteField: true,
      initialNote: action.initialNote,
    };
  }

  if (
    action.kind === 'comment_publish' ||
    action.kind === 'reply_publish' ||
    action.kind === 'question_publish'
  ) {
    const isPublish = action.nextPublish === 'published';
    const label = PUBLISH_STATUS_MAP[action.nextPublish].label;
    return {
      title: isPublish ? 'انتشار دستی در نمای عمومی؟' : 'لغو انتشار از نمای عمومی؟',
      description: isPublish
        ? `وضعیت انتشار «${action.subjectTitle}» به‌صورت دستی به «${label}» تغییر می‌یابد (صرفاً در حافظه موقت رابط کاربری).`
        : `وضعیت انتشار «${action.subjectTitle}» به «${label}» بازگردانده می‌شود.`,
      confirmLabel: isPublish ? 'بله، منتشر شود' : 'بله، لغو انتشار شود',
      tone: isPublish ? 'primary' : 'warning',
      showNoteField: false,
    };
  }

  // Official reply status transition
  const statusLabel = OFFICIAL_REPLY_STATUS_LABELS[action.nextStatus];
  if (action.nextStatus === 'approved') {
    return {
      title: 'تأیید انسانی پاسخ رسمی ZOHOR؟',
      description:
        'این پاسخ به وضعیت «تأییدشده (منتشرنشده)» منتقل می‌شود. پاسخ پس از تأیید به‌صورت خودکار منتشر یا برای کاربر ارسال نمی‌گردد.',
      confirmLabel: 'تأیید پاسخ رسمی',
      tone: 'success',
      showNoteField: false,
    };
  }
  if (action.nextStatus === 'published') {
    return {
      title: 'انتشار دستی پاسخ رسمی ZOHOR؟',
      description:
        'وضعیت پاسخ رسمی به «منتشرشده» تغییر می‌یابد (صرفاً در حافظه موقت این جلسه و بدون ارسال ایمیل یا اعلان واقعی).',
      confirmLabel: 'انتشار پاسخ رسمی',
      tone: 'primary',
      showNoteField: false,
    };
  }
  return {
    title: `تغییر وضعیت پاسخ رسمی به «${statusLabel}»؟`,
    description:
      'با این اقدام می‌توانید متن پاسخ رسمی را مجدداً پیش از تأیید و انتشار نهایی اصلاح کنید.',
    confirmLabel: 'تأیید تغییر وضعیت',
    tone: 'warning',
    showNoteField: false,
  };
}

export function InteractionManagementPage({
  activeRole: controlledRole,
  onChangeRole: controlledOnChangeRole,
  externalComments,
  onCommentsChange,
  externalQuestions,
  onQuestionsChange,
}: InteractionManagementPageProps) {
  const [localRole, setLocalRole] = useState<AdminRolePreview>('super_admin');
  const activeRole = controlledRole ?? localRole;
  const handleRoleChange = (nextRole: AdminRolePreview) => {
    if (controlledOnChangeRole) {
      controlledOnChangeRole(nextRole);
    } else {
      setLocalRole(nextRole);
    }
  };

  const [activeTab, setActiveTab] = useState<InteractionTabId>('comments');
  const [localComments, setLocalComments] =
    useState<CommentItem[]>(cloneInitialComments);
  const [localQuestions, setLocalQuestions] = useState<QuestionItem[]>(
    cloneInitialQuestions,
  );
  const comments = externalComments ?? localComments;
  const setComments = onCommentsChange ?? setLocalComments;
  const questions = externalQuestions ?? localQuestions;
  const setQuestions = onQuestionsChange ?? setLocalQuestions;

  const [commentFilters, setCommentFilters] = useState<CommentFilterState>(
    DEFAULT_COMMENT_FILTERS,
  );
  const [questionFilters, setQuestionFilters] = useState<QuestionFilterState>(
    DEFAULT_QUESTION_FILTERS,
  );
  const [commentPage, setCommentPage] = useState(1);
  const [questionPage, setQuestionPage] = useState(1);

  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(
    null,
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const commentTopics = useMemo(() => {
    const set = new Set<string>(INTERACTION_TOPICS);
    comments.forEach((c) => set.add(c.relatedTopic));
    return Array.from(set);
  }, [comments]);

  const questionTopics = useMemo(() => {
    const set = new Set<string>(INTERACTION_TOPICS);
    questions.forEach((q) => set.add(q.relatedTopic));
    return Array.from(set);
  }, [questions]);

  const hasActiveCommentFilters =
    commentFilters.query.trim() !== '' ||
    commentFilters.moderationStatus !== 'all' ||
    commentFilters.publishStatus !== 'all' ||
    commentFilters.submitterType !== 'all' ||
    commentFilters.topic !== 'all' ||
    commentFilters.sortBy !== DEFAULT_COMMENT_FILTERS.sortBy;

  const hasActiveQuestionFilters =
    questionFilters.query.trim() !== '' ||
    questionFilters.moderationStatus !== 'all' ||
    questionFilters.answerStatus !== 'all' ||
    questionFilters.topic !== 'all' ||
    questionFilters.sortBy !== DEFAULT_QUESTION_FILTERS.sortBy;

  const filteredComments = useMemo(() => {
    const q = commentFilters.query.trim().toLowerCase();
    return comments
      .filter((comment) => {
        if (q) {
          const inBody = comment.body.toLowerCase().includes(q);
          const inAuthor = comment.authorDisplayName.toLowerCase().includes(q);
          const inContent = comment.relatedContentTitle
            .toLowerCase()
            .includes(q);
          const inReplies = comment.replies.some(
            (r) =>
              r.body.toLowerCase().includes(q) ||
              r.authorDisplayName.toLowerCase().includes(q),
          );
          if (!inBody && !inAuthor && !inContent && !inReplies) return false;
        }
        if (
          commentFilters.moderationStatus !== 'all' &&
          comment.moderationStatus !== commentFilters.moderationStatus
        ) {
          return false;
        }
        if (
          commentFilters.publishStatus !== 'all' &&
          comment.publishStatus !== commentFilters.publishStatus
        ) {
          return false;
        }
        if (
          commentFilters.submitterType !== 'all' &&
          comment.submitterType !== commentFilters.submitterType
        ) {
          return false;
        }
        if (
          commentFilters.topic !== 'all' &&
          comment.relatedTopic !== commentFilters.topic
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        commentFilters.sortBy === 'newest'
          ? toMs(b.createdAt) - toMs(a.createdAt)
          : toMs(a.createdAt) - toMs(b.createdAt),
      );
  }, [comments, commentFilters]);

  const filteredQuestions = useMemo(() => {
    const q = questionFilters.query.trim().toLowerCase();
    return questions
      .filter((question) => {
        if (q) {
          const inTitle = question.title.toLowerCase().includes(q);
          const inBody = question.body.toLowerCase().includes(q);
          const inAuthor = question.authorDisplayName.toLowerCase().includes(q);
          if (!inTitle && !inBody && !inAuthor) return false;
        }
        if (
          questionFilters.moderationStatus !== 'all' &&
          question.moderationStatus !== questionFilters.moderationStatus
        ) {
          return false;
        }
        if (
          questionFilters.answerStatus !== 'all' &&
          question.answerStatus !== questionFilters.answerStatus
        ) {
          return false;
        }
        if (
          questionFilters.topic !== 'all' &&
          question.relatedTopic !== questionFilters.topic
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        questionFilters.sortBy === 'newest'
          ? toMs(b.createdAt) - toMs(a.createdAt)
          : toMs(a.createdAt) - toMs(b.createdAt),
      );
  }, [questions, questionFilters]);

  const commentTotalPages = Math.max(
    1,
    Math.ceil(filteredComments.length / PAGE_SIZE),
  );
  const safeCommentPage = Math.min(commentPage, commentTotalPages);
  const paginatedComments = useMemo(() => {
    const start = (safeCommentPage - 1) * PAGE_SIZE;
    return filteredComments.slice(start, start + PAGE_SIZE);
  }, [filteredComments, safeCommentPage]);

  const questionTotalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / PAGE_SIZE),
  );
  const safeQuestionPage = Math.min(questionPage, questionTotalPages);
  const paginatedQuestions = useMemo(() => {
    const start = (safeQuestionPage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safeQuestionPage]);

  const selectedComment = useMemo(
    () => comments.find((c) => c.id === selectedCommentId) ?? null,
    [comments, selectedCommentId],
  );

  const selectedQuestion = useMemo(
    () => questions.find((q) => q.id === selectedQuestionId) ?? null,
    [questions, selectedQuestionId],
  );

  const executePendingAction = (note?: string) => {
    if (!pendingAction) return;

    switch (pendingAction.kind) {
      case 'comment_moderation': {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== pendingAction.commentId) return c;
            // Replies remain strictly untouched when moderating the parent comment
            return {
              ...c,
              moderationStatus: pendingAction.nextStatus,
              publishStatus: derivePublishStatusAfterModeration(
                pendingAction.nextStatus,
                c.publishStatus,
              ),
              moderationNote: note !== undefined && note !== '' ? note : c.moderationNote,
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت بررسی نظر به «${MODERATION_STATUS_MAP[pendingAction.nextStatus].label}» تغییر یافت (پاسخ‌های زیرمجموعه مستقل باقی ماندند).`,
        );
        break;
      }

      case 'comment_publish': {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== pendingAction.commentId) return c;
            if (
              pendingAction.nextPublish === 'published' &&
              c.moderationStatus !== 'approved'
            ) {
              return c;
            }
            return {
              ...c,
              publishStatus: pendingAction.nextPublish,
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت انتشار نظر به «${PUBLISH_STATUS_MAP[pendingAction.nextPublish].label}» به‌روزرسانی شد.`,
        );
        break;
      }

      case 'reply_moderation': {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== pendingAction.commentId) return c;
            // Only the targeted reply changes; parent comment & sibling replies stay independent
            return {
              ...c,
              replies: c.replies.map((r) => {
                if (r.id !== pendingAction.replyId) return r;
                return {
                  ...r,
                  moderationStatus: pendingAction.nextStatus,
                  publishStatus: derivePublishStatusAfterModeration(
                    pendingAction.nextStatus,
                    r.publishStatus,
                  ),
                  moderationNote:
                    note !== undefined && note !== '' ? note : r.moderationNote,
                };
              }),
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت بررسی پاسخ کاربر به‌طور مستقل به «${MODERATION_STATUS_MAP[pendingAction.nextStatus].label}» تغییر یافت.`,
        );
        break;
      }

      case 'reply_publish': {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== pendingAction.commentId) return c;
            return {
              ...c,
              replies: c.replies.map((r) => {
                if (r.id !== pendingAction.replyId) return r;
                if (
                  pendingAction.nextPublish === 'published' &&
                  r.moderationStatus !== 'approved'
                ) {
                  return r;
                }
                return {
                  ...r,
                  publishStatus: pendingAction.nextPublish,
                };
              }),
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت انتشار پاسخ کاربر به «${PUBLISH_STATUS_MAP[pendingAction.nextPublish].label}» به‌روزرسانی شد.`,
        );
        break;
      }

      case 'question_moderation': {
        setQuestions((prev) =>
          prev.map((q) => {
            if (q.id !== pendingAction.questionId) return q;
            const nextPublish = derivePublishStatusAfterModeration(
              pendingAction.nextStatus,
              q.publishStatus,
            );
            // If question is no longer approved, ensure official reply cannot remain published
            let nextReply = q.officialReply;
            if (
              pendingAction.nextStatus !== 'approved' &&
              nextReply &&
              nextReply.status === 'published'
            ) {
              nextReply = { ...nextReply, status: 'approved' };
            }
            return {
              ...q,
              moderationStatus: pendingAction.nextStatus,
              publishStatus: nextPublish,
              moderationNote:
                note !== undefined && note !== '' ? note : q.moderationNote,
              officialReply: nextReply,
              answerStatus: deriveQuestionAnswerStatus(nextReply),
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت بررسی پرسش به «${MODERATION_STATUS_MAP[pendingAction.nextStatus].label}» تغییر یافت.`,
        );
        break;
      }

      case 'question_publish': {
        setQuestions((prev) =>
          prev.map((q) => {
            if (q.id !== pendingAction.questionId) return q;
            if (
              pendingAction.nextPublish === 'published' &&
              q.moderationStatus !== 'approved'
            ) {
              return q;
            }
            return {
              ...q,
              publishStatus: pendingAction.nextPublish,
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت انتشار پرسش به «${PUBLISH_STATUS_MAP[pendingAction.nextPublish].label}» به‌روزرسانی شد.`,
        );
        break;
      }

      case 'official_reply_status': {
        setQuestions((prev) =>
          prev.map((q) => {
            if (q.id !== pendingAction.questionId || !q.officialReply) return q;
            if (
              pendingAction.nextStatus === 'published' &&
              (q.moderationStatus !== 'approved' ||
                q.officialReply.status !== 'approved')
            ) {
              return q;
            }
            const nextReply = {
              ...q.officialReply,
              status: pendingAction.nextStatus,
              updatedAt: nowIsoLocal(),
            };
            return {
              ...q,
              officialReply: nextReply,
              answerStatus: deriveQuestionAnswerStatus(nextReply),
            };
          }),
        );
        setFeedbackMessage(
          `وضعیت پاسخ رسمی ZOHOR به «${OFFICIAL_REPLY_STATUS_LABELS[pendingAction.nextStatus]}» تغییر یافت.`,
        );
        break;
      }
    }

    setPendingAction(null);
  };

  const handleToggleFeaturedQuestion = (question: QuestionItem) => {
    const nextFeatured = !question.isFeatured;
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === question.id ? { ...q, isFeatured: nextFeatured } : q,
      ),
    );
    setFeedbackMessage(
      nextFeatured
        ? `پرسش «${question.title}» به‌عنوان پرسش منتخب علامت‌گذاری شد.`
        : `علامت منتخب از پرسش «${question.title}» برداشته شد.`,
    );
  };

  const handleSaveQuestionMeta = (
    questionId: string,
    updates: {
      title: string;
      relatedTopic: string;
      isFeatured: boolean;
      moderationNote: string;
    },
  ) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              title: updates.title,
              relatedTopic: updates.relatedTopic,
              isFeatured: updates.isFeatured,
              moderationNote: updates.moderationNote || undefined,
            }
          : q,
      ),
    );
    setFeedbackMessage('مشخصات تحریریه پرسش با موفقیت در همان رکورد ذخیره شد.');
  };

  const handleSaveOfficialReplyDraft = (
    questionId: string,
    payload: {
      body: string;
      relatedTopic: string;
      internalNote: string;
      nextStatus: Extract<OfficialReplyStatus, 'draft' | 'ready_for_review'>;
    },
  ) => {
    const timestamp = nowIsoLocal();
    const roleLabel = ADMIN_ROLE_POLICIES[activeRole].label;

    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const nextReply = q.officialReply
          ? {
              ...q.officialReply,
              body: payload.body,
              relatedTopic: payload.relatedTopic,
              internalNote: payload.internalNote,
              status: payload.nextStatus,
              updatedAt: timestamp,
            }
          : {
              id: `orep-local-${Date.now()}`,
              body: payload.body,
              relatedTopic: payload.relatedTopic,
              internalNote: payload.internalNote,
              status: payload.nextStatus,
              createdAt: timestamp,
              updatedAt: timestamp,
              authorRoleLabel: `${roleLabel} (پاسخ آزمایشی)`,
              isSampleData: false,
            };

        return {
          ...q,
          officialReply: nextReply,
          answerStatus: deriveQuestionAnswerStatus(nextReply),
        };
      }),
    );

    setFeedbackMessage(
      payload.nextStatus === 'draft'
        ? 'پاسخ رسمی ZOHOR در وضعیت «پیش‌نویس» ذخیره شد (بدون انتشار یا ارسال خودکار).'
        : 'پاسخ رسمی ZOHOR برای بررسی و تأیید انسانی ثبت شد (بدون انتشار خودکار).',
    );
  };

  const dialogMeta = pendingAction ? buildDialogMeta(pendingAction) : null;

  return (
    <div className="space-y-5">
      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          data-testid="interactions-feedback-toast"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#CCE0D3] bg-[#EEF4F0] px-4 py-3 text-right text-[13px] text-[#2F5B42]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.85} />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="بستن اعلان"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#2F5B42]/80 transition-colors hover:bg-[#DCECE1] hover:text-[#2F5B42]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      )}

      {/* Detail View (Comment or Question) */}
      {selectedComment ? (
        <InteractionDetailView
          kind="comment"
          comment={selectedComment}
          onBack={() => setSelectedCommentId(null)}
          onRequestModerateComment={(nextStatus) =>
            setPendingAction({
              kind: 'comment_moderation',
              commentId: selectedComment.id,
              nextStatus,
              subjectTitle: selectedComment.authorDisplayName,
              initialNote: selectedComment.moderationNote,
            })
          }
          onRequestPublishComment={(nextPublish) =>
            setPendingAction({
              kind: 'comment_publish',
              commentId: selectedComment.id,
              nextPublish,
              subjectTitle: selectedComment.authorDisplayName,
            })
          }
          onRequestModerateReply={(reply: CommentReplyItem, nextStatus) =>
            setPendingAction({
              kind: 'reply_moderation',
              commentId: selectedComment.id,
              replyId: reply.id,
              nextStatus,
              subjectTitle: reply.authorDisplayName,
              initialNote: reply.moderationNote,
            })
          }
          onRequestPublishReply={(reply: CommentReplyItem, nextPublish) =>
            setPendingAction({
              kind: 'reply_publish',
              commentId: selectedComment.id,
              replyId: reply.id,
              nextPublish,
              subjectTitle: reply.authorDisplayName,
            })
          }
        />
      ) : selectedQuestion ? (
        <InteractionDetailView
          kind="question"
          question={selectedQuestion}
          onBack={() => setSelectedQuestionId(null)}
          onRequestModerateQuestion={(nextStatus) =>
            setPendingAction({
              kind: 'question_moderation',
              questionId: selectedQuestion.id,
              nextStatus,
              subjectTitle: selectedQuestion.title,
              initialNote: selectedQuestion.moderationNote,
            })
          }
          onRequestPublishQuestion={(nextPublish) =>
            setPendingAction({
              kind: 'question_publish',
              questionId: selectedQuestion.id,
              nextPublish,
              subjectTitle: selectedQuestion.title,
            })
          }
          onToggleFeaturedQuestion={() =>
            handleToggleFeaturedQuestion(selectedQuestion)
          }
          onSaveQuestionMeta={(updates) =>
            handleSaveQuestionMeta(selectedQuestion.id, updates)
          }
          onSaveOfficialReplyDraft={(payload) =>
            handleSaveOfficialReplyDraft(selectedQuestion.id, payload)
          }
          onRequestChangeOfficialReplyStatus={(nextStatus) =>
            setPendingAction({
              kind: 'official_reply_status',
              questionId: selectedQuestion.id,
              nextStatus,
              subjectTitle: selectedQuestion.title,
            })
          }
        />
      ) : (
        <>
          {/* Page Header */}
          <div className="text-right">
            <h2 className="text-[20px] font-bold text-zohor-text">
              مدیریت تعاملات کاربران
            </h2>
            <p className="mt-1 text-[13px] text-zohor-secondary">
              بررسی ساختاریافته نظرات، پاسخ‌های سلسله‌مراتبی کاربران و مدیریت پرسش‌ها همراه با پاسخ رسمی ZOHOR در حافظه موقت رابط کاربری.
            </p>
          </div>

          {/* Tabs & Role Preview Boundary */}
          <InteractionTabs
            activeTab={activeTab}
            commentsCount={comments.length}
            questionsCount={questions.length}
            activeRole={activeRole}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              setFeedbackMessage(null);
            }}
            onChangeRole={handleRoleChange}
          />

          {/* Active Tab Content */}
          {activeTab === 'comments' ? (
            <>
              <InteractionFilters
                mode="comments"
                filters={commentFilters}
                totalCount={comments.length}
                filteredCount={filteredComments.length}
                hasActiveFilters={hasActiveCommentFilters}
                availableTopics={commentTopics}
                onChange={(next) => {
                  setCommentFilters(next);
                  setCommentPage(1);
                }}
                onReset={() => {
                  setCommentFilters(DEFAULT_COMMENT_FILTERS);
                  setCommentPage(1);
                }}
              />

              <InteractionList
                mode="comments"
                items={paginatedComments}
                page={safeCommentPage}
                totalPages={commentTotalPages}
                totalFilteredCount={filteredComments.length}
                hasActiveFilters={hasActiveCommentFilters}
                onPageChange={setCommentPage}
                onSelectComment={(comment) => {
                  setFeedbackMessage(null);
                  setSelectedCommentId(comment.id);
                }}
                onRequestArchiveComment={(comment) =>
                  setPendingAction({
                    kind: 'comment_moderation',
                    commentId: comment.id,
                    nextStatus: 'archived',
                    subjectTitle: comment.authorDisplayName,
                    initialNote: comment.moderationNote,
                  })
                }
                onResetFilters={() => {
                  setCommentFilters(DEFAULT_COMMENT_FILTERS);
                  setCommentPage(1);
                }}
              />
            </>
          ) : (
            <>
              <InteractionFilters
                mode="questions"
                filters={questionFilters}
                totalCount={questions.length}
                filteredCount={filteredQuestions.length}
                hasActiveFilters={hasActiveQuestionFilters}
                availableTopics={questionTopics}
                onChange={(next) => {
                  setQuestionFilters(next);
                  setQuestionPage(1);
                }}
                onReset={() => {
                  setQuestionFilters(DEFAULT_QUESTION_FILTERS);
                  setQuestionPage(1);
                }}
              />

              <InteractionList
                mode="questions"
                items={paginatedQuestions}
                page={safeQuestionPage}
                totalPages={questionTotalPages}
                totalFilteredCount={filteredQuestions.length}
                hasActiveFilters={hasActiveQuestionFilters}
                onPageChange={setQuestionPage}
                onSelectQuestion={(question) => {
                  setFeedbackMessage(null);
                  setSelectedQuestionId(question.id);
                }}
                onToggleFeaturedQuestion={handleToggleFeaturedQuestion}
                onRequestArchiveQuestion={(question) =>
                  setPendingAction({
                    kind: 'question_moderation',
                    questionId: question.id,
                    nextStatus: 'archived',
                    subjectTitle: question.title,
                    initialNote: question.moderationNote,
                  })
                }
                onResetFilters={() => {
                  setQuestionFilters(DEFAULT_QUESTION_FILTERS);
                  setQuestionPage(1);
                }}
              />
            </>
          )}
        </>
      )}

      {/* Confirmation Dialog for All Sensitive Operations */}
      {dialogMeta && (
        <ModerationDialog
          open={Boolean(pendingAction)}
          title={dialogMeta.title}
          description={dialogMeta.description}
          confirmLabel={dialogMeta.confirmLabel}
          tone={dialogMeta.tone}
          showNoteField={dialogMeta.showNoteField}
          initialNote={dialogMeta.initialNote}
          onConfirm={executePendingAction}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}
