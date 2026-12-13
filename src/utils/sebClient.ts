import { DEFAULT_APP_SETTINGS, type AppSettings, type Exam, type SebSecurityConfig } from '../types/exam';
import type { Attempt, ViolationEvent } from '../types/attempt';
import type { SebApi } from '../types/electron';
import { createDefaultSeedExams } from './seedExamData';

const LS_EXAMS = 'seb_studio_exams_v1';
const LS_SEED_VER = 'seb_studio_seed_ver';
const LS_ATTEMPTS = 'seb_studio_attempts_v1';
const LS_SETTINGS = 'seb_studio_settings_v1';
const LS_ASSETS = 'seb_studio_assets_v1';
const CURRENT_SEED_VER = 2;

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota error in preview fallback
  }
}

function ensureBrowserSeeds(): Exam[] {
  const existing = readLS<Exam[] | null>(LS_EXAMS, null);
  const seedVer = readLS<number>(LS_SEED_VER, 1);
  if (existing && Array.isArray(existing) && seedVer >= CURRENT_SEED_VER) {
    return existing;
  }
  const seeds = createDefaultSeedExams();
  if (!existing || !Array.isArray(existing)) {
    writeLS(LS_EXAMS, seeds);
    writeLS(LS_SEED_VER, CURRENT_SEED_VER);
    return seeds;
  }
  const byId = new Map(existing.map((e) => [e.id, e]));
  for (const s of seeds) {
    if (!byId.has(s.id)) byId.set(s.id, s);
  }
  const merged = Array.from(byId.values());
  writeLS(LS_EXAMS, merged);
  writeLS(LS_SEED_VER, CURRENT_SEED_VER);
  return merged;
}

const browserFallbackApi: SebApi = {
  async listExams() {
    return ensureBrowserSeeds().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async getExam(examId) {
    return ensureBrowserSeeds().find((e) => e.id === examId) ?? null;
  },
  async saveExam(exam) {
    const list = ensureBrowserSeeds();
    const now = new Date().toISOString();
    const normalized: Exam = {
      ...exam,
      id: exam.id || `exam_${Date.now()}`,
      createdAt: exam.createdAt || now,
      updatedAt: now,
    };
    const idx = list.findIndex((e) => e.id === normalized.id);
    if (idx >= 0) list[idx] = normalized;
    else list.unshift(normalized);
    writeLS(LS_EXAMS, list);
    return normalized;
  },
  async deleteExam(examId) {
    const list = ensureBrowserSeeds().filter((e) => e.id !== examId);
    writeLS(LS_EXAMS, list);
  },
  async duplicateExam(examId) {
    const src = await this.getExam(examId);
    if (!src) throw new Error('Không tìm thấy đề thi.');
    const copy: Exam = {
      ...structuredClone(src),
      id: `exam_${Date.now()}_copy`,
      title: `${src.title} (Bản sao)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return this.saveExam(copy);
  },
  async exportExamToFile(examId) {
    const exam = await this.getExam(examId);
    if (!exam) return { canceled: true };
    const blob = new Blob(
      [JSON.stringify({ format: 'seb-exam-studio-v1', exportedAt: new Date().toISOString(), exam, embeddedAssets: {} }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exam.title}.sebexam.json`;
    a.click();
    URL.revokeObjectURL(url);
    return { canceled: false, filePath: `${exam.title}.sebexam.json` };
  },
  async importExamFromFile() {
    return { canceled: true, error: 'Chức năng mở hộp thoại hệ thống khả dụng trong ứng dụng Desktop Electron.' };
  },
  async saveImageAsset(base64Data) {
    const assets = readLS<Record<string, string>>(LS_ASSETS, {});
    const key = `img_${Date.now()}.png`;
    assets[key] = base64Data;
    writeLS(LS_ASSETS, assets);
    return key;
  },
  async getImageAssetDataUrl(assetName) {
    if (!assetName) return null;
    if (assetName.startsWith('data:image/')) return assetName;
    const assets = readLS<Record<string, string>>(LS_ASSETS, {});
    return assets[assetName] ?? null;
  },
  async listAttempts(examId) {
    const list = readLS<Attempt[]>(LS_ATTEMPTS, []);
    const filtered = examId ? list.filter((a) => a.examId === examId) : list;
    return filtered.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  },
  async getAttempt(attemptId) {
    return readLS<Attempt[]>(LS_ATTEMPTS, []).find((a) => a.id === attemptId) ?? null;
  },
  async saveAttempt(attempt) {
    const list = readLS<Attempt[]>(LS_ATTEMPTS, []);
    const idx = list.findIndex((a) => a.id === attempt.id);
    if (idx >= 0) list[idx] = attempt;
    else list.unshift(attempt);
    writeLS(LS_ATTEMPTS, list);
  },
  async deleteAttempt(attemptId) {
    const list = readLS<Attempt[]>(LS_ATTEMPTS, []).filter((a) => a.id !== attemptId);
    writeLS(LS_ATTEMPTS, list);
  },
  async getAppSettings() {
    return { ...DEFAULT_APP_SETTINGS, ...readLS<Partial<AppSettings>>(LS_SETTINGS, {}) };
  },
  async saveAppSettings(settings) {
    writeLS(LS_SETTINGS, settings);
  },
  async windowMinimize() {},
  async windowToggleMaximize() {},
  async windowToggleFullscreen() {
    if (typeof document !== 'undefined') {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => undefined);
      } else {
        await document.documentElement.requestFullscreen().catch(() => undefined);
      }
    }
  },
  async windowClose() {},
  async isWindowMaximized() {
    return false;
  },
  async isWindowFullscreen() {
    return typeof document !== 'undefined' && Boolean(document.fullscreenElement);
  },
  async enterSebSession(_config: SebSecurityConfig) {},
  async exitSebSession() {},
  onSebViolation(_cb: (event: ViolationEvent) => void) {
    return () => {};
  },
  onSebExitRequested(_cb: () => void) {
    return () => {};
  },
};

export function getSebClient(): SebApi {
  if (typeof window !== 'undefined' && window.sebApi) {
    return window.sebApi;
  }
  return browserFallbackApi;
}

export function isElectronRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.sebApi);
}
