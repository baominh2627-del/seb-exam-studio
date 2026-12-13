import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Power,
  RotateCw,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { SebLogoIcon } from './SebLogoIcon';
import { useAppStore } from '../../stores/useAppStore';
import { useSessionStore } from '../../stores/useSessionStore';
import { getSebClient } from '../../utils/sebClient';
import { TEMPORARY_RELAXED_SEB_MODE } from '../../config/sebLockProfile';

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function SebBatteryIcon({ level }: { level: number | null }) {
  const pct = level !== null ? Math.max(0, Math.min(100, level)) : 85;
  const fillWidth = Math.max(2, Math.round((pct / 100) * 12));
  return (
    <svg
      width="22"
      height="14"
      viewBox="0 0 22 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1.5"
        width="17"
        height="11"
        rx="1.8"
        stroke="#2c2c2c"
        strokeWidth="1.5"
      />
      <rect x="3.5" y="4" width={fillWidth} height="6" rx="0.6" fill="#2c2c2c" />
      <rect x="19" y="4.5" width="2.2" height="5" rx="0.8" fill="#2c2c2c" />
    </svg>
  );
}

export function SebTaskbar() {
  const view = useAppStore((s) => s.view);
  const showToast = useAppStore((s) => s.showToast);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const openExitPrompt = useSessionStore((s) => s.openExitPrompt);
  const exitSessionWithoutSubmitting = useSessionStore((s) => s.exitSessionWithoutSubmitting);

  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState<boolean>(false);
  const [clock, setClock] = useState<string>('');

  const isInActiveExam = (view === 'exam' || view === 'summary') && Boolean(activeAttempt);
  const violationCount = activeAttempt?.violations.length ?? 0;

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let batteryRef: BatteryManagerLike | null = null;
    const sync = () => {
      if (!batteryRef) return;
      setBatteryLevel(Math.round(batteryRef.level * 100));
      setBatteryCharging(batteryRef.charging);
    };

    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
    if (nav.getBattery) {
      nav
        .getBattery()
        .then((bat) => {
          batteryRef = bat;
          sync();
          bat.addEventListener?.('levelchange', sync);
          bat.addEventListener?.('chargingchange', sync);
        })
        .catch(() => undefined);
    }

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener?.('levelchange', sync);
        batteryRef.removeEventListener?.('chargingchange', sync);
      }
    };
  }, []);

  const handleQuitClick = () => {
    if (isInActiveExam) {
      if (TEMPORARY_RELAXED_SEB_MODE) {
        void exitSessionWithoutSubmitting();
      } else {
        openExitPrompt();
      }
    } else {
      void getSebClient().windowClose();
    }
  };

  const handleReloadClick = () => {
    const main = document.querySelector('main');
    main?.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Đã làm mới trang bài thi.', 'info');
  };

  const handleTaskTabClick = () => {
    if (TEMPORARY_RELAXED_SEB_MODE) {
      void getSebClient().windowMinimize();
    }
  };

  return (
    <footer className="h-[40px] bg-[#efefef] border-t border-[#d0d0d0] px-3 flex items-center justify-between shrink-0 select-none">
      {/* Left: Authentic SEB Globe+Key logo + Active Window Tab */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="flex items-center justify-center p-0.5 shrink-0"
          title="Safe Exam Browser"
        >
          <SebLogoIcon size={28} />
        </div>

        <button
          type="button"
          onClick={handleTaskTabClick}
          title={
            TEMPORARY_RELAXED_SEB_MODE
              ? 'Online Examination System - Moodle (Bấm để thu nhỏ ra màn hình chính)'
              : 'Online Examination System - Moodle'
          }
          className="h-[30px] px-4 min-w-[235px] max-w-[320px] rounded-[4px] bg-[#dadada] hover:bg-[#d1d1d1] text-left text-[13.5px] font-normal text-[#1f1f1f] truncate flex items-center transition-colors"
        >
          Online Examination System - Moodle
        </button>
      </div>

      {/* Right: Reload, Audio, Wi-Fi, Battery, Clock, Red Power icon — exact SEB layout */}
      <div className="flex items-center gap-4 text-[#2c2c2c] pr-1">
        {isInActiveExam && !TEMPORARY_RELAXED_SEB_MODE && violationCount > 0 && (
          <div
            className="flex items-center gap-1 text-[11.5px] text-[#856404] bg-[#fff3cd] border border-[#ffeeba] px-2 py-0.5 rounded-[2px]"
            title="Số lần cảnh báo bảo mật SEB trong phiên thi này"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{violationCount} cảnh báo</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleReloadClick}
          title="Tải lại trang"
          aria-label="Tải lại trang"
          className="p-1 rounded-full hover:bg-black/10 text-[#2c2c2c] transition-colors"
        >
          <RotateCw className="w-[18px] h-[18px] stroke-[1.6]" />
        </button>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          title={muted ? 'Âm thanh: Đang tắt' : 'Âm thanh: Đang bật'}
          aria-label="Âm thanh"
          className="p-1 rounded-full hover:bg-black/10 text-[#2c2c2c] transition-colors"
        >
          {muted ? (
            <VolumeX className="w-[19px] h-[19px] stroke-[1.6] text-[#6c757d]" />
          ) : (
            <Volume2 className="w-[19px] h-[19px] stroke-[1.6]" />
          )}
        </button>

        <div
          className="p-1 flex items-center justify-center"
          title={online ? 'Đã kết nối mạng Wi-Fi' : 'Không có kết nối mạng'}
        >
          {online ? (
            <Wifi className="w-[19px] h-[19px] stroke-[1.7] text-[#2c2c2c]" />
          ) : (
            <WifiOff className="w-[19px] h-[19px] stroke-[1.7] text-[#8c939a]" />
          )}
        </div>

        <div
          className="p-1 flex items-center justify-center"
          title={
            batteryLevel !== null
              ? `Pin: ${batteryLevel}%${batteryCharging ? ' (Đang sạc)' : ''}`
              : 'Nguồn điện máy tính'
          }
        >
          <SebBatteryIcon level={batteryLevel} />
        </div>

        {clock && (
          <span className="text-[13.5px] font-normal text-[#1f1f1f] tabular-nums pl-0.5">
            {clock}
          </span>
        )}

        <button
          type="button"
          onClick={handleQuitClick}
          title={
            isInActiveExam
              ? TEMPORARY_RELAXED_SEB_MODE
                ? 'Thoát nhanh về Kho đề (tự lưu nháp)'
                : 'Thoát Safe Exam Browser (Ctrl+Shift+Q)'
              : 'Tắt Safe Exam Browser'
          }
          aria-label="Nút nguồn thoát Safe Exam Browser"
          className="p-1.5 rounded-full text-[#c62828] hover:bg-[#c62828]/15 transition-colors flex items-center justify-center"
        >
          <Power className="w-[20px] h-[20px] stroke-[1.8]" />
        </button>
      </div>
    </footer>
  );
}
