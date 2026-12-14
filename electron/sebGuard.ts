import { BrowserWindow, clipboard } from 'electron';
import type { SebSecurityConfig } from '../src/types/exam';
import type { ViolationEvent } from '../src/types/attempt';
import {
  TEMPORARY_ALLOW_ZALO_NOTIFICATIONS,
  TEMPORARY_RELAXED_SEB_MODE,
} from '../src/config/sebLockProfile';

class SebGuardController {
  private isSessionActive = false;
  private config: SebSecurityConfig | null = null;
  private allowForceClose = false;

  public isActive(): boolean {
    return this.isSessionActive;
  }

  public enterSession(win: BrowserWindow, config: SebSecurityConfig): void {
    if (win.isDestroyed()) return;
    this.isSessionActive = true;
    this.config = config;

    // Explicitly allow screen capture / screenshots in relaxed mode
    win.setContentProtection(false);

    if (TEMPORARY_RELAXED_SEB_MODE) {
      win.setAlwaysOnTop(false);
      win.setKiosk(false);
      if (TEMPORARY_ALLOW_ZALO_NOTIFICATIONS) {
        win.setFullScreen(false);
        win.maximize();
      } else {
        win.setFullScreen(true);
      }
      win.setMinimizable(true);
      win.setClosable(true);
      return;
    }

    if (config.blockCopyPaste) {
      try {
        clipboard.writeText('');
      } catch {
        // Ignore clipboard error
      }
    }

    if (config.mode === 'kiosk') {
      win.setFullScreen(true);
      win.setKiosk(true);
      win.setAlwaysOnTop(true, 'screen-saver');
      win.setMinimizable(false);
    } else {
      win.setAlwaysOnTop(false);
      win.setKiosk(false);
      win.setFullScreen(true);
      win.setMinimizable(true);
    }
  }

  public exitSession(win: BrowserWindow): void {
    this.isSessionActive = false;
    this.config = null;

    if (!win || win.isDestroyed()) return;
    try {
      win.setAlwaysOnTop(false);
      win.setKiosk(false);
      if (TEMPORARY_ALLOW_ZALO_NOTIFICATIONS) {
        win.setFullScreen(false);
        win.maximize();
      } else {
        win.setFullScreen(true);
      }
      win.setMinimizable(true);
      win.setClosable(true);
    } catch {
      // Ignore cleanup race
    }
  }

  public forceCloseWindow(win: BrowserWindow): void {
    this.exitSession(win);
    this.allowForceClose = true;
    if (!win.isDestroyed()) {
      win.close();
    }
  }

  private emitViolation(win: BrowserWindow, event: ViolationEvent): void {
    if (!win.isDestroyed()) {
      win.webContents.send('seb:violation', event);
    }
  }

  private requestSafeExit(win: BrowserWindow): void {
    if (!win.isDestroyed()) {
      win.webContents.send('seb:exit-requested');
    }
  }

  public attachGuards(win: BrowserWindow): void {
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

    win.webContents.on('will-navigate', (event, url) => {
      const devUrl = process.env.VITE_DEV_SERVER_URL;
      if (devUrl && url.startsWith(devUrl)) return;
      if (url.startsWith('file://')) return;
      event.preventDefault();
    });

    win.webContents.on('context-menu', (event) => {
      if (TEMPORARY_RELAXED_SEB_MODE) return;
      if (this.isSessionActive && this.config?.blockContextMenu) {
        event.preventDefault();
      }
    });

    win.webContents.on('before-input-event', (event, input) => {
      if (!this.isSessionActive || input.type !== 'keyDown') return;
      if (TEMPORARY_RELAXED_SEB_MODE) {
        // Allow screenshots (PrintScreen / Win+Shift+S), Alt+Tab, Alt+F4, F11, copy/paste freely
        if ((input.control || input.meta) && input.shift && input.key.toLowerCase() === 'q') {
          event.preventDefault();
          this.requestSafeExit(win);
        }
        return;
      }

      const key = input.key.toLowerCase();
      const ctrlOrCmd = input.control || input.meta;

      // Emergency safe exit shortcut: Ctrl + Shift + Q
      if (ctrlOrCmd && input.shift && key === 'q') {
        event.preventDefault();
        this.requestSafeExit(win);
        return;
      }

      // Block DevTools & Reload during active SEB exam
      const isDevTools =
        key === 'f12' ||
        (ctrlOrCmd && input.shift && (key === 'i' || key === 'j' || key === 'c')) ||
        (ctrlOrCmd && key === 'u');
      const isReload = key === 'f5' || (ctrlOrCmd && key === 'r');

      if (isDevTools || isReload) {
        event.preventDefault();
        this.emitViolation(win, {
          type: 'shortcut_blocked',
          timestamp: new Date().toISOString(),
          detail: `Chặn phím tắt hệ thống (${input.key.toUpperCase()})`,
        });
        return;
      }

      // Block Alt+F4 / Ctrl+W / F11 during exam and trigger safe exit modal
      if ((input.alt && key === 'f4') || (ctrlOrCmd && key === 'w') || key === 'f11') {
        event.preventDefault();
        if ((input.alt && key === 'f4') || (ctrlOrCmd && key === 'w')) {
          this.requestSafeExit(win);
        }
        return;
      }

      // Block Copy / Cut / Paste / Print / Save if enabled
      if (
        this.config?.blockCopyPaste &&
        ctrlOrCmd &&
        ['c', 'x', 'v', 'p', 's'].includes(key)
      ) {
        event.preventDefault();
        this.emitViolation(win, {
          type: 'shortcut_blocked',
          timestamp: new Date().toISOString(),
          detail: `Chặn thao tác sao chép/dán/in (Ctrl+${key.toUpperCase()})`,
        });
      }
    });

    win.on('blur', () => {
      if (TEMPORARY_RELAXED_SEB_MODE) return;
      if (!this.isSessionActive || !this.config?.detectWindowBlur) return;

      this.emitViolation(win, {
        type: 'window_blur',
        timestamp: new Date().toISOString(),
        detail: 'Cửa sổ bài thi bị mất tiêu điểm (chuyển ứng dụng / Alt+Tab)',
      });

      if (this.config.mode === 'kiosk') {
        setTimeout(() => {
          if (!win.isDestroyed() && this.isSessionActive && this.config?.mode === 'kiosk') {
            win.focus();
          }
        }, 180);
      }
    });

    win.on('close', (event) => {
      if (this.allowForceClose || TEMPORARY_RELAXED_SEB_MODE) return;
      if (this.isSessionActive) {
        event.preventDefault();
        this.requestSafeExit(win);
      }
    });

    // Safety failsafes: never trap the user's desktop if renderer crashes
    win.webContents.on('render-process-gone', () => {
      this.exitSession(win);
    });

    win.webContents.on('unresponsive', () => {
      this.exitSession(win);
    });
  }
}

export const sebGuard = new SebGuardController();
