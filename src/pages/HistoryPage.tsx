import { useMemo } from 'react';
import { AlertTriangle, Eye, RotateCcw, Trash2 } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { useSessionStore } from '../stores/useSessionStore';
import { formatCountdown, formatDateTimeVN } from '../utils/format';

export function HistoryPage() {
  const attempts = useAppStore((s) => s.attempts);
  const exams = useAppStore((s) => s.exams);
  const historyFilterExamId = useAppStore((s) => s.historyFilterExamId);
  const openHistory = useAppStore((s) => s.openHistory);
  const openReview = useAppStore((s) => s.openReview);
  const deleteAttempt = useAppStore((s) => s.deleteAttempt);

  const resumeAttempt = useSessionStore((s) => s.resumeAttempt);

  const filtered = useMemo(() => {
    if (!historyFilterExamId) return attempts;
    return attempts.filter((a) => a.examId === historyFilterExamId);
  }, [attempts, historyFilterExamId]);

  return (
    <div className="max-w-[1380px] mx-auto w-full px-6 py-6 space-y-5">
      <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1f2937]">Lịch sử làm bài & Kết quả</h1>
          <p className="text-[13.5px] text-[#6b7280] mt-0.5">
            Xem lại điểm số, đáp án chi tiết, thời gian thực hiện và nhật ký bảo mật SEB.
          </p>
        </div>

        <select
          value={historyFilterExamId ?? 'ALL'}
          onChange={(e) => openHistory(e.target.value === 'ALL' ? null : e.target.value)}
          className="rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[13.5px]"
        >
          <option value="ALL">Tất cả bài kiểm tra ({attempts.length})</option>
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[10px] shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-[#6b7280] text-[14.5px]">
            Chưa có lượt làm bài nào được ghi nhận.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-[#f8f9fa] border-b border-[#e5e7eb] text-[#374151]">
                  <th className="py-3 px-4 font-semibold">Bài kiểm tra</th>
                  <th className="py-3 px-4 font-semibold">Thí sinh</th>
                  <th className="py-3 px-4 font-semibold">Thời gian bắt đầu</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái</th>
                  <th className="py-3 px-4 font-semibold">Điểm số</th>
                  <th className="py-3 px-4 font-semibold">Cảnh báo SEB</th>
                  <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {filtered.map((att) => {
                  const parentExam = exams.find((e) => e.id === att.examId);
                  return (
                    <tr key={att.id} className="hover:bg-[#f9fafb]">
                      <td className="py-3 px-4 font-semibold text-[#1f2937]">
                        {att.examTitleSnapshot}
                      </td>
                      <td className="py-3 px-4 text-[#4b5563]">{att.studentName}</td>
                      <td className="py-3 px-4 text-[#6b7280] tabular-nums">
                        {formatDateTimeVN(att.startedAt)}
                      </td>
                      <td className="py-3 px-4">
                        {att.status === 'submitted' ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[12px] font-medium bg-[#dcfce7] text-[#15803d]">
                            Đã nộp
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[12px] font-medium bg-[#fef3c7] text-[#92400e]">
                            Đang làm ({formatCountdown(att.remainingSeconds)})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#1f2937] tabular-nums">
                        {att.status === 'submitted' && att.gradeScaled !== undefined
                          ? `${att.gradeScaled.toFixed(2)} / ${parentExam?.settings.gradeScale ?? 10}`
                          : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {att.violations.length > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[#b45309] font-medium">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {att.violations.length}
                          </span>
                        ) : (
                          <span className="text-[#15803d]">0</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {att.status === 'submitted' ? (
                          <button
                            type="button"
                            onClick={() => openReview(att.id)}
                            className="px-3 py-1.5 rounded-md bg-[#eef4f9] hover:bg-[#dbeafe] text-[#1d4ed8] font-medium inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Xem lại
                          </button>
                        ) : parentExam ? (
                          <button
                            type="button"
                            onClick={() => void resumeAttempt(parentExam, att)}
                            className="px-3 py-1.5 rounded-md bg-[#1b8a5a] hover:bg-[#157347] text-white font-medium inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Làm tiếp
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => void deleteAttempt(att.id)}
                          title="Xóa lượt làm bài"
                          className="p-1.5 rounded-md text-[#6b7280] hover:bg-[#fee2e2] hover:text-[#dc2626] align-middle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
