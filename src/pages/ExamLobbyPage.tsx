import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { useSessionStore } from '../stores/useSessionStore';
import type { SebMode } from '../types/exam';
import { formatCountdown } from '../utils/format';

export function ExamLobbyPage() {
  const selectedExamId = useAppStore((s) => s.selectedExamId);
  const exams = useAppStore((s) => s.exams);
  const attempts = useAppStore((s) => s.attempts);
  const appSettings = useAppStore((s) => s.appSettings);
  const goDashboard = useAppStore((s) => s.goDashboard);
  const openBuilder = useAppStore((s) => s.openBuilder);

  const startNewAttempt = useSessionStore((s) => s.startNewAttempt);
  const resumeAttempt = useSessionStore((s) => s.resumeAttempt);

  const exam = exams.find((e) => e.id === selectedExamId) ?? null;

  const [studentName, setStudentName] = useState(appSettings.defaultStudentName || 'Học sinh');
  const [mode, setMode] = useState<SebMode>(exam?.settings.seb.mode ?? 'kiosk');

  useEffect(() => {
    if (exam) {
      setMode(exam.settings.seb.mode ?? 'kiosk');
    }
  }, [exam?.id]);

  const inProgressAttempt = useMemo(
    () =>
      exam
        ? attempts.find((a) => a.examId === exam.id && a.status === 'in_progress') ?? null
        : null,
    [attempts, exam]
  );

  if (!exam) {
    return (
      <div className="p-10 text-center">
        <p className="text-[#596068] mb-3">Không tìm thấy bài thi đã chọn.</p>
        <button type="button" onClick={goDashboard} className="classic-btn-green">
          Về kho đề thi
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto w-full px-5 py-5 space-y-3.5">
      <div className="flex items-center justify-between text-[13px]">
        <button
          type="button"
          onClick={goDashboard}
          className="text-[#0f6cbf] hover:underline"
        >
          ← Quay lại danh sách đề thi
        </button>

        <button
          type="button"
          onClick={() => openBuilder(exam.id)}
          className="text-[#0f6cbf] hover:underline"
        >
          Chỉnh sửa đề thi này
        </button>
      </div>

      <section className="classic-panel overflow-hidden">
        <div className="classic-panel-header flex items-center justify-between gap-2">
          <span>Thông tin bài thi: {exam.title}</span>
          <span className="text-[12px] font-normal text-[#596068]">{exam.subject}</span>
        </div>

        <div className="p-5 space-y-4">
          {exam.description && (
            <p className="text-[13.5px] text-[#343a40] leading-relaxed bg-[#f8f9fa] border border-[#dee2e6] p-3 rounded-[2px]">
              {exam.description}
            </p>
          )}

          {/* Classic Moodle summary table */}
          <table className="w-full text-[13.5px] border-collapse border border-[#cfd4da]">
            <tbody className="divide-y divide-[#dee2e6]">
              <tr>
                <th className="w-48 bg-[#f5f6f8] px-3 py-2 text-left font-bold text-[#343a40] border-r border-[#dee2e6]">
                  Số câu hỏi
                </th>
                <td className="px-3 py-2">{exam.questions.length} câu</td>
              </tr>
              <tr>
                <th className="bg-[#f5f6f8] px-3 py-2 text-left font-bold text-[#343a40] border-r border-[#dee2e6]">
                  Thời gian làm bài
                </th>
                <td className="px-3 py-2">{exam.settings.durationMinutes} phút</td>
              </tr>
              <tr>
                <th className="bg-[#f5f6f8] px-3 py-2 text-left font-bold text-[#343a40] border-r border-[#dee2e6]">
                  Thang điểm / Điểm đạt
                </th>
                <td className="px-3 py-2">
                  {exam.settings.gradeScale} / {exam.settings.passScore}
                </td>
              </tr>
              <tr>
                <th className="bg-[#f5f6f8] px-3 py-2 text-left font-bold text-[#343a40] border-r border-[#dee2e6]">
                  Trộn đề / đáp án
                </th>
                <td className="px-3 py-2">
                  {exam.settings.shuffleQuestions || exam.settings.shuffleChoices
                    ? 'Có trộn thứ tự'
                    : 'Giữ nguyên thứ tự gốc'}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Student name & Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                Họ tên thí sinh:
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Nhập họ tên..."
                className="classic-input w-full"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                Chế độ làm bài:
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as SebMode)}
                className="classic-input w-full"
              >
                <option value="kiosk">Toàn màn hình chuẩn SEB (Mặc định)</option>
                <option value="windowed">Toàn màn hình luyện tập</option>
              </select>
            </div>
          </div>

          {/* Unfinished attempt banner */}
          {inProgressAttempt && (
            <div className="rounded-[2px] bg-[#e7f3f5] border border-[#b5d4dc] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[13px] text-[#1f3b44]">
                <div className="font-bold">
                  Đang có bài làm dở của "{inProgressAttempt.studentName}"
                </div>
                <div className="mt-0.5">
                  Thời gian còn lại:{' '}
                  <strong>{formatCountdown(inProgressAttempt.remainingSeconds)}</strong> • Đã trả lời{' '}
                  <strong>{Object.keys(inProgressAttempt.answers).length}</strong> câu
                </div>
              </div>
              <button
                type="button"
                onClick={() => void resumeAttempt(exam, inProgressAttempt, mode)}
                className="classic-btn-blue"
              >
                Tiếp tục làm bài
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-[#e5e7eb] flex justify-center">
            <button
              type="button"
              disabled={exam.questions.length === 0}
              onClick={() => void startNewAttempt(exam, studentName, mode)}
              className="classic-btn-green px-6 py-2 text-[14.5px]"
            >
              Attempt quiz now (Bắt đầu làm bài)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
