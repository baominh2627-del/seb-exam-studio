import { useEffect, useMemo } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { useSessionStore } from '../stores/useSessionStore';
import { getExamLabels } from '../utils/i18nExam';
import { isQuestionAnswered } from '../utils/grading';
import type { Choice, Question } from '../types/exam';
import { QuestionCard } from '../components/exam/QuestionCard';
import { TimerCard } from '../components/exam/TimerCard';
import { QuizNavigation, type NavTileItem } from '../components/exam/QuizNavigation';

export function ExamTakePage() {
  const setView = useAppStore((s) => s.setView);
  const goDashboard = useAppStore((s) => s.goDashboard);

  const activeExam = useSessionStore((s) => s.activeExam);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const timerHidden = useSessionStore((s) => s.timerHidden);
  const toggleTimerHidden = useSessionStore((s) => s.toggleTimerHidden);
  const selectChoice = useSessionStore((s) => s.selectChoice);
  const setTextAnswer = useSessionStore((s) => s.setTextAnswer);
  const clearAnswer = useSessionStore((s) => s.clearAnswer);
  const toggleFlag = useSessionStore((s) => s.toggleFlag);
  const setPage = useSessionStore((s) => s.setPage);
  const tickSecond = useSessionStore((s) => s.tickSecond);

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
        <p className="text-[#596068] mb-3">Không tìm thấy phiên thi đang hoạt động.</p>
        <button type="button" onClick={goDashboard} className="classic-btn-green">
          Về kho đề thi
        </button>
      </div>
    );
  }

  const labels = getExamLabels(activeExam.settings.uiLanguage);
  const perPage = Math.max(1, activeExam.settings.questionsPerPage || 1);
  const totalPages = Math.max(1, Math.ceil(orderedQuestions.length / perPage));
  const currentPage = Math.min(Math.max(1, activeAttempt.currentPage), totalPages);
  const startIdx = (currentPage - 1) * perPage;
  const pageQuestions = orderedQuestions.slice(startIdx, startIdx + perPage);

  const getOrderedChoices = (q: Question): Choice[] => {
    const order = activeAttempt.choiceOrders[q.id];
    if (!order || order.length === 0) return q.choices;
    const cMap = new Map(q.choices.map((c) => [c.id, c]));
    const sorted = order.map((id) => cMap.get(id)).filter((c): c is Choice => Boolean(c));
    return sorted.length === q.choices.length ? sorted : q.choices;
  };

  const visitedSet = new Set(activeAttempt.visitedQuestionIds ?? []);

  const navItems: NavTileItem[] = orderedQuestions.map((q, idx) => {
    const ans = activeAttempt.answers[q.id];
    const isOnCurrentPage = idx >= startIdx && idx < startIdx + perPage;
    return {
      questionId: q.id,
      number: idx + 1,
      answered: isQuestionAnswered(q, ans),
      visited: visitedSet.has(q.id) || idx < startIdx,
      flagged: Boolean(ans?.flagged),
      active: isOnCurrentPage,
    };
  });

  const handleSelectTile = (qIndex: number) => {
    const targetPage = Math.floor(qIndex / perPage) + 1;
    setPage(targetPage);
  };

  const handleNextOrFinish = () => {
    if (currentPage < totalPages) {
      setPage(currentPage + 1);
    } else {
      setView('summary');
    }
  };

  return (
    <div className="max-w-[1540px] mx-auto w-full px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_286px] gap-5 items-start">
      <section className="classic-panel p-5">
        <div className="space-y-6">
          {pageQuestions.map((q, offset) => (
            <QuestionCard
              key={q.id}
              question={q}
              questionNumber={startIdx + offset + 1}
              orderedChoices={getOrderedChoices(q)}
              answer={activeAttempt.answers[q.id]}
              labels={labels}
              onSelectChoice={(choiceId, mode) => selectChoice(q.id, choiceId, mode)}
              onChangeText={(val) => setTextAnswer(q.id, val)}
              onClearChoice={() => clearAnswer(q.id)}
              onToggleFlag={() => toggleFlag(q.id)}
            />
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#e5e7eb] flex items-center justify-between gap-3">
          <div>
            {currentPage > 1 && (
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                className="classic-btn px-4 py-2 text-[14.5px]"
              >
                {labels.previousPage}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleNextOrFinish}
            className="classic-btn-green px-5 py-2 text-[15px]"
          >
            {currentPage < totalPages ? labels.nextPage : labels.finishAttempt}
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
          footerActionLabel={labels.finishAttempt}
          onSelectTile={handleSelectTile}
          onFooterAction={() => setView('summary')}
        />
      </aside>
    </div>
  );
}
