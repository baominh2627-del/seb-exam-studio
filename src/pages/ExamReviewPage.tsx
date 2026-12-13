import { useMemo } from 'react';
import { AlertTriangle, Award, RotateCcw, ArrowLeft } from 'lucide-react';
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
        <p className="text-[#6b7280] mb-4">Không tìm thấy kết quả lượt thi này.</p>
        <button
          type="button"
          onClick={goDashboard}
          className="px-4 py-2 rounded-lg bg-[#1b8a5a] text-white font-medium"
        >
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
    <div className="max-w-[1380px] mx-auto w-full px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_276px] gap-5 items-start">
      <div className="space-y-5">
        {/* Moodle Review Summary Table */}
        <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e5e7eb]">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center ${
                  passed
                    ? 'bg-[#dcfce7] text-[#15803d]'
                    : 'bg-[#fee2e2] text-[#b91c1c]'
                }`}
              >
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-[19px] font-bold text-[#1f2937]">
                  Kết quả bài thi: {attempt.examTitleSnapshot}
                </h1>
                <p className="text-[13.5px] text-[#6b7280]">
                  Thí sinh: <strong className="text-[#1f2937]">{attempt.studentName}</strong> • Chế độ:{' '}
                  {attempt.sebModeUsed === 'kiosk' ? 'SEB Kiosk' : 'SEB Cửa sổ'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {exam && (
                <button
                  type="button"
                  onClick={() => openLobby(exam.id)}
                  className="px-3.5 py-2 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[13.5px] font-medium text-[#374151] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Thi lại
                </button>
              )}
              <button
                type="button"
                onClick={goDashboard}
                className="px-4 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                {labels.finishReview}
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-[#e5e7eb]">
            <table className="w-full text-[13.5px] border-collapse">
              <tbody className="divide-y divide-[#e5e7eb]">
                <tr>
                  <th className="w-48 bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.startedOn}
                  </th>
                  <td className="px-4 py-2.5 text-[#1f2937]">
                    {formatDateTimeVN(attempt.startedAt)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.stateLabel}
                  </th>
                  <td className="px-4 py-2.5 text-[#15803d] font-medium">
                    {labels.stateFinished}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.completedOn}
                  </th>
                  <td className="px-4 py-2.5 text-[#1f2937]">
                    {formatDateTimeVN(attempt.submittedAt)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.timeTaken}
                  </th>
                  <td className="px-4 py-2.5 text-[#1f2937]">
                    {formatDurationVerbose(timeUsedSeconds)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.marksLabel}
                  </th>
                  <td className="px-4 py-2.5 font-medium text-[#1f2937]">
                    {earned.toFixed(2)} / {maxPts.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8f9fa] px-4 py-2.5 text-right font-semibold text-[#374151]">
                    {labels.gradeLabel}
                  </th>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-[15px] font-bold ${
                        passed ? 'text-[#15803d]' : 'text-[#b91c1c]'
                      }`}
                    >
                      {gradeScaled.toFixed(2)} / {scale.toFixed(2)} ({percent}%)
                    </span>
                    <span
                      className={`ml-2.5 inline-block px-2 py-0.5 rounded-full text-[12px] font-semibold ${
                        passed
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#fee2e2] text-[#b91c1c]'
                      }`}
                    >
                      {passed ? 'Đạt' : 'Chưa đạt'}
                    </span>
                  </td>
                </tr>
                {attempt.violations.length > 0 && (
                  <tr>
                    <th className="bg-[#fef3c7] px-4 py-2.5 text-right font-semibold text-[#92400e]">
                      Cảnh báo SEB
                    </th>
                    <td className="px-4 py-2.5 text-[#92400e]">
                      <div className="flex items-center gap-1.5 font-medium">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Ghi nhận {attempt.violations.length} sự kiện bảo mật trong giờ thi</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detailed Question Review */}
        {allowReview && exam ? (
          <div className="space-y-4">
            {orderedQuestions.map((q, idx) => (
              <section
                key={q.id}
                id={`review-q-${idx + 1}`}
                className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm scroll-mt-4"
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
          <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-6 text-center text-[#6b7280]">
            Bài thi này đã tắt chế độ xem đáp án chi tiết sau khi nộp.
          </div>
        )}
      </div>

      {/* Right Sidebar Navigation */}
      <aside className="space-y-4 lg:sticky lg:top-5">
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
