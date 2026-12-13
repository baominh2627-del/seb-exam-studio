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
        <button type="button" onClick={goDashboard} className="classic-btn-green">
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
    <div className="max-w-[1340px] mx-auto w-full px-5 py-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_268px] gap-4 items-start">
      <section className="classic-panel overflow-hidden">
        <div className="classic-panel-header flex flex-wrap items-center justify-between gap-2">
          <div>
            <span>{labels.summaryTitle}</span>
            <span className="ml-3 text-[12.5px] font-normal text-[#596068]">
              (Đã trả lời <strong>{answeredCount}/{rows.length}</strong> câu
              {unansweredCount > 0 && (
                <span className="text-[#b51f1f]"> — Còn {unansweredCount} câu chưa làm</span>
              )}
              )
            </span>
          </div>
          <button type="button" onClick={() => setView('exam')} className="classic-btn">
            {labels.returnToAttempt}
          </button>
        </div>

        <div className="p-4">
          <div className="border border-[#cfd4da] overflow-hidden">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-[#eef0f2] border-b border-[#cfd4da] text-[#212529]">
                  <th className="py-2 px-3.5 font-bold w-32 border-r border-[#d8dce0]">
                    {labels.colQuestion}
                  </th>
                  <th className="py-2 px-3.5 font-bold">{labels.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dee2e6]">
                {rows.map((r) => (
                  <tr key={r.question.id} className="even:bg-[#f8f9fa] hover:bg-[#eef4f6]">
                    <td className="py-2 px-3.5 border-r border-[#dee2e6]">
                      <button
                        type="button"
                        onClick={() => jumpToQuestion(r.index)}
                        className="text-[#0f6cbf] hover:underline font-bold inline-flex items-center gap-1.5"
                      >
                        <span>{r.number}</span>
                        {r.flagged && <Flag className="w-3.5 h-3.5 fill-[#cc2222] text-[#cc2222]" />}
                      </button>
                    </td>
                    <td className="py-2 px-3.5">
                      <span className={r.answered ? 'text-[#146c43] font-bold' : 'text-[#596068]'}>
                        {r.answered ? labels.answerSaved : labels.notYetAnswered}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => setView('exam')} className="classic-btn">
              {labels.returnToAttempt}
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="classic-btn-green"
            >
              {labels.submitAllAndFinish}
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-3.5 lg:sticky lg:top-4">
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
