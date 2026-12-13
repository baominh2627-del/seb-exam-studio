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
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#f2f3f5] text-[#212529]">
      <WindowTitleBar />
      <ExamHeaderBar subtitle={headerSubtitle} />

      <main className="flex-1 min-h-0 overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center text-[#596068] text-[14px]">
            Đang tải dữ liệu...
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

      <QuitPasswordModal />
      <AppSettingsModal />

      {toast && (
        <div
          key={toast.id}
          className={`fixed bottom-11 right-4 z-50 max-w-sm rounded-[2px] px-3.5 py-2 border text-[13px] ${
            toast.type === 'success'
              ? 'bg-[#d4edda] border-[#a3cfbb] text-[#146c43]'
              : toast.type === 'warning'
                ? 'bg-[#fcf6dc] border-[#e6d18a] text-[#6b5308]'
                : toast.type === 'error'
                  ? 'bg-[#f8d7da] border-[#f1aeb5] text-[#b51f1f]'
                  : 'bg-[#343a40] border-[#212529] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
