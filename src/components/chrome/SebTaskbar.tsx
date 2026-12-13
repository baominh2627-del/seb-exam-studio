import { useEffect, useState } from 'react';
import { AlertTriangle, Battery, BatteryCharging, Minus, Power, Wifi, WifiOff } from 'lucide-react';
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

export function SebTaskbar() {
  const view = useAppStore((s) => s.view);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const openExitPrompt = useSessionStore((s) => s.openExitPrompt);
  const exitSessionWithoutSubmitting = useSessionStore((s) => s.exitSessionWithoutSubmitting);

  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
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

  return (
    <footer className="h-[38px] bg-[#f1f3f5] border-t border-[#d8dde3] px-4 flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-2.5">
        <SebLogoIcon size={20} />
        <span className="text-[13.5px] font-medium text-[#334155]">Safe Exam Browser</span>
        {!isInActiveExam && (
          <span className="ml-2 text-[11.5px] px-2 py-0.5 rounded bg-[#e2e8f0] text-[#475569] whitespace-nowrap shrink-0">
            Studio Mode
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-[#374151]">
        {isInActiveExam && violationCount > 0 && (
          <div
            className="flex items-center gap-1 text-[12px] text-[#b45309] bg-[#fef3c7] border border-[#fde68a] px-2 py-0.5 rounded"
            title="Số lần cảnh báo bảo mật SEB trong phiên thi này"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{violationCount} cảnh báo</span>
          </div>
        )}

        {clock && <span className="text-[12.5px] font-medium text-[#4b5563] tabular-nums">{clock}</span>}

        <div
          className="flex items-center gap-1 text-[#374151]"
          title={batteryLevel !== null ? `Pin: ${batteryLevel}%${batteryCharging ? ' (Đang sạc)' : ''}` : 'Nguồn điện máy tính'}
        >
          {batteryCharging ? (
            <BatteryCharging className="w-[19px] h-[19px]" />
          ) : (
            <Battery className="w-[19px] h-[19px]" />
          )}
          {batteryLevel !== null && (
            <span className="text-[11.5px] text-[#4b5563] tabular-nums">{batteryLevel}%</span>
          )}
        </div>

        <div title={online ? 'Đã kết nối mạng' : 'Ngoại tuyến (Offline)'}>
          {online ? (
            <Wifi className="w-[17px] h-[17px] text-[#374151]" />
          ) : (
            <WifiOff className="w-[17px] h-[17px] text-[#9ca3af]" />
          )}
        </div>

        {TEMPORARY_RELAXED_SEB_MODE && (
          <button
            type="button"
            onClick={() => void getSebClient().windowMinimize()}
            title="Thu nhỏ ra màn hình chính Windows"
            aria-label="Thu nhỏ cửa sổ"
            className="w-[24px] h-[24px] rounded-full border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#e2e8f0] flex items-center justify-center transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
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
          className="w-[26px] h-[26px] rounded-full border-[1.5px] border-[#64748b] bg-white text-[#1f2937] hover:bg-[#dc2626] hover:border-[#dc2626] hover:text-white flex items-center justify-center shadow-sm transition-all"
        >
          <Power className="w-[14px] h-[14px] stroke-[2.4]" />
        </button>
      </div>
    </footer>
  );
}
