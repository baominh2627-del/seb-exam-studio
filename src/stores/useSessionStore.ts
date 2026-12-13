import { create } from 'zustand';
import type { Exam, SebMode } from '../types/exam';
import type { Attempt, AttemptAnswer, ViolationEvent } from '../types/attempt';
import { getSebClient } from '../utils/sebClient';
import { generateId } from '../utils/format';
import { shuffleArray } from '../utils/shuffle';
import { gradeAttempt } from '../utils/grading';
import { useAppStore } from './useAppStore';
import { TEMPORARY_RELAXED_SEB_MODE } from '../config/sebLockProfile';

interface SessionState {
  activeExam: Exam | null;
  activeAttempt: Attempt | null;
  timerHidden: boolean;
  showExitPrompt: boolean;
  isSubmitting: boolean;
  ticksSinceSave: number;

  startNewAttempt: (exam: Exam, studentName: string, modeOverride?: SebMode) => Promise<void>;
  resumeAttempt: (exam: Exam, attempt: Attempt, modeOverride?: SebMode) => Promise<void>;

  selectChoice: (questionId: string, choiceId: string, mode: 'single' | 'multiple') => void;
  setTextAnswer: (questionId: string, text: string) => void;
  clearAnswer: (questionId: string) => void;
  toggleFlag: (questionId: string) => void;
  setPage: (page: number) => void;
  toggleTimerHidden: () => void;

  tickSecond: () => Promise<void>;
  recordViolation: (event: ViolationEvent) => void;

  openExitPrompt: () => void;
  closeExitPrompt: () => void;
  verifyQuitPassword: (input: string) => boolean;
  requiresQuitPassword: () => boolean;

  exitSessionWithoutSubmitting: () => Promise<void>;
  submitAndFinish: () => Promise<void>;
}

function persistAttemptAsync(attempt: Attempt): void {
  void getSebClient().saveAttempt(attempt);
}

export const useSessionStore = create<SessionState>((set, get) => ({
  activeExam: null,
  activeAttempt: null,
  timerHidden: false,
  showExitPrompt: false,
  isSubmitting: false,
  ticksSinceSave: 0,

  startNewAttempt: async (exam, studentName, modeOverride) => {
    const client = getSebClient();
    const sebMode = modeOverride ?? exam.settings.seb.mode;

    const rawQIds = exam.questions.map((q) => q.id);
    const questionOrder = exam.settings.shuffleQuestions ? shuffleArray(rawQIds) : rawQIds;

    const choiceOrders: Record<string, string[]> = {};
    for (const q of exam.questions) {
      const cIds = q.choices.map((c) => c.id);
      choiceOrders[q.id] =
        exam.settings.shuffleChoices && q.type !== 'true_false'
          ? shuffleArray(cIds)
          : cIds;
    }

    const durationSeconds = Math.max(60, Math.round(exam.settings.durationMinutes * 60));
    const attempt: Attempt = {
      id: generateId('att'),
      examId: exam.id,
      examTitleSnapshot: exam.title,
      studentName: studentName.trim() || 'Học sinh',
      sebModeUsed: sebMode,
      status: 'in_progress',
      startedAt: new Date().toISOString(),
      durationSeconds,
      remainingSeconds: durationSeconds,
      questionOrder,
      choiceOrders,
      answers: {},
      visitedQuestionIds: [],
      currentPage: 1,
      violations: [],
    };

    await client.saveAttempt(attempt);
    await client.enterSebSession({
      ...exam.settings.seb,
      mode: sebMode,
    });

    set({
      activeExam: exam,
      activeAttempt: attempt,
      timerHidden: false,
      showExitPrompt: false,
      isSubmitting: false,
      ticksSinceSave: 0,
    });

    await useAppStore.getState().refreshAttempts();
    useAppStore.getState().setView('exam');
  },

  resumeAttempt: async (exam, attempt, modeOverride) => {
    const client = getSebClient();
    const sebMode = modeOverride ?? attempt.sebModeUsed ?? exam.settings.seb.mode;

    await client.enterSebSession({
      ...exam.settings.seb,
      mode: sebMode,
    });

    const resumed: Attempt = {
      ...attempt,
      sebModeUsed: sebMode,
    };

    set({
      activeExam: exam,
      activeAttempt: resumed,
      timerHidden: false,
      showExitPrompt: false,
      isSubmitting: false,
      ticksSinceSave: 0,
    });

    useAppStore.getState().setView('exam');
  },

  selectChoice: (questionId, choiceId, mode) => {
    const { activeAttempt } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;

    const prev: AttemptAnswer = activeAttempt.answers[questionId] ?? {
      questionId,
      selectedChoiceIds: [],
      flagged: false,
      updatedAt: new Date().toISOString(),
    };

    let nextSelected: string[];
    if (mode === 'single') {
      nextSelected = [choiceId];
    } else {
      const exists = prev.selectedChoiceIds.includes(choiceId);
      nextSelected = exists
        ? prev.selectedChoiceIds.filter((id) => id !== choiceId)
        : [...prev.selectedChoiceIds, choiceId];
    }

    const updated: Attempt = {
      ...activeAttempt,
      answers: {
        ...activeAttempt.answers,
        [questionId]: {
          ...prev,
          selectedChoiceIds: nextSelected,
          updatedAt: new Date().toISOString(),
        },
      },
    };

    set({ activeAttempt: updated });
    persistAttemptAsync(updated);
  },

  setTextAnswer: (questionId, text) => {
    const { activeAttempt } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;

    const prev: AttemptAnswer = activeAttempt.answers[questionId] ?? {
      questionId,
      selectedChoiceIds: [],
      flagged: false,
      updatedAt: new Date().toISOString(),
    };

    const updated: Attempt = {
      ...activeAttempt,
      answers: {
        ...activeAttempt.answers,
        [questionId]: {
          ...prev,
          textAnswer: text,
          updatedAt: new Date().toISOString(),
        },
      },
    };

    set({ activeAttempt: updated });
    persistAttemptAsync(updated);
  },

  clearAnswer: (questionId) => {
    const { activeAttempt } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;

    const prev = activeAttempt.answers[questionId];
    if (!prev) return;

    const updated: Attempt = {
      ...activeAttempt,
      answers: {
        ...activeAttempt.answers,
        [questionId]: {
          ...prev,
          selectedChoiceIds: [],
          textAnswer: '',
          updatedAt: new Date().toISOString(),
        },
      },
    };

    set({ activeAttempt: updated });
    persistAttemptAsync(updated);
  },

  toggleFlag: (questionId) => {
    const { activeAttempt } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;

    const prev: AttemptAnswer = activeAttempt.answers[questionId] ?? {
      questionId,
      selectedChoiceIds: [],
      flagged: false,
      updatedAt: new Date().toISOString(),
    };

    const updated: Attempt = {
      ...activeAttempt,
      answers: {
        ...activeAttempt.answers,
        [questionId]: {
          ...prev,
          flagged: !prev.flagged,
          updatedAt: new Date().toISOString(),
        },
      },
    };

    set({ activeAttempt: updated });
    persistAttemptAsync(updated);
  },

  setPage: (page) => {
    const { activeExam, activeAttempt } = get();
    if (!activeAttempt) return;
    const nextPage = Math.max(1, page);
    const visited = new Set<string>(activeAttempt.visitedQuestionIds ?? []);

    if (activeExam && nextPage !== activeAttempt.currentPage) {
      const perPage = Math.max(1, activeExam.settings.questionsPerPage || 1);
      const prevStart = (Math.max(1, activeAttempt.currentPage) - 1) * perPage;
      const ordered =
        activeAttempt.questionOrder.length > 0
          ? activeAttempt.questionOrder
          : activeExam.questions.map((q) => q.id);

      // Mark questions on the page we are leaving as visited
      for (const qId of ordered.slice(prevStart, prevStart + perPage)) {
        visited.add(qId);
      }

      // If advancing forward, also mark any questions before the target page as visited
      if (nextPage > activeAttempt.currentPage) {
        const nextStart = (nextPage - 1) * perPage;
        for (const qId of ordered.slice(0, nextStart)) {
          visited.add(qId);
        }
      }
    }

    const updated: Attempt = {
      ...activeAttempt,
      currentPage: nextPage,
      visitedQuestionIds: Array.from(visited),
    };
    set({ activeAttempt: updated });
    persistAttemptAsync(updated);
  },

  toggleTimerHidden: () => set((s) => ({ timerHidden: !s.timerHidden })),

  tickSecond: async () => {
    const { activeAttempt, isSubmitting, ticksSinceSave } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress' || isSubmitting) return;

    const nextRemaining = Math.max(0, activeAttempt.remainingSeconds - 1);
    const updated: Attempt = {
      ...activeAttempt,
      remainingSeconds: nextRemaining,
    };

    if (nextRemaining === 0) {
      set({ activeAttempt: updated });
      useAppStore.getState().showToast('Đã hết thời gian làm bài — Hệ thống tự động nộp bài!', 'warning');
      await get().submitAndFinish();
      return;
    }

    const nextTicks = ticksSinceSave + 1;
    if (nextTicks >= 3) {
      set({ activeAttempt: updated, ticksSinceSave: 0 });
      persistAttemptAsync(updated);
    } else {
      set({ activeAttempt: updated, ticksSinceSave: nextTicks });
    }
  },

  recordViolation: (event) => {
    const { activeAttempt } = get();
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;

    const updated: Attempt = {
      ...activeAttempt,
      violations: [...activeAttempt.violations, event],
    };
    set({ activeAttempt: updated });
    persistAttemptAsync(updated);

    if (event.type === 'window_blur') {
      useAppStore
        .getState()
        .showToast(
          `Cảnh báo SEB: Ghi nhận rời cửa sổ bài thi (Lần ${updated.violations.filter((v) => v.type === 'window_blur').length})`,
          'warning'
        );
    } else if (event.type === 'shortcut_blocked') {
      useAppStore.getState().showToast(`SEB: ${event.detail ?? 'Phím tắt bị chặn trong giờ thi'}`, 'warning');
    }
  },

  openExitPrompt: () => set({ showExitPrompt: true }),
  closeExitPrompt: () => set({ showExitPrompt: false }),

  requiresQuitPassword: () => {
    if (TEMPORARY_RELAXED_SEB_MODE) return false;
    const { activeExam, activeAttempt } = get();
    if (!activeExam || !activeAttempt) return false;
    return activeAttempt.sebModeUsed === 'kiosk' || activeExam.settings.seb.requireQuitPassword;
  },

  verifyQuitPassword: (input: string) => {
    const { activeExam } = get();
    const expected =
      activeExam?.settings.seb.quitPassword ||
      useAppStore.getState().appSettings.defaultQuitPassword ||
      '1234';
    return input.trim() === expected.trim();
  },

  exitSessionWithoutSubmitting: async () => {
    const { activeAttempt } = get();
    const client = getSebClient();
    if (activeAttempt) {
      await client.saveAttempt(activeAttempt);
    }
    await client.exitSebSession();
    set({
      activeExam: null,
      activeAttempt: null,
      showExitPrompt: false,
      timerHidden: false,
      isSubmitting: false,
    });
    await useAppStore.getState().refreshAttempts();
    useAppStore.getState().goDashboard();
    useAppStore.getState().showToast('Đã thoát phiên thi SEB. Bài làm dở đã được lưu tạm.', 'info');
  },

  submitAndFinish: async () => {
    const { activeExam, activeAttempt, isSubmitting } = get();
    if (!activeExam || !activeAttempt || isSubmitting) return;

    set({ isSubmitting: true, showExitPrompt: false });
    const client = getSebClient();

    const graded = gradeAttempt(activeExam, activeAttempt);
    await client.saveAttempt(graded);
    await client.exitSebSession();

    set({
      activeExam: null,
      activeAttempt: null,
      isSubmitting: false,
      timerHidden: false,
    });

    await useAppStore.getState().refreshAttempts();
    useAppStore.getState().openReview(graded.id);
  },
}));
