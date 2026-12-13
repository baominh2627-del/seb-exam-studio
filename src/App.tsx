import { useEffect } from 'react';
import { useAppStore } from './stores/useAppStore';
import { useSessionStore } from './stores/useSessionStore';
import { getSebClient } from './utils/sebClient';
import { TEMPORARY_RELAXED_SEB_MODE } from './config/sebLockProfile';
import { WindowTitleBar } from './components/chrome/WindowTitleBar';
import { ExamHeaderBar } from './components/chrome/ExamHeaderBar';
import { SebTaskbar } from './components/chrome/SebTaskbar';
import { QuitPasswordModal } from './components/common/QuitPasswordModal';
import { AppSettingsModal } from './components/common/AppSettingsModal';
import { DashboardPage } from './pages/DashboardPage';
import { ExamBuilderPage } from './pages/ExamBuilderPage';
import { ExamLobbyPage } from './pages/ExamLobbyPage';
import { ExamTakePage } from './pages/ExamTakePage';
import { ExamSummaryPage } from './pages/ExamSummaryPage';
import { ExamReviewPage } from './pages/ExamReviewPage';
import { HistoryPage } from './pages/HistoryPage';

export function App() {
  const view = useAppStore((s) => s.view);
  const loading = useAppStore((s) => s.loading);
  const exams = useAppStore((s) => s.exams);
  const attempts = useAppStore((s) => s.attempts);
  const selectedExamId = useAppStore((s) => s.selectedExamId);
  const reviewAttemptId = useAppStore((s) => s.reviewAttemptId);
  const toast = useAppStore((s) => s.toast);
  const bootstrap = useAppStore((s) => s.bootstrap);

  const activeExam = useSessionStore((s) => s.activeExam);
  const recordViolation = useSessionStore((s) => s.recordViolation);
  const openExitPrompt = useSessionStore((s) => s.openExitPrompt);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const client = getSebClient();
    const offViolation = client.onSebViolation((evt) => {
      recordViolation(evt);
    });
    const offExit = client.onSebExitRequested(() => {
      openExitPrompt();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        const curView = useAppStore.getState().view;
        if (TEMPORARY_RELAXED_SEB_MODE || (curView !== 'exam' && curView !== 'summary')) {
          e.preventDefault();
          void client.windowToggleFullscreen();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      offViolation();
      offExit();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [recordViolation, openExitPrompt]);

  // Compute dynamic header subtitle matching screenshot ("Bài thi: Cơ sở dữ liệu")
  let headerSubtitle: string | undefined;
  if ((view === 'exam' || view === 'summary') && activeExam) {
    headerSubtitle = `Bài thi: ${activeExam.title}`;
  } else if (view === 'review') {
    const att = attempts.find((a) => a.id === reviewAttemptId);
    if (att) headerSubtitle = `Bài thi: ${att.examTitleSnapshot}`;
  } else if (view === 'lobby' || view === 'builder') {
    const ex = exams.find((e) => e.id === selectedExamId);
    if (ex) headerSubtitle = `Bài thi: ${ex.title}`;
  } else if (view === 'history') {
    headerSubtitle = 'Lịch sử làm bài';
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#f4f6f8] text-[#1f2937]">
      <WindowTitleBar />
      <ExamHeaderBar subtitle={headerSubtitle} />

      <main className="flex-1 min-h-0 overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center text-[#6b7280] text-[15px]">
            Đang tải dữ liệu SEB Exam Studio...
          </div>
        ) : (
          <>
            {view === 'dashboard' && <DashboardPage />}
            {view === 'builder' && <ExamBuilderPage />}
            {view === 'lobby' && <ExamLobbyPage />}
            {view === 'exam' && <ExamTakePage />}
            {view === 'summary' && <ExamSummaryPage />}
            {view === 'review' && <ExamReviewPage />}
            {view === 'history' && <HistoryPage />}
          </>
        )}
      </main>

      <SebTaskbar />

      {/* Global Modals */}
      <QuitPasswordModal />
      <AppSettingsModal />

      {/* Floating Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className={`fixed bottom-12 right-5 z-50 max-w-sm rounded-lg px-4 py-3 shadow-lg border text-[13.5px] font-medium ${
            toast.type === 'success'
              ? 'bg-[#ecfdf5] border-[#86efac] text-[#15803d]'
              : toast.type === 'warning'
                ? 'bg-[#fffbeb] border-[#fcd34d] text-[#92400e]'
                : toast.type === 'error'
                  ? 'bg-[#fef2f2] border-[#fca5a5] text-[#b91c1c]'
                  : 'bg-[#1f2937] border-[#374151] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
