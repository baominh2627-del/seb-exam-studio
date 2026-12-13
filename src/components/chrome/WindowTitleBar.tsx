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
    <div className="h-[30px] bg-[#f7f8fa] border-b border-[#cfd4da] flex items-center justify-between select-none shrink-0 app-drag">
      <div className="flex items-center gap-2 pl-2.5 min-w-0">
        <SebLogoIcon size={15} className="shrink-0" />
        <span className="text-[12px] text-[#343a40] truncate">
          Safe Exam Browser - {systemTitle || 'Hệ thống thi trực tuyến'}
        </span>
      </div>

      <div className="flex items-center h-full app-no-drag">
        <button
          type="button"
          onClick={() => void client.windowToggleFullscreen()}
          title="Bật / Tắt toàn màn hình (F11)"
          className="h-full w-9 flex items-center justify-center text-[#495057] hover:bg-[#dfe3e8]"
        >
          <Maximize2 className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={() => void client.windowMinimize()}
          title="Thu nhỏ"
          className="h-full w-9 flex items-center justify-center text-[#495057] hover:bg-[#dfe3e8]"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => void client.windowToggleMaximize()}
          title="Chế độ cửa sổ / Phóng to"
          className="h-full w-9 flex items-center justify-center text-[#495057] hover:bg-[#dfe3e8]"
        >
          <Square className="w-2.5 h-2.5" />
        </button>
        <button
          type="button"
          onClick={handleClose}
          title="Đóng ứng dụng"
          className="h-full w-10 flex items-center justify-center text-[#495057] hover:bg-[#c82333] hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
