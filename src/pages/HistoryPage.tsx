import { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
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
    <div className="max-w-[1340px] mx-auto w-full px-5 py-4">
      <section className="classic-panel overflow-hidden">
        <div className="classic-panel-header flex flex-wrap items-center justify-between gap-2">
          <span>Lịch sử các lượt làm bài ({filtered.length})</span>
          <select
            value={historyFilterExamId ?? 'ALL'}
            onChange={(e) => openHistory(e.target.value === 'ALL' ? null : e.target.value)}
            className="classic-input py-1 font-normal"
          >
            <option value="ALL">Tất cả bài kiểm tra ({attempts.length})</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[#596068] text-[13.5px]">
            Chưa có lượt làm bài nào được ghi nhận.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#f5f6f8] border-b border-[#cfd4da] text-[#212529]">
                  <th className="py-2 px-3.5 font-bold border-r border-[#dee2e6]">Bài kiểm tra</th>
                  <th className="py-2 px-3.5 font-bold border-r border-[#dee2e6]">Thí sinh</th>
                  <th className="py-2 px-3.5 font-bold border-r border-[#dee2e6]">Bắt đầu lúc</th>
                  <th className="py-2 px-3.5 font-bold border-r border-[#dee2e6]">Trạng thái</th>
                  <th className="py-2 px-3.5 font-bold border-r border-[#dee2e6]">Điểm số</th>
                  <th className="py-2 px-3.5 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dee2e6]">
                {filtered.map((att) => {
                  const parentExam = exams.find((e) => e.id === att.examId);
                  return (
                    <tr key={att.id} className="even:bg-[#f8f9fa] hover:bg-[#eef4f6]">
                      <td className="py-2 px-3.5 font-bold text-[#212529] border-r border-[#dee2e6]">
                        {att.examTitleSnapshot}
                      </td>
                      <td className="py-2 px-3.5 text-[#343a40] border-r border-[#dee2e6]">
                        {att.studentName}
                      </td>
                      <td className="py-2 px-3.5 text-[#596068] tabular-nums border-r border-[#dee2e6]">
                        {formatDateTimeVN(att.startedAt)}
                      </td>
                      <td className="py-2 px-3.5 border-r border-[#dee2e6]">
                        {att.status === 'submitted' ? (
                          <span className="text-[#146c43] font-bold">Đã nộp</span>
                        ) : (
                          <span className="text-[#996500] font-bold">
                            Đang làm ({formatCountdown(att.remainingSeconds)})
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3.5 font-bold text-[#212529] tabular-nums border-r border-[#dee2e6]">
                        {att.status === 'submitted' && att.gradeScaled !== undefined
                          ? `${att.gradeScaled.toFixed(2)} / ${parentExam?.settings.gradeScale ?? 10}`
                          : '—'}
                      </td>
                      <td className="py-2 px-3.5 text-right space-x-2 whitespace-nowrap">
                        {att.status === 'submitted' ? (
                          <button
                            type="button"
                            onClick={() => openReview(att.id)}
                            className="text-[#0f6cbf] hover:underline font-bold"
                          >
                            Xem lại bài
                          </button>
                        ) : parentExam ? (
                          <button
                            type="button"
                            onClick={() => void resumeAttempt(parentExam, att)}
                            className="text-[#146c43] hover:underline font-bold"
                          >
                            Làm tiếp
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => void deleteAttempt(att.id)}
                          title="Xóa lượt làm bài"
                          className="p-1 rounded-[2px] text-[#6c757d] hover:bg-[#f8d7da] hover:text-[#b51f1f] align-middle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
