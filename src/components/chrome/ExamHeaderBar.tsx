import { BookOpen, History, Settings, ShieldAlert, User } from 'lucide-react';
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
    <header className="h-[58px] bg-white border-b border-[#e5e7eb] px-6 flex items-center justify-between shrink-0">
      <div className="flex items-baseline gap-5 min-w-0">
        <button
          type="button"
          disabled={isInActiveExam}
          onClick={() => !isInActiveExam && goDashboard()}
          className={`text-[21px] font-semibold tracking-[-0.015em] text-[#1f2937] truncate ${
            isInActiveExam ? 'cursor-default' : 'hover:text-[#1b8a5a] transition-colors'
          }`}
        >
          {systemTitle || 'Hệ thống thi trực tuyến'}
        </button>

        {subtitle && (
          <span className="text-[15px] text-[#6b7280] font-normal truncate">
            {subtitle}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {!isInActiveExam && (
          <nav className="flex items-center gap-1.5 mr-2">
            <button
              type="button"
              onClick={goDashboard}
              className={`px-3 py-1.5 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 transition-colors ${
                view === 'dashboard'
                  ? 'bg-[#eef4f9] text-[#1d4ed8]'
                  : 'text-[#4b5563] hover:bg-[#f3f4f6]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Kho đề thi
            </button>
            <button
              type="button"
              onClick={() => openHistory(null)}
              className={`px-3 py-1.5 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 transition-colors ${
                view === 'history'
                  ? 'bg-[#eef4f9] text-[#1d4ed8]'
                  : 'text-[#4b5563] hover:bg-[#f3f4f6]'
              }`}
            >
              <History className="w-4 h-4" />
              Lịch sử thi
            </button>
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="px-2.5 py-1.5 rounded-md text-[13.5px] font-medium text-[#4b5563] hover:bg-[#f3f4f6] flex items-center gap-1.5 transition-colors"
              title="Cài đặt chung"
            >
              <Settings className="w-4 h-4" />
              Cài đặt
            </button>
          </nav>
        )}

        {isInActiveExam && activeAttempt?.sebModeUsed === 'kiosk' && !TEMPORARY_RELAXED_SEB_MODE && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]">
            <ShieldAlert className="w-3.5 h-3.5" />
            SEB Kiosk
          </span>
        )}

        {/* User Avatar matching screenshot top-right silhouette */}
        <button
          type="button"
          disabled={isInActiveExam}
          onClick={() => !isInActiveExam && setShowSettingsModal(true)}
          title={
            isInActiveExam
              ? `Thí sinh: ${activeAttempt?.studentName ?? defaultStudentName}`
              : `Hồ sơ & Cài đặt (${defaultStudentName})`
          }
          className={`w-9 h-9 rounded-full bg-[#e5e7eb] flex items-center justify-center text-white overflow-hidden border border-[#d1d5db] ${
            isInActiveExam ? 'cursor-default' : 'hover:ring-2 hover:ring-[#1b8a5a]/40 transition'
          }`}
        >
          <User className="w-5 h-5 fill-white text-white translate-y-[1px]" />
        </button>
      </div>
    </header>
  );
}
