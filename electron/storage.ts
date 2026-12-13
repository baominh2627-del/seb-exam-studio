import { app, BrowserWindow, dialog } from 'electron';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_EXAM_SETTINGS,
  type AppSettings,
  type Exam,
} from '../src/types/exam';
import type { Attempt } from '../src/types/attempt';
import { createDefaultSeedExams } from './seedData';

interface PersistedMeta {
  seeded: boolean;
  seedVersion?: number;
  settings: AppSettings;
}

const CURRENT_SEED_VERSION = 2;

interface ExportEnvelope {
  format: 'seb-exam-studio-v1';
  exportedAt: string;
  exam: Exam;
  embeddedAssets: Record<string, string>;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getBaseDir(): string {
  return path.join(app.getPath('userData'), 'seb-exam-studio-data');
}

function getExamsDir(): string {
  return path.join(getBaseDir(), 'exams');
}

function getAttemptsDir(): string {
  return path.join(getBaseDir(), 'attempts');
}

function getAssetsDir(): string {
  return path.join(getBaseDir(), 'assets');
}

function getMetaFile(): string {
  return path.join(getBaseDir(), 'app-meta.json');
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  await fs.writeFile(tmpPath, payload, 'utf-8');
  try {
    await fs.rename(tmpPath, filePath);
  } catch {
    await fs.copyFile(tmpPath, filePath);
    await fs.unlink(tmpPath).catch(() => undefined);
  }
}

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function initializeStorage(): Promise<void> {
  await fs.mkdir(getExamsDir(), { recursive: true });
  await fs.mkdir(getAttemptsDir(), { recursive: true });
  await fs.mkdir(getAssetsDir(), { recursive: true });

  const meta = await readJsonSafe<PersistedMeta>(getMetaFile());
  if (!meta || (meta.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
    const seeds = createDefaultSeedExams();
    for (const exam of seeds) {
      const target = path.join(getExamsDir(), `${sanitizeId(exam.id)}.json`);
      if (!fsSync.existsSync(target)) {
        await writeJsonAtomic(target, exam);
      } else if (exam.id === 'seed-exam-csdl-26' || exam.id.startsWith('csdl-uet-de-')) {
        // Ensure built-in CSDL exams default to fullscreen kiosk mode on v2 upgrade
        const existing = await readJsonSafe<Exam>(target);
        if (existing && existing.settings?.seb?.mode === 'windowed') {
          existing.settings.seb.mode = 'kiosk';
          await writeJsonAtomic(target, existing);
        }
      }
    }
    await writeJsonAtomic(getMetaFile(), {
      seeded: true,
      seedVersion: CURRENT_SEED_VERSION,
      settings: {
        ...DEFAULT_APP_SETTINGS,
        ...(meta?.settings ?? {}),
      },
    } satisfies PersistedMeta);
  }
}

export async function listExams(): Promise<Exam[]> {
  await initializeStorage();
  const files = await fs.readdir(getExamsDir());
  const exams: Exam[] = [];
  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    const item = await readJsonSafe<Exam>(path.join(getExamsDir(), file));
    if (item && item.id && Array.isArray(item.questions)) {
      exams.push(item);
    }
  }
  exams.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return exams;
}

export async function getExam(examId: string): Promise<Exam | null> {
  const filePath = path.join(getExamsDir(), `${sanitizeId(examId)}.json`);
  return readJsonSafe<Exam>(filePath);
}

export async function saveExam(exam: Exam): Promise<Exam> {
  const now = new Date().toISOString();
  const normalized: Exam = {
    ...exam,
    id: exam.id ? sanitizeId(exam.id) : `exam_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: exam.createdAt || now,
    updatedAt: now,
    settings: {
      ...DEFAULT_EXAM_SETTINGS,
      ...exam.settings,
      seb: {
        ...DEFAULT_EXAM_SETTINGS.seb,
        ...(exam.settings?.seb ?? {}),
      },
    },
  };
  const filePath = path.join(getExamsDir(), `${sanitizeId(normalized.id)}.json`);
  await writeJsonAtomic(filePath, normalized);
  return normalized;
}

export async function deleteExam(examId: string): Promise<void> {
  const filePath = path.join(getExamsDir(), `${sanitizeId(examId)}.json`);
  await fs.unlink(filePath).catch(() => undefined);
}

export async function duplicateExam(examId: string): Promise<Exam> {
  const source = await getExam(examId);
  if (!source) {
    throw new Error('Không tìm thấy đề thi để nhân bản.');
  }
  const now = new Date().toISOString();
  const copy: Exam = {
    ...structuredClone(source),
    id: `exam_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    title: `${source.title} (Bản sao)`,
    createdAt: now,
    updatedAt: now,
  };
  return saveExam(copy);
}

export async function saveImageAsset(base64Data: string, ext: string): Promise<string> {
  await fs.mkdir(getAssetsDir(), { recursive: true });
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'png';
  const assetName = `img_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${cleanExt}`;
  const cleanBase64 = base64Data.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');
  await fs.writeFile(path.join(getAssetsDir(), assetName), buffer);
  return assetName;
}

export async function getImageAssetDataUrl(assetName: string): Promise<string | null> {
  if (!assetName) return null;
  if (assetName.startsWith('data:image/')) return assetName;
  const safeName = path.basename(assetName);
  const fullPath = path.join(getAssetsDir(), safeName);
  try {
    const buf = await fs.readFile(fullPath);
    const ext = path.extname(safeName).replace('.', '').toLowerCase() || 'png';
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/png';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function exportExamToFile(
  win: BrowserWindow,
  examId: string
): Promise<{ canceled: boolean; filePath?: string }> {
  const exam = await getExam(examId);
  if (!exam) {
    throw new Error('Không tìm thấy đề thi cần xuất.');
  }

  const slug = exam.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'de_thi';

  const result = await dialog.showSaveDialog(win, {
    title: 'Xuất gói bài kiểm tra (.sebexam.json)',
    defaultPath: `${slug}.sebexam.json`,
    filters: [{ name: 'SEB Exam Package', extensions: ['json'] }],
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  const embeddedAssets: Record<string, string> = {};
  for (const q of exam.questions) {
    if (q.imageAsset && !q.imageAsset.startsWith('data:image/')) {
      const dataUrl = await getImageAssetDataUrl(q.imageAsset);
      if (dataUrl) {
        embeddedAssets[q.imageAsset] = dataUrl;
      }
    }
  }

  const envelope: ExportEnvelope = {
    format: 'seb-exam-studio-v1',
    exportedAt: new Date().toISOString(),
    exam,
    embeddedAssets,
  };

  await writeJsonAtomic(result.filePath, envelope);
  return { canceled: false, filePath: result.filePath };
}

export async function importExamFromFile(
  win: BrowserWindow
): Promise<{ canceled: boolean; exam?: Exam; error?: string }> {
  const result = await dialog.showOpenDialog(win, {
    title: 'Nhập bài kiểm tra (.sebexam.json / .json)',
    properties: ['openFile'],
    filters: [{ name: 'SEB Exam Package', extensions: ['json'] }],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  try {
    const raw = await fs.readFile(result.filePaths[0], 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ExportEnvelope> & Partial<Exam>;

    let importedExam: Exam | undefined;
    const assetMap: Record<string, string> = {};

    if (parsed.format === 'seb-exam-studio-v1' && parsed.exam) {
      importedExam = parsed.exam;
      if (parsed.embeddedAssets) {
        for (const [oldName, dataUrl] of Object.entries(parsed.embeddedAssets)) {
          const ext = path.extname(oldName).replace('.', '') || 'png';
          const newName = await saveImageAsset(dataUrl, ext);
          assetMap[oldName] = newName;
        }
      }
    } else if (parsed.title && Array.isArray(parsed.questions)) {
      importedExam = parsed as Exam;
    }

    if (!importedExam || !Array.isArray(importedExam.questions)) {
      return { canceled: false, error: 'Định dạng file đề thi không hợp lệ.' };
    }

    const now = new Date().toISOString();
    const freshExam: Exam = {
      ...importedExam,
      id: `exam_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
      createdAt: now,
      updatedAt: now,
      questions: importedExam.questions.map((q) => ({
        ...q,
        imageAsset: q.imageAsset && assetMap[q.imageAsset] ? assetMap[q.imageAsset] : q.imageAsset,
      })),
    };

    const saved = await saveExam(freshExam);
    return { canceled: false, exam: saved };
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Không thể đọc file đề thi.',
    };
  }
}

export async function listAttempts(examId?: string): Promise<Attempt[]> {
  await initializeStorage();
  const files = await fs.readdir(getAttemptsDir());
  const attempts: Attempt[] = [];
  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    const item = await readJsonSafe<Attempt>(path.join(getAttemptsDir(), file));
    if (!item || !item.id) continue;
    if (examId && item.examId !== examId) continue;
    attempts.push(item);
  }
  attempts.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return attempts;
}

export async function getAttempt(attemptId: string): Promise<Attempt | null> {
  const filePath = path.join(getAttemptsDir(), `${sanitizeId(attemptId)}.json`);
  return readJsonSafe<Attempt>(filePath);
}

export async function saveAttempt(attempt: Attempt): Promise<void> {
  const filePath = path.join(getAttemptsDir(), `${sanitizeId(attempt.id)}.json`);
  await writeJsonAtomic(filePath, attempt);
}

export async function deleteAttempt(attemptId: string): Promise<void> {
  const filePath = path.join(getAttemptsDir(), `${sanitizeId(attemptId)}.json`);
  await fs.unlink(filePath).catch(() => undefined);
}

export async function getAppSettings(): Promise<AppSettings> {
  await initializeStorage();
  const meta = await readJsonSafe<PersistedMeta>(getMetaFile());
  return {
    ...DEFAULT_APP_SETTINGS,
    ...(meta?.settings ?? {}),
  };
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  const meta = (await readJsonSafe<PersistedMeta>(getMetaFile())) ?? {
    seeded: true,
    settings: DEFAULT_APP_SETTINGS,
  };
  await writeJsonAtomic(getMetaFile(), {
    ...meta,
    settings: {
      ...DEFAULT_APP_SETTINGS,
      ...settings,
    },
  });
}
