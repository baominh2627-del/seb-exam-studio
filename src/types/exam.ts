export type QuestionType = 'single' | 'multiple' | 'true_false' | 'short_answer';
export type SebMode = 'windowed' | 'kiosk';
export type ExamUiLanguage = 'moodle_bilingual' | 'vietnamese';

export interface Choice {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  imageAsset?: string;
  points: number;
  choices: Choice[];
  acceptedAnswers?: string[];
  explanation?: string;
}

export interface SebSecurityConfig {
  mode: SebMode;
  blockCopyPaste: boolean;
  blockContextMenu: boolean;
  detectWindowBlur: boolean;
  requireQuitPassword: boolean;
  quitPassword: string;
}

export interface ExamSettings {
  durationMinutes: number;
  questionsPerPage: number;
  gradeScale: number;
  passScore: number;
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
  showResultImmediately: boolean;
  allowReviewAfterSubmit: boolean;
  uiLanguage: ExamUiLanguage;
  seb: SebSecurityConfig;
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  settings: ExamSettings;
  questions: Question[];
}

export interface AppSettings {
  defaultStudentName: string;
  defaultQuitPassword: string;
  systemTitle: string;
}

export const DEFAULT_EXAM_SETTINGS: ExamSettings = {
  durationMinutes: 45,
  questionsPerPage: 1,
  gradeScale: 10,
  passScore: 5,
  shuffleQuestions: false,
  shuffleChoices: false,
  showResultImmediately: true,
  allowReviewAfterSubmit: true,
  uiLanguage: 'moodle_bilingual',
  seb: {
    mode: 'kiosk',
    blockCopyPaste: true,
    blockContextMenu: true,
    detectWindowBlur: true,
    requireQuitPassword: false,
    quitPassword: '1234',
  },
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  defaultStudentName: 'Học sinh',
  defaultQuitPassword: '1234',
  systemTitle: 'Hệ thống thi trực tuyến',
};
