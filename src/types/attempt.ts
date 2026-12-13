import type { SebMode } from './exam';

export type AttemptStatus = 'in_progress' | 'submitted';

export interface AttemptAnswer {
  questionId: string;
  selectedChoiceIds: string[];
  textAnswer?: string;
  flagged: boolean;
  updatedAt: string;
}

export interface ViolationEvent {
  type: 'window_blur' | 'shortcut_blocked' | 'exit_attempt';
  timestamp: string;
  detail?: string;
}

export interface QuestionGrade {
  questionId: string;
  earnedPoints: number;
  maxPoints: number;
  status: 'correct' | 'partial' | 'incorrect' | 'unanswered';
}

export interface Attempt {
  id: string;
  examId: string;
  examTitleSnapshot: string;
  studentName: string;
  sebModeUsed: SebMode;
  status: AttemptStatus;
  startedAt: string;
  submittedAt?: string;
  durationSeconds: number;
  remainingSeconds: number;
  questionOrder: string[];
  choiceOrders: Record<string, string[]>;
  answers: Record<string, AttemptAnswer>;
  visitedQuestionIds?: string[];
  currentPage: number;
  violations: ViolationEvent[];
  totalEarnedPoints?: number;
  totalMaxPoints?: number;
  gradeScaled?: number;
  questionGrades?: Record<string, QuestionGrade>;
}
