import { useEffect, useMemo, useState } from 'react';
import { Flag } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { useSessionStore } from '../stores/useSessionStore';
import { getExamLabels } from '../utils/i18nExam';
import { isQuestionAnswered } from '../utils/grading';
import type { Question } from '../types/exam';
import { TimerCard } from '../components/exam/TimerCard';
import { QuizNavigation, type NavTileItem } from '../components/exam/QuizNavigation';
import { ConfirmModal } from '../components/common/ConfirmModal';

export function ExamSummaryPage() {
  const setView = useAppStore((s) => s.setView);
  const goDashboard = useAppStore((s) => s.goDashboard);

  const activeExam = useSessionStore((s) => s.activeExam);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const timerHidden = useSessionStore((s) => s.timerHidden);
  const toggleTimerHidden = useSessionStore((s) => s.toggleTimerHidden);
  const setPage = useSessionStore((s) => s.setPage);
  const tickSecond = useSessionStore((s) => s.tickSecond);
  const submitAndFinish = useSessionStore((s) => s.submitAndFinish);

  const [confirmOpen, setConfirmOpen] = useState(false);

  // Keep countdown running on Summary screen just like real Moodle
  useEffect(() => {
    if (!activeAttempt || activeAttempt.status !== 'in_progress') return;
    const id = setInterval(() => {
      void tickSecond();
    }, 1000);
    return () => clearInterval(id);
  }, [activeAttempt?.id, activeAttempt?.status, tickSecond]);

  const orderedQuestions = useMemo(() => {
    if (!activeExam || !activeAttempt) return [] as Question[];
    const map = new Map(activeExam.questions.map((q) => [q.id, q]));
    const list = activeAttempt.questionOrder
      .map((id) => map.get(id))
      .filter((q): q is Question => Boolean(q));
    return list.length > 0 ? list : activeExam.questions;
  }, [activeExam, activeAttempt?.questionOrder]);

  if (!activeExam || !activeAttempt) {
    return (
      <div className="p-10 text-center">
        <button
          type="button"
          onClick={goDashboard}
          className="px-4 py-2 rounded-lg bg-[#1b8a5a] text-white"
        >
          Về kho đề thi
        </button>
      </div>
    );
  }

  const labels = getExamLabels(activeExam.settings.uiLanguage);
  const perPage = Math.max(1, activeExam.settings.questionsPerPage || 1);

  const rows = orderedQuestions.map((q, idx) => {
    const ans = activeAttempt.answers[q.id];
    const answered = isQuestionAnswered(q, ans);
    return {
      question: q,
      index: idx,
      number: idx + 1,
      answered,
      flagged: Boolean(ans?.flagged),
    };
  });

  const answeredCount = rows.filter((r) => r.answered).length;
  const unansweredCount = rows.length - answeredCount;

  const visitedSet = new Set(activeAttempt.visitedQuestionIds ?? []);

  const navItems: NavTileItem[] = rows.map((r) => ({
    questionId: r.question.id,
    number: r.number,
    answered: r.answered,
    visited: visitedSet.has(r.question.id),
    flagged: r.flagged,
    active: false,
  }));

  const jumpToQuestion = (qIndex: number) => {
    setPage(Math.floor(qIndex / perPage) + 1);
    setView('exam');
  };

  return (
    <div className="max-w-[1380px] mx-auto w-full px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_276px] gap-5 items-start">
      <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#e5e7eb]">
          <div>
            <h1 className="text-[20px] font-bold text-[#1f2937]">{labels.summaryTitle}</h1>
            <p className="text-[13.5px] text-[#6b7280] mt-0.5">
              Đã trả lời <strong className="text-[#1f2937]">{answeredCount}/{rows.length}</strong> câu
              {unansweredCount > 0 && (
                <span className="text-[#b91c1c] ml-2">
                  (Còn {unansweredCount} câu chưa trả lời)
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setView('exam')}
            className="px-4 py-2 rounded-lg border border-[#d1d5db] bg-[#f8f9fa] hover:bg-[#e5e7eb] text-[14px] font-medium text-[#374151]"
          >
            {labels.returnToAttempt}
          </button>
        </div>

        <div className="mt-4 border border-[#e5e7eb] rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#f8f9fa] border-b border-[#e5e7eb] text-[#374151]">
                <th className="py-2.5 px-4 font-semibold w-36">{labels.colQuestion}</th>
                <th className="py-2.5 px-4 font-semibold">{labels.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {rows.map((r) => (
                <tr key={r.question.id} className="hover:bg-[#f9fafb]">
                  <td className="py-2.5 px-4">
                    <button
                      type="button"
                      onClick={() => jumpToQuestion(r.index)}
                      className="text-[#2563eb] hover:underline font-medium inline-flex items-center gap-1.5"
                    >
                      <span>{r.number}</span>
                      {r.flagged && <Flag className="w-3.5 h-3.5 fill-[#dc2626] text-[#dc2626]" />}
                    </button>
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={
                        r.answered ? 'text-[#15803d] font-medium' : 'text-[#6b7280]'
                      }
                    >
                      {r.answered ? labels.answerSaved : labels.notYetAnswered}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setView('exam')}
            className="px-5 py-2.5 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[14.5px] font-medium text-[#374151]"
          >
            {labels.returnToAttempt}
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-6 py-2.5 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white text-[14.5px] font-semibold shadow-sm"
          >
            {labels.submitAllAndFinish}
          </button>
        </div>
      </section>

      <aside className="space-y-4 lg:sticky lg:top-5">
        <TimerCard
          remainingSeconds={activeAttempt.remainingSeconds}
          hidden={timerHidden}
          labels={labels}
          onToggleHidden={toggleTimerHidden}
        />

        <QuizNavigation
          items={navItems}
          labels={labels}
          footerActionLabel={labels.returnToAttempt}
          onSelectTile={jumpToQuestion}
          onFooterAction={() => setView('exam')}
        />
      </aside>

      <ConfirmModal
        open={confirmOpen}
        title="Xác nhận nộp bài"
        description={
          unansweredCount > 0
            ? `Bạn vẫn còn ${unansweredCount} câu chưa trả lời.\nSau khi nộp bài, bạn sẽ không thể thay đổi đáp án cho lượt thi này nữa.`
            : 'Bạn đã hoàn thành tất cả các câu hỏi.\nXác nhận nộp bài và xem kết quả ngay bây giờ?'
        }
        confirmLabel={labels.submitAllAndFinish}
        cancelLabel="Quay lại kiểm tra"
        onConfirm={() => {
          setConfirmOpen(false);
          void submitAndFinish();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
