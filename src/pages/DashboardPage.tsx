import { useMemo, useState } from 'react';
import {
  Clock,
  Copy,
  Download,
  Edit3,
  FileQuestion,
  History,
  Play,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { DEFAULT_EXAM_SETTINGS, type Exam, type Question } from '../types/exam';
import { getSebClient } from '../utils/sebClient';
import { generateId } from '../utils/format';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { BulkImportModal } from '../components/builder/BulkImportModal';

export function DashboardPage() {
  const exams = useAppStore((s) => s.exams);
  const attempts = useAppStore((s) => s.attempts);
  const appSettings = useAppStore((s) => s.appSettings);
  const createBlankExamAndEdit = useAppStore((s) => s.createBlankExamAndEdit);
  const openBuilder = useAppStore((s) => s.openBuilder);
  const openLobby = useAppStore((s) => s.openLobby);
  const openHistory = useAppStore((s) => s.openHistory);
  const duplicateExam = useAppStore((s) => s.duplicateExam);
  const deleteExam = useAppStore((s) => s.deleteExam);
  const saveExam = useAppStore((s) => s.saveExam);
  const refreshExams = useAppStore((s) => s.refreshExams);
  const showToast = useAppStore((s) => s.showToast);

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [quickBulkOpen, setQuickBulkOpen] = useState(false);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.subject) set.add(e.subject);
    });
    return Array.from(set);
  }, [exams]);

  const filteredExams = useMemo(() => {
    return exams.filter((e) => {
      if (subjectFilter !== 'ALL' && e.subject !== subjectFilter) return false;
      if (!search.trim()) return true;
      const needle = search.toLowerCase();
      return (
        e.title.toLowerCase().includes(needle) ||
        e.subject.toLowerCase().includes(needle) ||
        e.description.toLowerCase().includes(needle)
      );
    });
  }, [exams, search, subjectFilter]);

  const handleExport = async (examId: string) => {
    const res = await getSebClient().exportExamToFile(examId);
    if (!res.canceled && res.filePath) {
      showToast(`Đã xuất file đề thi thành công!`, 'success');
    }
  };

  const handleImportFile = async () => {
    const res = await getSebClient().importExamFromFile();
    if (res.canceled) return;
    if (res.error) {
      showToast(`Lỗi nhập đề: ${res.error}`, 'error');
      return;
    }
    if (res.exam) {
      await refreshExams();
      showToast(`Đã nhập bài kiểm tra "${res.exam.title}" (${res.exam.questions.length} câu).`, 'success');
    }
  };

  const handleQuickCreateFromBulk = async (
    questions: Question[],
    options: { examTitle?: string; subject?: string }
  ) => {
    const now = new Date().toISOString();
    const newExam: Exam = {
      id: generateId('exam'),
      title: options.examTitle || 'Bài kiểm tra nhập nhanh',
      subject: options.subject || 'Tổng hợp',
      description: `Tạo nhanh từ văn bản (${questions.length} câu hỏi).`,
      createdAt: now,
      updatedAt: now,
      settings: {
        ...DEFAULT_EXAM_SETTINGS,
        seb: {
          ...DEFAULT_EXAM_SETTINGS.seb,
          quitPassword: appSettings.defaultQuitPassword || '1234',
        },
      },
      questions,
    };
    const saved = await saveExam(newExam);
    showToast(`Đã tạo đề "${saved.title}" với ${saved.questions.length} câu hỏi!`, 'success');
    openBuilder(saved.id);
  };

  return (
    <div className="max-w-[1380px] mx-auto w-full px-6 py-6 space-y-5">
      {/* Hero Action Toolbar */}
      <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[21px] font-bold text-[#1f2937]">
            Kho bài kiểm tra & Phòng thi mô phỏng SEB
          </h1>
          <p className="text-[13.5px] text-[#6b7280] mt-1">
            Tự tạo đề thi, dán câu hỏi hàng loạt từ Word/AI và vào thi trực tiếp với giao diện Safe Exam Browser chuẩn Moodle.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleImportFile()}
            className="px-3.5 py-2.5 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[13.5px] font-medium text-[#374151] inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            Nhập file .sebexam
          </button>

          <button
            type="button"
            onClick={() => setQuickBulkOpen(true)}
            className="px-3.5 py-2.5 rounded-lg border border-[#1b8a5a] bg-[#ecfdf5] hover:bg-[#d1fae5] text-[13.5px] font-semibold text-[#15803d] inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Nhập đề nhanh từ Text/AI
          </button>

          <button
            type="button"
            onClick={() => void createBlankExamAndEdit()}
            className="px-4 py-2.5 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Tạo bài kiểm tra mới
          </button>
        </div>
      </section>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên bài thi, môn học..."
            className="w-full rounded-lg border border-[#d1d5db] bg-white pl-9 pr-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubjectFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
              subjectFilter === 'ALL'
                ? 'bg-[#1f2937] text-white border-[#1f2937]'
                : 'bg-white text-[#4b5563] border-[#d1d5db] hover:bg-[#f3f4f6]'
            }`}
          >
            Tất cả ({exams.length})
          </button>
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                subjectFilter === sub
                  ? 'bg-[#1f2937] text-white border-[#1f2937]'
                  : 'bg-white text-[#4b5563] border-[#d1d5db] hover:bg-[#f3f4f6]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Exam Cards Grid */}
      {filteredExams.length === 0 ? (
        <div className="bg-white border border-dashed border-[#cbd5e1] rounded-[10px] p-12 text-center space-y-3">
          <p className="text-[15px] text-[#6b7280]">Chưa có bài kiểm tra nào phù hợp.</p>
          <button
            type="button"
            onClick={() => void createBlankExamAndEdit()}
            className="px-4 py-2 rounded-lg bg-[#1b8a5a] text-white text-[14px] font-semibold"
          >
            + Tạo bài kiểm tra đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
          {filteredExams.map((exam) => {
            const examAttempts = attempts.filter((a) => a.examId === exam.id);
            const submittedAttempts = examAttempts.filter((a) => a.status === 'submitted');
            const inProgressAttempt = examAttempts.find((a) => a.status === 'in_progress');
            const bestGrade = submittedAttempts.reduce<number | null>(
              (best, cur) =>
                cur.gradeScaled !== undefined && (best === null || cur.gradeScaled > best)
                  ? cur.gradeScaled
                  : best,
              null
            );

            return (
              <article
                key={exam.id}
                className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#eef4f9] text-[#1d4ed8]">
                      {exam.subject || 'Tổng hợp'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] font-medium ${
                        exam.settings.seb.mode === 'kiosk'
                          ? 'bg-[#fef2f2] text-[#b91c1c]'
                          : 'bg-[#f3f4f6] text-[#4b5563]'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      {exam.settings.seb.mode === 'kiosk' ? 'SEB Kiosk' : 'SEB Cửa sổ'}
                    </span>
                  </div>

                  <h2 className="text-[17px] font-bold text-[#1f2937] leading-snug">
                    {exam.title}
                  </h2>

                  {exam.description && (
                    <p className="text-[13px] text-[#6b7280] line-clamp-2 leading-relaxed">
                      {exam.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#4b5563] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <FileQuestion className="w-4 h-4 text-[#6b7280]" />
                      <strong>{exam.questions.length}</strong> câu
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-4 h-4 text-[#6b7280]" />
                      <strong>{exam.settings.durationMinutes}</strong> phút
                    </span>
                    {bestGrade !== null && (
                      <span className="text-[#15803d] font-medium">
                        Cao nhất: {bestGrade.toFixed(2)}/{exam.settings.gradeScale}
                      </span>
                    )}
                  </div>

                  {inProgressAttempt && (
                    <div className="text-[12px] px-2.5 py-1 rounded bg-[#fffbeb] border border-[#fde68a] text-[#92400e]">
                      Đang có 1 bài làm dở chưa nộp
                    </div>
                  )}
                </div>

                {/* Card Action Bar */}
                <div className="pt-3 border-t border-[#f3f4f6] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openLobby(exam.id)}
                      className="px-3.5 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                      Vào thi (SEB)
                    </button>

                    <button
                      type="button"
                      onClick={() => openBuilder(exam.id)}
                      className="px-3 py-2 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[13px] font-medium text-[#374151] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5 shrink-0" />
                      Sửa đề
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => openHistory(exam.id)}
                      title={`Lịch sử làm bài (${examAttempts.length})`}
                      className="p-2 rounded-lg text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1f2937]"
                    >
                      <History className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void duplicateExam(exam.id)}
                      title="Nhân bản đề"
                      className="p-2 rounded-lg text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1f2937]"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExport(exam.id)}
                      title="Xuất file .sebexam.json"
                      className="p-2 rounded-lg text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1f2937]"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exam)}
                      title="Xóa bài kiểm tra"
                      className="p-2 rounded-lg text-[#6b7280] hover:bg-[#fee2e2] hover:text-[#dc2626]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xóa bài kiểm tra?"
        description={`Bạn có chắc muốn xóa bài kiểm tra "${deleteTarget?.title}"? Thao tác này không thể hoàn tác.`}
        confirmLabel="Xóa đề thi"
        danger
        onConfirm={() => {
          if (deleteTarget) {
            void deleteExam(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <BulkImportModal
        open={quickBulkOpen}
        mode="create_new_exam"
        onClose={() => setQuickBulkOpen(false)}
        onImport={(qs, opts) => void handleQuickCreateFromBulk(qs, opts)}
      />
    </div>
  );
}
