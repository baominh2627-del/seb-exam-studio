import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import type { AppSettings, Exam, SebSecurityConfig } from '../src/types/exam';
import type { Attempt } from '../src/types/attempt';
import * as storage from './storage';
import { sebGuard } from './sebGuard';
import {
  TEMPORARY_ALLOW_ZALO_NOTIFICATIONS,
  TEMPORARY_RELAXED_SEB_MODE,
} from '../src/config/sebLockProfile';

let mainWindow: BrowserWindow | null = null;

function resolveAppIconPath(): string | undefined {
  const candidates = [
    path.join(__dirname, '..', 'assets', 'seb-icon.ico'),
    path.join(process.resourcesPath, 'assets', 'seb-icon.ico'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function createMainWindow(): BrowserWindow {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1280,
    height: 780,
    minWidth: 960,
    minHeight: 620,
    frame: false,
    fullscreen: !TEMPORARY_ALLOW_ZALO_NOTIFICATIONS,
    icon: resolveAppIconPath(),
    backgroundColor: '#f4f6f8',
    title: 'Safe Exam Browser - Hệ thống thi trực tuyến',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
    },
  });

  sebGuard.attachGuards(win);
  win.setContentProtection(false);

  win.once('ready-to-show', () => {
    if (TEMPORARY_ALLOW_ZALO_NOTIFICATIONS) {
      win.setFullScreen(false);
      win.maximize();
    } else {
      win.setFullScreen(true);
    }
    win.show();
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  win.on('closed', () => {
    mainWindow = null;
  });

  return win;
}

function registerIpcHandlers(): void {
  ipcMain.handle('exams:list', () => storage.listExams());
  ipcMain.handle('exams:get', (_e, examId: string) => storage.getExam(examId));
  ipcMain.handle('exams:save', (_e, exam: Exam) => storage.saveExam(exam));
  ipcMain.handle('exams:delete', (_e, examId: string) => storage.deleteExam(examId));
  ipcMain.handle('exams:duplicate', (_e, examId: string) => storage.duplicateExam(examId));
  ipcMain.handle('exams:export', (_e, examId: string) => {
    if (!mainWindow) return { canceled: true };
    return storage.exportExamToFile(mainWindow, examId);
  });
  ipcMain.handle('exams:import', () => {
    if (!mainWindow) return { canceled: true };
    return storage.importExamFromFile(mainWindow);
  });

  ipcMain.handle('assets:save-image', (_e, base64Data: string, ext: string) =>
    storage.saveImageAsset(base64Data, ext)
  );
  ipcMain.handle('assets:get-image', (_e, assetName: string) =>
    storage.getImageAssetDataUrl(assetName)
  );

  ipcMain.handle('attempts:list', (_e, examId?: string) => storage.listAttempts(examId));
  ipcMain.handle('attempts:get', (_e, attemptId: string) => storage.getAttempt(attemptId));
  ipcMain.handle('attempts:save', (_e, attempt: Attempt) => storage.saveAttempt(attempt));
  ipcMain.handle('attempts:delete', (_e, attemptId: string) => storage.deleteAttempt(attemptId));

  ipcMain.handle('settings:get', () => storage.getAppSettings());
  ipcMain.handle('settings:save', (_e, settings: AppSettings) =>
    storage.saveAppSettings(settings)
  );

  ipcMain.handle('window:minimize', () => {
    if (mainWindow && !sebGuard.isActive()) {
      mainWindow.minimize();
    } else if (mainWindow) {
      // Allow minimize in windowed SEB mode, blocked automatically when kiosk=true
      if (mainWindow.isMinimizable()) {
        mainWindow.minimize();
      }
    }
  });

  ipcMain.handle('window:toggle-maximize', () => {
    if (!mainWindow || mainWindow.isKiosk()) return;
    if (mainWindow.isFullScreen()) {
      mainWindow.setFullScreen(false);
      return;
    }
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle('window:toggle-fullscreen', () => {
    if (!mainWindow || mainWindow.isKiosk()) return;
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });

  ipcMain.handle('window:is-maximized', () => {
    if (!mainWindow) return false;
    return mainWindow.isMaximized();
  });

  ipcMain.handle('window:is-fullscreen', () => {
    if (!mainWindow) return false;
    return mainWindow.isFullScreen();
  });

  ipcMain.handle('window:close', () => {
    if (!mainWindow) return;
    if (sebGuard.isActive() && !TEMPORARY_RELAXED_SEB_MODE) {
      mainWindow.webContents.send('seb:exit-requested');
    } else {
      sebGuard.forceCloseWindow(mainWindow);
    }
  });

  ipcMain.handle('seb:enter', (_e, config: SebSecurityConfig) => {
    if (mainWindow) {
      sebGuard.enterSession(mainWindow, config);
    }
  });

  ipcMain.handle('seb:exit', () => {
    if (mainWindow) {
      sebGuard.exitSession(mainWindow);
    }
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    await storage.initializeStorage();
    registerIpcHandlers();
    mainWindow = createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
