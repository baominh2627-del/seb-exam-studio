import { User } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useSessionStore } from '../../stores/useSessionStore';
import { TEMPORARY_RELAXED_SEB_MODE } from '../../config/sebLockProfile';

interface ExamHeaderBarProps {
  subtitle?: string;
}

export function ExamHeaderBar({ subtitle }: ExamHeaderBarProps) {
  const view = useAppStore((s) => s.view);
  const systemTitle = useAppStore((s) => s.appSettings.systemTitle);
  const defaultStudentName = useAppStore((s) => s.appSettings.defaultStudentName);
  const goDashboard = useAppStore((s) => s.goDashboard);
  const openHistory = useAppStore((s) => s.openHistory);
  const setShowSettingsModal = useAppStore((s) => s.setShowSettingsModal);

  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const isInActiveExam = (view === 'exam' || view === 'summary') && Boolean(activeAttempt);

  return (
    <header className="h-[52px] bg-white border-b border-[#c8cdd3] px-5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          disabled={isInActiveExam}
          onClick={() => !isInActiveExam && goDashboard()}
          className={`text-[18.5px] font-bold text-[#212529] truncate ${
            isInActiveExam ? 'cursor-default' : 'hover:text-[#0f6cbf]'
          }`}
        >
          {systemTitle || 'Hệ thống thi trực tuyến'}
        </button>

        {subtitle && (
          <>
            <span className="h-4 w-[1px] bg-[#d0d5db] shrink-0" aria-hidden="true" />
            <span className="text-[14px] text-[#596068] truncate">{subtitle}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {!isInActiveExam && (
          <nav className="flex items-center border border-[#cfd4da] rounded-[2px] bg-[#f8f9fa] overflow-hidden text-[13px]">
            <button
              type="button"
              onClick={goDashboard}
              className={`px-3 py-1.5 border-r border-[#cfd4da] ${
                view === 'dashboard'
                  ? 'bg-[#e7f3f5] text-[#0f6cbf] font-bold'
                  : 'text-[#343a40] hover:bg-[#e9ecef]'
              }`}
            >
              Kho đề thi
            </button>
            <button
              type="button"
              onClick={() => openHistory(null)}
              className={`px-3 py-1.5 border-r border-[#cfd4da] ${
                view === 'history'
                  ? 'bg-[#e7f3f5] text-[#0f6cbf] font-bold'
                  : 'text-[#343a40] hover:bg-[#e9ecef]'
              }`}
            >
              Lịch sử thi
            </button>
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="px-3 py-1.5 text-[#343a40] hover:bg-[#e9ecef]"
            >
              Cài đặt
            </button>
          </nav>
        )}

        {isInActiveExam && activeAttempt?.sebModeUsed === 'kiosk' && !TEMPORARY_RELAXED_SEB_MODE && (
          <span className="px-2 py-0.5 rounded-[2px] text-[11.5px] font-bold bg-[#fdf0ee] text-[#b51f1f] border border-[#d36a5c]">
            SEB Kiosk
          </span>
        )}

        <button
          type="button"
          disabled={isInActiveExam}
          onClick={() => !isInActiveExam && setShowSettingsModal(true)}
          title={
            isInActiveExam
              ? `Thí sinh: ${activeAttempt?.studentName ?? defaultStudentName}`
              : `Hồ sơ & Cài đặt (${defaultStudentName})`
          }
          className={`w-[34px] h-[34px] rounded-full bg-[#e2e5e9] border border-[#c5cbd3] flex items-center justify-center text-white overflow-hidden ${
            isInActiveExam ? 'cursor-default' : 'hover:border-[#8c939a]'
          }`}
        >
          <User className="w-[19px] h-[19px] fill-white text-white translate-y-[1px]" />
        </button>
      </div>
    </header>
  );
}
