import { Maximize2, Minus, Square, X } from 'lucide-react';
import { SebLogoIcon } from './SebLogoIcon';
import { getSebClient } from '../../utils/sebClient';
import { useAppStore } from '../../stores/useAppStore';
import { useSessionStore } from '../../stores/useSessionStore';

export function WindowTitleBar() {
  const view = useAppStore((s) => s.view);
  const systemTitle = useAppStore((s) => s.appSettings.systemTitle);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const openExitPrompt = useSessionStore((s) => s.openExitPrompt);

  const isInActiveExam = (view === 'exam' || view === 'summary') && Boolean(activeAttempt);

  // Authentic full-screen Safe Exam Browser hides the window chrome during active exams
  if (isInActiveExam) {
    return null;
  }

  const client = getSebClient();

  const handleClose = () => {
    if (isInActiveExam) {
      openExitPrompt();
    } else {
      void client.windowClose();
    }
  };

  return (
    <div className="h-[32px] bg-white border-b border-[#e5e7eb] flex items-center justify-between select-none shrink-0 app-drag">
      <div className="flex items-center gap-2 pl-3 min-w-0">
        <SebLogoIcon size={16} className="shrink-0" />
        <span className="text-[12.5px] text-[#334155] truncate font-normal">
          Safe Exam Browser - {systemTitle || 'Hệ thống thi trực tuyến'}
        </span>
      </div>

      <div className="flex items-center h-full app-no-drag">
        <button
          type="button"
          onClick={() => void client.windowToggleFullscreen()}
          title="Bật / Tắt toàn màn hình (F11)"
          className="h-full w-10 flex items-center justify-center text-[#4b5563] hover:bg-[#e5e7eb]/70 transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => void client.windowMinimize()}
          title="Thu nhỏ"
          className="h-full w-10 flex items-center justify-center text-[#4b5563] hover:bg-[#e5e7eb]/70 transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => void client.windowToggleMaximize()}
          title="Chế độ cửa sổ / Phóng to"
          className="h-full w-10 flex items-center justify-center text-[#4b5563] hover:bg-[#e5e7eb]/70 transition-colors"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={handleClose}
          title="Đóng ứng dụng"
          className="h-full w-11 flex items-center justify-center text-[#4b5563] hover:bg-[#e81123] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
