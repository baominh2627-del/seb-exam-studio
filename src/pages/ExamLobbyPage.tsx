import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Edit3,
  FileQuestion,
  KeyRound,
  Play,
  RotateCcw,
  Shield,
  Shuffle,
  User,
} from 'lucide-react';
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
        <p className="text-[#6b7280] mb-4">Không tìm thấy bài thi đã chọn.</p>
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

  return (
    <div className="max-w-3xl mx-auto w-full px-6 py-7 space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goDashboard}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#4b5563] hover:text-[#1f2937]"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại kho đề thi
        </button>

        <button
          type="button"
          onClick={() => openBuilder(exam.id)}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#2563eb] hover:underline"
        >
          <Edit3 className="w-4 h-4" />
          Chỉnh sửa đề này
        </button>
      </div>

      <section className="bg-white border border-[#e5e7eb] rounded-xl p-6 shadow-sm space-y-5">
        <div className="border-b border-[#e5e7eb] pb-4">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#eef4f9] text-[#1d4ed8] mb-2">
            {exam.subject}
          </span>
          <h1 className="text-[23px] font-bold text-[#1f2937]">Bài thi: {exam.title}</h1>
          {exam.description && (
            <p className="mt-2 text-[14px] text-[#4b5563] leading-relaxed">{exam.description}</p>
          )}
        </div>

        {/* Exam Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg bg-[#f8f9fa] border border-[#e5e7eb] p-3">
            <div className="text-[12px] text-[#6b7280] flex items-center gap-1">
              <FileQuestion className="w-3.5 h-3.5" /> Số câu hỏi
            </div>
            <div className="text-[17px] font-bold text-[#1f2937] mt-0.5">
              {exam.questions.length} câu
            </div>
          </div>

          <div className="rounded-lg bg-[#f8f9fa] border border-[#e5e7eb] p-3">
            <div className="text-[12px] text-[#6b7280] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Thời gian
            </div>
            <div className="text-[17px] font-bold text-[#1f2937] mt-0.5">
              {exam.settings.durationMinutes} phút
            </div>
          </div>

          <div className="rounded-lg bg-[#f8f9fa] border border-[#e5e7eb] p-3">
            <div className="text-[12px] text-[#6b7280]">Thang điểm / Đạt</div>
            <div className="text-[17px] font-bold text-[#1f2937] mt-0.5">
              {exam.settings.gradeScale} / {exam.settings.passScore}
            </div>
          </div>

          <div className="rounded-lg bg-[#f8f9fa] border border-[#e5e7eb] p-3">
            <div className="text-[12px] text-[#6b7280] flex items-center gap-1">
              <Shuffle className="w-3.5 h-3.5" /> Trộn đề
            </div>
            <div className="text-[14px] font-semibold text-[#1f2937] mt-1">
              {exam.settings.shuffleQuestions || exam.settings.shuffleChoices ? 'Có trộn' : 'Giữ nguyên'}
            </div>
          </div>
        </div>

        {/* Student Name */}
        <div>
          <label className="block text-[13.5px] font-semibold text-[#374151] mb-1.5 flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#6b7280]" />
            Tên thí sinh / Học sinh
          </label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Nhập họ và tên thí sinh..."
            className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
          />
        </div>

        {/* SEB Mode Selector */}
        <div>
          <label className="block text-[13.5px] font-semibold text-[#374151] mb-2 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#b91c1c]" />
            Chọn chế độ Safe Exam Browser
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('kiosk')}
              className={`text-left p-3.5 rounded-lg border transition-all ${
                mode === 'kiosk'
                  ? 'border-[#1b8a5a] bg-[#ecfdf5] ring-1 ring-[#1b8a5a]'
                  : 'border-[#e5e7eb] hover:bg-[#f9fafb]'
              }`}
            >
              <div className="font-semibold text-[14px] text-[#15803d]">
                Toàn màn hình chuẩn SEB (Khuyên dùng)
              </div>
              <p className="text-[12.5px] text-[#6b7280] mt-1">
                Phủ kín toàn màn hình che thanh Taskbar Windows, chặn Alt+F4 & thoát bằng nút nguồn tròn (mật khẩu thoát).
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('windowed')}
              className={`text-left p-3.5 rounded-lg border transition-all ${
                mode === 'windowed'
                  ? 'border-[#2563eb] bg-[#eef4f9] ring-1 ring-[#2563eb]'
                  : 'border-[#e5e7eb] hover:bg-[#f9fafb]'
              }`}
            >
              <div className="font-semibold text-[14px] text-[#1f2937]">
                Toàn màn hình luyện tập (Không khóa mật khẩu)
              </div>
              <p className="text-[12.5px] text-[#6b7280] mt-1">
                Vẫn phủ toàn màn hình và chặn copy/DevTools, nhưng thoát nhanh không cần nhập mật khẩu.
              </p>
            </button>
          </div>

          {mode === 'kiosk' && (
            <div className="mt-2.5 rounded-lg bg-[#fffbeb] border border-[#fde68a] px-3.5 py-2.5 text-[12.5px] text-[#92400e] flex items-center gap-2">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>
                Mật khẩu thoát Kiosk của đề này là:{' '}
                <strong className="font-mono text-[13.5px]">{exam.settings.seb.quitPassword || '1234'}</strong>{' '}
                (Bấm nút thoát ở góc dưới phải hoặc nhấn <kbd className="px-1 bg-white border rounded">Ctrl+Shift+Q</kbd>).
              </span>
            </div>
          )}
        </div>

        {/* Resume Banner if unfinished attempt exists */}
        {inProgressAttempt && (
          <div className="rounded-lg bg-[#eef4f9] border border-[#bfdbfe] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-[14px] text-[#1e3a8a]">
                Phát hiện bài làm đang dang dở của "{inProgressAttempt.studentName}"
              </div>
              <div className="text-[13px] text-[#1e40af] mt-0.5">
                Thời gian còn lại: <strong>{formatCountdown(inProgressAttempt.remainingSeconds)}</strong> • Đã trả lời{' '}
                <strong>{Object.keys(inProgressAttempt.answers).length}</strong> câu
              </div>
            </div>
            <button
              type="button"
              onClick={() => void resumeAttempt(exam, inProgressAttempt, mode)}
              className="px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Tiếp tục làm bài
            </button>
          </div>
        )}

        {/* Primary Start Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            disabled={exam.questions.length === 0}
            onClick={() => void startNewAttempt(exam, studentName, mode)}
            className="px-6 py-3 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] disabled:opacity-45 text-white text-[15.5px] font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-white" />
            Bắt đầu làm bài (Attempt quiz now)
          </button>
        </div>
      </section>
    </div>
  );
}
