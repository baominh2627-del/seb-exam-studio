import { create } from 'zustand';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_EXAM_SETTINGS,
  type AppSettings,
  type Exam,
} from '../types/exam';
import type { Attempt } from '../types/attempt';
import { getSebClient } from '../utils/sebClient';
import { generateId } from '../utils/format';

export type AppView =
  | 'dashboard'
  | 'builder'
  | 'lobby'
  | 'exam'
  | 'summary'
  | 'review'
  | 'history';

export interface ToastMessage {
  id: number;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

interface AppState {
  view: AppView;
  exams: Exam[];
  attempts: Attempt[];
  appSettings: AppSettings;
  loading: boolean;
  selectedExamId: string | null;
  reviewAttemptId: string | null;
  historyFilterExamId: string | null;
  toast: ToastMessage | null;
  showSettingsModal: boolean;

  bootstrap: () => Promise<void>;
  refreshExams: () => Promise<void>;
  refreshAttempts: () => Promise<void>;
  saveExam: (exam: Exam) => Promise<Exam>;
  deleteExam: (examId: string) => Promise<void>;
  duplicateExam: (examId: string) => Promise<Exam>;
  createBlankExamAndEdit: () => Promise<void>;
  deleteAttempt: (attemptId: string) => Promise<void>;
  saveAppSettings: (settings: AppSettings) => Promise<void>;

  setView: (view: AppView) => void;
  openBuilder: (examId: string) => void;
  openLobby: (examId: string) => void;
  openHistory: (examId?: string | null) => void;
  openReview: (attemptId: string) => void;
  goDashboard: () => void;
  setShowSettingsModal: (open: boolean) => void;

  showToast: (message: string, type?: ToastMessage['type']) => void;
  clearToast: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  view: 'dashboard',
  exams: [],
  attempts: [],
  appSettings: DEFAULT_APP_SETTINGS,
  loading: true,
  selectedExamId: null,
  reviewAttemptId: null,
  historyFilterExamId: null,
  toast: null,
  showSettingsModal: false,

  bootstrap: async () => {
    set({ loading: true });
    const client = getSebClient();
    const [exams, attempts, appSettings] = await Promise.all([
      client.listExams(),
      client.listAttempts(),
      client.getAppSettings(),
    ]);
    set({ exams, attempts, appSettings, loading: false });
  },

  refreshExams: async () => {
    const exams = await getSebClient().listExams();
    set({ exams });
  },

  refreshAttempts: async () => {
    const attempts = await getSebClient().listAttempts();
    set({ attempts });
  },

  saveExam: async (exam: Exam) => {
    const saved = await getSebClient().saveExam(exam);
    await get().refreshExams();
    return saved;
  },

  deleteExam: async (examId: string) => {
    await getSebClient().deleteExam(examId);
    await get().refreshExams();
    get().showToast('Đã xóa bài kiểm tra.', 'info');
  },

  duplicateExam: async (examId: string) => {
    const copy = await getSebClient().duplicateExam(examId);
    await get().refreshExams();
    get().showToast(`Đã nhân bản đề "${copy.title}".`, 'success');
    return copy;
  },

  createBlankExamAndEdit: async () => {
    const { appSettings } = get();
    const now = new Date().toISOString();
    const firstQId = generateId('q');
    const blank: Exam = {
      id: generateId('exam'),
      title: 'Bài kiểm tra mới',
      subject: 'Chưa phân loại',
      description: '',
      createdAt: now,
      updatedAt: now,
      settings: {
        ...DEFAULT_EXAM_SETTINGS,
        seb: {
          ...DEFAULT_EXAM_SETTINGS.seb,
          quitPassword: appSettings.defaultQuitPassword || '1234',
        },
      },
      questions: [
        {
          id: firstQId,
          type: 'single',
          prompt: 'Nhập nội dung câu hỏi 1 tại đây...',
          points: 1,
          choices: [
            { id: `${firstQId}_a`, text: 'Phương án A', isCorrect: true },
            { id: `${firstQId}_b`, text: 'Phương án B', isCorrect: false },
            { id: `${firstQId}_c`, text: 'Phương án C', isCorrect: false },
            { id: `${firstQId}_d`, text: 'Phương án D', isCorrect: false },
          ],
          explanation: '',
        },
      ],
    };
    const saved = await get().saveExam(blank);
    set({ selectedExamId: saved.id, view: 'builder' });
  },

  deleteAttempt: async (attemptId: string) => {
    await getSebClient().deleteAttempt(attemptId);
    await get().refreshAttempts();
    get().showToast('Đã xóa lượt làm bài.', 'info');
  },

  saveAppSettings: async (settings: AppSettings) => {
    await getSebClient().saveAppSettings(settings);
    set({ appSettings: settings, showSettingsModal: false });
    get().showToast('Đã lưu cài đặt chung.', 'success');
  },

  setView: (view) => set({ view }),

  openBuilder: (examId) => set({ selectedExamId: examId, view: 'builder' }),

  openLobby: (examId) => set({ selectedExamId: examId, view: 'lobby' }),

  openHistory: (examId = null) =>
    set({ historyFilterExamId: examId, view: 'history' }),

  openReview: (attemptId) => set({ reviewAttemptId: attemptId, view: 'review' }),

  goDashboard: () => set({ view: 'dashboard' }),

  setShowSettingsModal: (open) => set({ showSettingsModal: open }),

  showToast: (message, type = 'info') => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), type, message } });
    toastTimer = setTimeout(() => {
      set({ toast: null });
    }, 3500);
  },

  clearToast: () => set({ toast: null }),
}));
