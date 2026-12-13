import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Sparkles, X } from 'lucide-react';
import type { Question } from '../../types/exam';
import { parseBulkExamText } from '../../utils/bulkParser';
import { letterFromIndex } from '../../utils/format';

interface BulkImportModalProps {
  open: boolean;
  mode: 'append_to_exam' | 'create_new_exam';
  onClose: () => void;
  onImport: (questions: Question[], options: { replaceExisting?: boolean; examTitle?: string; subject?: string }) => void;
}

const SAMPLE_TEXT = `Câu 1: Cho R(A, B, C, D) đã đạt 1NF và F = {AB → C; C → B; AB → D}. Dạng chuẩn cao nhất của R là gì?
a. 2NF
*b. 3NF
c. 1NF
d. BCNF
Giải thích: Khóa ứng viên là AB và AC. B là thuộc tính khóa nên C → B vẫn thỏa 3NF nhưng vi phạm BCNF.

Câu 2: Trong SQL, mệnh đề nào lọc nhóm sau khi thực hiện GROUP BY?
A. WHERE
B. HAVING
C. ORDER BY
D. DISTINCT
Đáp án: B

Câu 3: Phương trình trạng thái khí lý tưởng là $pV = nRT$. Giá trị hằng số $R$ xấp xỉ bằng bao nhiêu?
A. 8,31 J/(mol.K)   B. 9,81 m/s^2   C. 3,14   D. 6,02
Đáp án: A`;

export function BulkImportModal({
  open,
  mode,
  onClose,
  onImport,
}: BulkImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [examTitle, setExamTitle] = useState('Bài kiểm tra nhập nhanh');
  const [subject, setSubject] = useState('Tổng hợp');
  const [replaceExisting, setReplaceExisting] = useState(false);

  const parsed = useMemo(() => parseBulkExamText(rawText), [rawText]);

  if (!open) return null;

  const handleConfirm = () => {
    if (parsed.questions.length === 0) return;
    onImport(parsed.questions, {
      replaceExisting,
      examTitle: examTitle.trim() || 'Bài kiểm tra nhập nhanh',
      subject: subject.trim() || 'Tổng hợp',
    });
    setRawText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-5xl max-h-[90vh] rounded-xl bg-white shadow-2xl border border-[#e5e7eb] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e5e7eb] bg-[#f8f9fa] shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1b8a5a]" />
            <div>
              <h3 className="text-[16px] font-bold text-[#1f2937]">
                Nhập đề nhanh hàng loạt (Từ Word / TXT / AI)
              </h3>
              <p className="text-[12.5px] text-[#6b7280]">
                Hỗ trợ đánh dấu đáp án đúng bằng dấu <code className="px-1 bg-[#e5e7eb] rounded">*</code>, dòng <code className="px-1 bg-[#e5e7eb] rounded">Đáp án: B</code> hoặc bảng đáp án cuối đề.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-[#6b7280] hover:bg-[#e5e7eb]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Title fields when creating new exam */}
        {mode === 'create_new_exam' && (
          <div className="px-5 py-3 bg-[#f9fafb] border-b border-[#e5e7eb] grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
            <div>
              <label className="block text-[12.5px] font-medium text-[#374151] mb-1">
                Tên bài kiểm tra mới
              </label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-1.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#374151] mb-1">
                Môn học
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-1.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
              />
            </div>
          </div>
        )}

        {/* Body Split Pane */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#e5e7eb] overflow-hidden">
          {/* Left: Raw text editor */}
          <div className="flex flex-col p-4 min-h-[300px] overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] font-semibold text-[#374151] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#6b7280]" />
                Dán nội dung câu hỏi vào đây
              </span>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_TEXT)}
                className="text-[12.5px] text-[#2563eb] hover:underline font-medium"
              >
                Chèn mẫu ví dụ
              </button>
            </div>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Câu 1: Nội dung câu hỏi...\na. Đáp án 1\n*b. Đáp án đúng (thêm dấu * phía trước)\nc. Đáp án 3\nd. Đáp án 4\nGiải thích: ...`}
              className="flex-1 w-full resize-none rounded-lg border border-[#d1d5db] p-3 text-[13.5px] font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
            />
          </div>

          {/* Right: Live Parse Preview */}
          <div className="flex flex-col p-4 bg-[#f8fafc] min-h-[300px] overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] font-semibold text-[#374151]">
                Xem trước tự động phân tích
              </span>
              <span className="text-[12.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#dcfce7] text-[#15803d]">
                {parsed.questions.length} câu hỏi
              </span>
            </div>

            {parsed.warnings.length > 0 && (
              <div className="mb-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-2.5 space-y-1 max-h-28 overflow-y-auto">
                {parsed.warnings.map((w, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-[12px] text-[#92400e]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w.message}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {parsed.questions.length === 0 ? (
                <div className="h-full flex items-center justify-center text-[13.5px] text-[#9ca3af] text-center px-6">
                  Dán danh sách câu hỏi ở khung bên trái để xem trước kết quả phân tích tự động.
                </div>
              ) : (
                parsed.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-lg bg-white border border-[#e5e7eb] p-3 text-[13px] space-y-1.5"
                  >
                    <div className="font-semibold text-[#1f2937]">
                      <span className="text-[#b91c1c] mr-1.5">Câu {idx + 1}:</span>
                      {q.prompt}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-2">
                      {q.choices.map((c, cIdx) => (
                        <div
                          key={c.id}
                          className={`px-2 py-0.5 rounded flex items-center gap-1.5 ${
                            c.isCorrect
                              ? 'bg-[#dcfce7] text-[#15803d] font-medium'
                              : 'text-[#4b5563]'
                          }`}
                        >
                          {c.isCorrect && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                          <span>
                            {letterFromIndex(cIdx)}. {c.text}
                          </span>
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <div className="text-[12px] text-[#6b7280] italic pt-1 border-t border-[#f3f4f6]">
                        Giải thích: {q.explanation}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#e5e7eb] bg-[#f8f9fa] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {mode === 'append_to_exam' && (
              <label className="inline-flex items-center gap-2 text-[13.5px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="rounded border-[#9ca3af] accent-[#1b8a5a]"
                />
                Thay thế toàn bộ câu hỏi hiện có của đề này
              </label>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#d1d5db] bg-white text-[14px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={parsed.questions.length === 0}
              onClick={handleConfirm}
              className="px-5 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[14px] font-semibold"
            >
              {mode === 'create_new_exam'
                ? `Tạo đề với ${parsed.questions.length} câu`
                : `Thêm ${parsed.questions.length} câu vào đề`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
