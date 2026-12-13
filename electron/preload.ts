import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, Exam, SebSecurityConfig } from '../src/types/exam';
import type { Attempt, ViolationEvent } from '../src/types/attempt';
import type { SebApi } from '../src/types/electron';

const api: SebApi = {
  listExams: () => ipcRenderer.invoke('exams:list'),
  getExam: (examId: string) => ipcRenderer.invoke('exams:get', examId),
  saveExam: (exam: Exam) => ipcRenderer.invoke('exams:save', exam),
  deleteExam: (examId: string) => ipcRenderer.invoke('exams:delete', examId),
  duplicateExam: (examId: string) => ipcRenderer.invoke('exams:duplicate', examId),
  exportExamToFile: (examId: string) => ipcRenderer.invoke('exams:export', examId),
  importExamFromFile: () => ipcRenderer.invoke('exams:import'),

  saveImageAsset: (base64Data: string, ext: string) =>
    ipcRenderer.invoke('assets:save-image', base64Data, ext),
  getImageAssetDataUrl: (assetName: string) =>
    ipcRenderer.invoke('assets:get-image', assetName),

  listAttempts: (examId?: string) => ipcRenderer.invoke('attempts:list', examId),
  getAttempt: (attemptId: string) => ipcRenderer.invoke('attempts:get', attemptId),
  saveAttempt: (attempt: Attempt) => ipcRenderer.invoke('attempts:save', attempt),
  deleteAttempt: (attemptId: string) => ipcRenderer.invoke('attempts:delete', attemptId),

  getAppSettings: () => ipcRenderer.invoke('settings:get'),
  saveAppSettings: (settings: AppSettings) => ipcRenderer.invoke('settings:save', settings),

  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowToggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  windowToggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
  windowClose: () => ipcRenderer.invoke('window:close'),
  isWindowMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  isWindowFullscreen: () => ipcRenderer.invoke('window:is-fullscreen'),

  enterSebSession: (config: SebSecurityConfig) => ipcRenderer.invoke('seb:enter', config),
  exitSebSession: () => ipcRenderer.invoke('seb:exit'),
  onSebViolation: (cb: (event: ViolationEvent) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, payload: ViolationEvent) => cb(payload);
    ipcRenderer.on('seb:violation', handler);
    return () => {
      ipcRenderer.removeListener('seb:violation', handler);
    };
  },
  onSebExitRequested: (cb: () => void) => {
    const handler = () => cb();
    ipcRenderer.on('seb:exit-requested', handler);
    return () => {
      ipcRenderer.removeListener('seb:exit-requested', handler);
    };
  },
};

contextBridge.exposeInMainWorld('sebApi', api);
