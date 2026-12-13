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
    <footer className="h-[38px] bg-gradient-to-b from-[#f0f2f4] to-[#e1e5ea] border-t border-[#bfc5cc] px-3 flex items-center justify-between shrink-0 select-none">
      <div
        className="flex items-center gap-2 px-1 py-0.5 rounded-[2px] hover:bg-black/5"
        title="Safe Exam Browser"
      >
        <SebLogoIcon size={26} />
      </div>

      <div className="flex items-center gap-3 text-[#343a40]">
        {isInActiveExam && !TEMPORARY_RELAXED_SEB_MODE && violationCount > 0 && (
          <div
            className="flex items-center gap-1 text-[11.5px] text-[#856404] bg-[#fff3cd] border border-[#ffeeba] px-2 py-0.5 rounded-[2px]"
            title="Số lần cảnh báo bảo mật SEB trong phiên thi này"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{violationCount} cảnh báo</span>
          </div>
        )}

        {clock && (
          <span className="text-[12px] text-[#343a40] tabular-nums pr-1">{clock}</span>
        )}

        <div
          className="flex items-center gap-1 border-l border-[#c5cbd3] pl-3 text-[#343a40]"
          title={
            batteryLevel !== null
              ? `Pin: ${batteryLevel}%${batteryCharging ? ' (Đang sạc)' : ''}`
              : 'Nguồn điện máy tính'
          }
        >
          {batteryCharging ? (
            <BatteryCharging className="w-[17px] h-[17px]" />
          ) : (
            <Battery className="w-[17px] h-[17px]" />
          )}
          {batteryLevel !== null && (
            <span className="text-[11.5px] tabular-nums">{batteryLevel}%</span>
          )}
        </div>

        <div
          className="border-l border-[#c5cbd3] pl-3"
          title={online ? 'Đã kết nối mạng' : 'Ngoại tuyến (Offline)'}
        >
          {online ? (
            <Wifi className="w-[16px] h-[16px] text-[#343a40]" />
          ) : (
            <WifiOff className="w-[16px] h-[16px] text-[#8c939a]" />
          )}
        </div>

        <div className="flex items-center gap-2 border-l border-[#c5cbd3] pl-3">
          {TEMPORARY_RELAXED_SEB_MODE && (
            <button
              type="button"
              onClick={() => void getSebClient().windowMinimize()}
              title="Thu nhỏ ra màn hình chính Windows"
              aria-label="Thu nhỏ cửa sổ"
              className="w-[23px] h-[23px] rounded-full border border-[#9aa2aa] bg-[#f8f9fa] text-[#343a40] hover:bg-[#dce0e5] flex items-center justify-center"
            >
              <Minus className="w-3 h-3" />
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
            className="w-[25px] h-[25px] rounded-full border border-[#6c757d] bg-gradient-to-b from-white to-[#e9ecef] text-[#212529] hover:from-[#dc3545] hover:to-[#c82333] hover:border-[#a71d2a] hover:text-white flex items-center justify-center"
          >
            <Power className="w-[13px] h-[13px] stroke-[2.3]" />
          </button>
        </div>
      </div>
    </footer>
  );
}
