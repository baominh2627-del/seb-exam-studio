import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { Question } from '../../types/exam';
import { parseBulkExamText } from '../../utils/bulkParser';
import { letterFromIndex } from '../../utils/format';

interface BulkImportModalProps {
  open: boolean;
  mode: 'append_to_exam' | 'create_new_exam';
  onClose: () => void;
  onImport: (
    questions: Question[],
    options: { replaceExisting?: boolean; examTitle?: string; subject?: string }
  ) => void;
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
Đáp án: B`;

export function BulkImportModal({
  open,
  mode,
  onClose,
  onImport,
}: BulkImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [examTitle, setExamTitle] = useState('Bài kiểm tra nhập nhanh');
  const [subject, setSubject] = useState('Cơ sở dữ liệu');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-5xl max-h-[88vh] rounded-[3px] bg-white border border-[#9aa2aa] shadow-md flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#cfd4da] bg-[#f0f2f4] shrink-0">
          <div>
            <h3 className="text-[15px] font-bold text-[#212529]">
              Nhập câu hỏi hàng loạt từ văn bản
            </h3>
            <p className="text-[12px] text-[#596068]">
              Đánh dấu đáp án đúng bằng dấu <strong>*</strong> trước đáp án, dòng <strong>Đáp án: B</strong> hoặc bảng <strong>ĐÁP ÁN:</strong> cuối đề.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[2px] text-[#596068] hover:bg-[#dce0e5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'create_new_exam' && (
          <div className="px-4 py-2.5 bg-[#f8f9fa] border-b border-[#dee2e6] grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
            <div>
              <label className="block text-[12.5px] font-bold text-[#343a40] mb-1">
                Tên bài kiểm tra mới:
              </label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="classic-input w-full"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-bold text-[#343a40] mb-1">
                Môn học:
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="classic-input w-full"
              />
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#cfd4da] overflow-hidden">
          <div className="flex flex-col p-3.5 min-h-[280px] overflow-hidden">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[13px] font-bold text-[#343a40]">Nội dung đề thô:</span>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_TEXT)}
                className="text-[12.5px] text-[#0f6cbf] hover:underline"
              >
                Chèn mẫu ví dụ
              </button>
            </div>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Câu 1: Nội dung câu hỏi...\na. Đáp án 1\n*b. Đáp án đúng\nc. Đáp án 3\nd. Đáp án 4\nGiải thích: ...`}
              className="classic-input flex-1 w-full resize-none font-mono text-[13px] leading-relaxed"
            />
          </div>

          <div className="flex flex-col p-3.5 bg-[#f8f9fa] min-h-[280px] overflow-hidden">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[13px] font-bold text-[#343a40]">Kết quả tách tự động:</span>
              <span className="text-[12.5px] font-bold text-[#146c43]">
                {parsed.questions.length} câu hỏi
              </span>
            </div>

            {parsed.warnings.length > 0 && (
              <div className="mb-2.5 rounded-[2px] border border-[#e6d18a] bg-[#fcf6dc] p-2 space-y-1 max-h-24 overflow-y-auto text-[12px] text-[#6b5308]">
                {parsed.warnings.map((w, idx) => (
                  <div key={idx}>• {w.message}</div>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {parsed.questions.length === 0 ? (
                <div className="h-full flex items-center justify-center text-[13px] text-[#6c757d] text-center px-6">
                  Dán danh sách câu hỏi ở khung bên trái để xem trước.
                </div>
              ) : (
                parsed.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-[2px] bg-white border border-[#cfd4da] p-2.5 text-[12.5px] space-y-1"
                  >
                    <div className="font-bold text-[#212529]">
                      <span className="text-[#b51f1f] mr-1">Câu {idx + 1}:</span>
                      {q.prompt}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-2">
                      {q.choices.map((c, cIdx) => (
                        <div
                          key={c.id}
                          className={`px-1.5 py-0.5 rounded-[2px] ${
                            c.isCorrect
                              ? 'bg-[#d4edda] text-[#146c43] font-bold'
                              : 'text-[#495057]'
                          }`}
                        >
                          {letterFromIndex(cIdx)}. {c.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 border-t border-[#cfd4da] bg-[#f0f2f4] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {mode === 'append_to_exam' && (
              <label className="inline-flex items-center gap-2 text-[13px] text-[#343a40] cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                />
                Thay thế toàn bộ câu hỏi hiện có của đề này
              </label>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="classic-btn">
              Hủy
            </button>
            <button
              type="button"
              disabled={parsed.questions.length === 0}
              onClick={handleConfirm}
              className="classic-btn-green"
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
