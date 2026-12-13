import { useMemo, useState } from 'react';
import { Copy, Download, Edit3, History, Play, Plus, Search, Trash2, Upload, FileText } from 'lucide-react';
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
      showToast('Đã xuất file đề thi thành công!', 'success');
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
    <div className="max-w-[1340px] mx-auto w-full px-5 py-4 space-y-4">
      {/* Classic Toolbar Panel */}
      <section className="classic-panel overflow-hidden">
        <div className="classic-panel-header flex flex-wrap items-center justify-between gap-2">
          <span>Danh sách bài kiểm tra ({exams.length} đề)</span>
          <div className="flex flex-wrap items-center gap-2 font-normal">
            <button
              type="button"
              onClick={() => void handleImportFile()}
              className="classic-btn text-[13px]"
            >
              <Upload className="w-3.5 h-3.5" />
              Nhập file .sebexam
            </button>

            <button
              type="button"
              onClick={() => setQuickBulkOpen(true)}
              className="classic-btn text-[13px]"
            >
              <FileText className="w-3.5 h-3.5" />
              Nhập đề từ văn bản
            </button>

            <button
              type="button"
              onClick={() => void createBlankExamAndEdit()}
              className="classic-btn-green text-[13px] py-1.5 px-3"
            >
              <Plus className="w-3.5 h-3.5" />
              Tạo bài kiểm tra mới
            </button>
          </div>
        </div>

        {/* Classic Filter Bar */}
        <div className="px-4 py-2.5 bg-[#f8f9fa] border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên bài thi hoặc môn học..."
              className="classic-input w-full pl-8 py-1"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
            <span className="text-[#596068] mr-1">Môn học:</span>
            <button
              type="button"
              onClick={() => setSubjectFilter('ALL')}
              className={`px-2.5 py-1 rounded-[2px] border ${
                subjectFilter === 'ALL'
                  ? 'bg-[#e7f3f5] border-[#7fb0bd] text-[#0f6cbf] font-bold'
                  : 'bg-white border-[#ced4da] text-[#343a40] hover:bg-[#e9ecef]'
              }`}
            >
              Tất cả ({exams.length})
            </button>
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-2.5 py-1 rounded-[2px] border ${
                  subjectFilter === sub
                    ? 'bg-[#e7f3f5] border-[#7fb0bd] text-[#0f6cbf] font-bold'
                    : 'bg-white border-[#ced4da] text-[#343a40] hover:bg-[#e9ecef]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* Classic Exam Table / List */}
        {filteredExams.length === 0 ? (
          <div className="p-10 text-center text-[#596068]">
            <p className="mb-3">Chưa có bài kiểm tra nào phù hợp.</p>
            <button
              type="button"
              onClick={() => void createBlankExamAndEdit()}
              className="classic-btn-green"
            >
              + Tạo bài kiểm tra đầu tiên
            </button>
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                  className="border border-[#cfd4da] rounded-[2px] bg-white flex flex-col justify-between"
                >
                  <div>
                    <div className="px-3.5 py-2 bg-[#f5f6f8] border-b border-[#dee2e6] flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#0f6cbf] truncate">
                        {exam.subject || 'Tổng hợp'}
                      </span>
                      <span className="text-[11.5px] text-[#596068] whitespace-nowrap">
                        {exam.questions.length} câu • {exam.settings.durationMinutes} phút
                      </span>
                    </div>

                    <div className="p-3.5 space-y-2">
                      <h2 className="text-[15.5px] font-bold text-[#212529] leading-snug">
                        {exam.title}
                      </h2>

                      {exam.description && (
                        <p className="text-[12.5px] text-[#596068] line-clamp-2 leading-[1.5]">
                          {exam.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#495057] pt-0.5">
                        <span>Thang điểm: {exam.settings.gradeScale}</span>
                        <span>•</span>
                        <span>Số lượt thi: {submittedAttempts.length}</span>
                        {bestGrade !== null && (
                          <>
                            <span>•</span>
                            <span className="text-[#146c43] font-bold">
                              Điểm cao nhất: {bestGrade.toFixed(2)}/{exam.settings.gradeScale}
                            </span>
                          </>
                        )}
                      </div>

                      {inProgressAttempt && (
                        <div className="text-[12px] px-2.5 py-1 rounded-[2px] bg-[#fcf6dc] border border-[#e6d18a] text-[#6b5308]">
                          Đang có 1 bài làm dở chưa nộp
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 bg-[#f8f9fa] border-t border-[#dee2e6] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openLobby(exam.id)}
                        className="classic-btn-green text-[13px] py-1.5 px-3 whitespace-nowrap"
                      >
                        <Play className="w-3 h-3 fill-white shrink-0" />
                        Vào thi (SEB)
                      </button>

                      <button
                        type="button"
                        onClick={() => openBuilder(exam.id)}
                        className="classic-btn text-[13px] py-1.5 px-2.5 whitespace-nowrap"
                      >
                        <Edit3 className="w-3.5 h-3.5 shrink-0" />
                        Sửa đề
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openHistory(exam.id)}
                        title={`Lịch sử làm bài (${examAttempts.length})`}
                        className="p-1.5 rounded-[2px] border border-transparent hover:border-[#ced4da] hover:bg-white text-[#495057]"
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void duplicateExam(exam.id)}
                        title="Nhân bản đề"
                        className="p-1.5 rounded-[2px] border border-transparent hover:border-[#ced4da] hover:bg-white text-[#495057]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleExport(exam.id)}
                        title="Xuất file .sebexam.json"
                        className="p-1.5 rounded-[2px] border border-transparent hover:border-[#ced4da] hover:bg-white text-[#495057]"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(exam)}
                        title="Xóa bài kiểm tra"
                        className="p-1.5 rounded-[2px] border border-transparent hover:border-[#f1aeb5] hover:bg-[#f8d7da] text-[#b51f1f]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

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
