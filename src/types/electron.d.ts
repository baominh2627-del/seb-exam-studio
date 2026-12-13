import type { AppSettings, Exam, SebSecurityConfig } from './exam';
import type { Attempt, ViolationEvent } from './attempt';

export interface SebApi {
  listExams(): Promise<Exam[]>;
  getExam(examId: string): Promise<Exam | null>;
  saveExam(exam: Exam): Promise<Exam>;
  deleteExam(examId: string): Promise<void>;
  duplicateExam(examId: string): Promise<Exam>;
  exportExamToFile(examId: string): Promise<{ canceled: boolean; filePath?: string }>;
  importExamFromFile(): Promise<{ canceled: boolean; exam?: Exam; error?: string }>;

  saveImageAsset(base64Data: string, ext: string): Promise<string>;
  getImageAssetDataUrl(assetName: string): Promise<string | null>;

  listAttempts(examId?: string): Promise<Attempt[]>;
  getAttempt(attemptId: string): Promise<Attempt | null>;
  saveAttempt(attempt: Attempt): Promise<void>;
  deleteAttempt(attemptId: string): Promise<void>;

  getAppSettings(): Promise<AppSettings>;
  saveAppSettings(settings: AppSettings): Promise<void>;

  windowMinimize(): Promise<void>;
  windowToggleMaximize(): Promise<void>;
  windowToggleFullscreen(): Promise<void>;
  windowClose(): Promise<void>;
  isWindowMaximized(): Promise<boolean>;
  isWindowFullscreen(): Promise<boolean>;

  enterSebSession(config: SebSecurityConfig): Promise<void>;
  exitSebSession(): Promise<void>;
  onSebViolation(cb: (event: ViolationEvent) => void): () => void;
  onSebExitRequested(cb: () => void): () => void;
}

declare global {
  interface Window {
    sebApi?: SebApi;
  }
}
