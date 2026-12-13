import { useMemo } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { getExamLabels } from '../utils/i18nExam';
import { formatDateTimeVN, formatDurationVerbose } from '../utils/format';
import { isQuestionAnswered } from '../utils/grading';
import type { Choice, Question } from '../types/exam';
import { QuestionCard } from '../components/exam/QuestionCard';
import { QuizNavigation, type NavTileItem } from '../components/exam/QuizNavigation';

export function ExamReviewPage() {
  const reviewAttemptId = useAppStore((s) => s.reviewAttemptId);
  const attempts = useAppStore((s) => s.attempts);
  const exams = useAppStore((s) => s.exams);
  const goDashboard = useAppStore((s) => s.goDashboard);
  const openLobby = useAppStore((s) => s.openLobby);

  const attempt = useMemo(
    () => attempts.find((a) => a.id === reviewAttemptId) ?? null,
    [attempts, reviewAttemptId]
  );

  const exam = useMemo(
    () => (attempt ? exams.find((e) => e.id === attempt.examId) ?? null : null),
    [exams, attempt]
  );

  const orderedQuestions = useMemo(() => {
    if (!exam || !attempt) return [] as Question[];
    const map = new Map(exam.questions.map((q) => [q.id, q]));
    const list = attempt.questionOrder
      .map((id) => map.get(id))
      .filter((q): q is Question => Boolean(q));
    return list.length > 0 ? list : exam.questions;
  }, [exam, attempt]);

  if (!attempt) {
    return (
      <div className="p-10 text-center">
        <p className="text-[#596068] mb-3">Không tìm thấy kết quả lượt thi này.</p>
        <button type="button" onClick={goDashboard} className="classic-btn-green">
          Về kho đề thi
        </button>
      </div>
    );
  }

  const labels = getExamLabels(exam?.settings.uiLanguage ?? 'moodle_bilingual');
  const scale = exam?.settings.gradeScale ?? 10;
  const passScore = exam?.settings.passScore ?? 5;
  const allowReview = exam ? exam.settings.allowReviewAfterSubmit : true;

  const earned = attempt.totalEarnedPoints ?? 0;
  const maxPts = attempt.totalMaxPoints ?? orderedQuestions.length;
  const gradeScaled = attempt.gradeScaled ?? 0;
  const percent = maxPts > 0 ? Math.round((earned / maxPts) * 100) : 0;
  const passed = gradeScaled >= passScore;
  const timeUsedSeconds = Math.max(0, attempt.durationSeconds - attempt.remainingSeconds);

  const getOrderedChoices = (q: Question): Choice[] => {
    const order = attempt.choiceOrders[q.id];
    if (!order || order.length === 0) return q.choices;
    const cMap = new Map(q.choices.map((c) => [c.id, c]));
    const sorted = order.map((id) => cMap.get(id)).filter((c): c is Choice => Boolean(c));
    return sorted.length === q.choices.length ? sorted : q.choices;
  };

  const navItems: NavTileItem[] = orderedQuestions.map((q, idx) => {
    const ans = attempt.answers[q.id];
    return {
      questionId: q.id,
      number: idx + 1,
      answered: isQuestionAnswered(q, ans),
      flagged: Boolean(ans?.flagged),
      active: false,
      reviewGrade: attempt.questionGrades?.[q.id],
    };
  });

  const scrollToQuestion = (idx: number) => {
    const el = document.getElementById(`review-q-${idx + 1}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-[1340px] mx-auto w-full px-5 py-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_268px] gap-4 items-start">
      <div className="space-y-4">
        <section className="classic-panel overflow-hidden">
          <div className="classic-panel-header flex flex-wrap items-center justify-between gap-2">
            <div>
              <span>Kết quả bài thi: {attempt.examTitleSnapshot}</span>
              <span className="ml-2.5 text-[12.5px] font-normal text-[#596068]">
                — Thí sinh: <strong>{attempt.studentName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {exam && (
                <button
                  type="button"
                  onClick={() => openLobby(exam.id)}
                  className="classic-btn"
                >
                  Thi lại
                </button>
              )}
              <button type="button" onClick={goDashboard} className="classic-btn-green">
                {labels.finishReview}
              </button>
            </div>
          </div>

          <div className="p-4">
            <table className="w-full text-[13px] border-collapse border border-[#cfd4da]">
              <tbody className="divide-y divide-[#dee2e6]">
                <tr>
                  <th className="w-44 bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.startedOn}
                  </th>
                  <td className="px-3 py-2 text-[#212529]">
                    {formatDateTimeVN(attempt.startedAt)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.stateLabel}
                  </th>
                  <td className="px-3 py-2 text-[#146c43] font-bold">
                    {labels.stateFinished}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.completedOn}
                  </th>
                  <td className="px-3 py-2 text-[#212529]">
                    {formatDateTimeVN(attempt.submittedAt)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.timeTaken}
                  </th>
                  <td className="px-3 py-2 text-[#212529]">
                    {formatDurationVerbose(timeUsedSeconds)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.marksLabel}
                  </th>
                  <td className="px-3 py-2 text-[#212529]">
                    {earned.toFixed(2)} / {maxPts.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f5f6f8] px-3 py-2 text-right font-bold text-[#343a40] border-r border-[#dee2e6]">
                    {labels.gradeLabel}
                  </th>
                  <td className="px-3 py-2">
                    <span
                      className={`text-[14.5px] font-bold ${
                        passed ? 'text-[#146c43]' : 'text-[#b51f1f]'
                      }`}
                    >
                      {gradeScaled.toFixed(2)} / {scale.toFixed(2)} ({percent}%)
                    </span>
                    <span
                      className={`ml-2 inline-block px-1.5 py-0.5 rounded-[2px] border text-[11.5px] font-bold ${
                        passed
                          ? 'bg-[#d4edda] text-[#146c43] border-[#a3cfbb]'
                          : 'bg-[#f8d7da] text-[#b51f1f] border-[#f1aeb5]'
                      }`}
                    >
                      {passed ? 'Đạt' : 'Chưa đạt'}
                    </span>
                  </td>
                </tr>
                {attempt.violations.length > 0 && (
                  <tr>
                    <th className="bg-[#fff3cd] px-3 py-2 text-right font-bold text-[#856404] border-r border-[#dee2e6]">
                      Nhật ký SEB
                    </th>
                    <td className="px-3 py-2 text-[#856404]">
                      Ghi nhận {attempt.violations.length} sự kiện rời cửa sổ/phím tắt trong phiên thi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {allowReview && exam ? (
          <div className="space-y-3.5">
            {orderedQuestions.map((q, idx) => (
              <section
                key={q.id}
                id={`review-q-${idx + 1}`}
                className="classic-panel p-4 scroll-mt-4"
              >
                <QuestionCard
                  question={q}
                  questionNumber={idx + 1}
                  orderedChoices={getOrderedChoices(q)}
                  answer={attempt.answers[q.id]}
                  labels={labels}
                  readOnly
                  reviewGrade={attempt.questionGrades?.[q.id]}
                  showExplanation
                />
              </section>
            ))}
          </div>
        ) : (
          <div className="classic-panel p-5 text-center text-[#596068]">
            Bài thi này đã tắt chế độ xem đáp án chi tiết sau khi nộp.
          </div>
        )}
      </div>

      <aside className="space-y-3.5 lg:sticky lg:top-4">
        {allowReview && exam && (
          <QuizNavigation
            items={navItems}
            labels={labels}
            footerActionLabel={labels.finishReview}
            onSelectTile={scrollToQuestion}
            onFooterAction={goDashboard}
          />
        )}
      </aside>
    </div>
  );
}
