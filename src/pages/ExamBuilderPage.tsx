import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Play,
  Plus,
  Save,
  Search,
  Settings2,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import type { Exam, ExamUiLanguage, Question, SebMode } from '../types/exam';
import { generateId } from '../utils/format';
import { QuestionEditor } from '../components/builder/QuestionEditor';
import { BulkImportModal } from '../components/builder/BulkImportModal';

export function ExamBuilderPage() {
  const selectedExamId = useAppStore((s) => s.selectedExamId);
  const exams = useAppStore((s) => s.exams);
  const saveExam = useAppStore((s) => s.saveExam);
  const goDashboard = useAppStore((s) => s.goDashboard);
  const openLobby = useAppStore((s) => s.openLobby);
  const showToast = useAppStore((s) => s.showToast);

  const sourceExam = exams.find((e) => e.id === selectedExamId) ?? null;

  const [draft, setDraft] = useState<Exam | null>(null);
  const [activeTab, setActiveTab] = useState<'questions' | 'settings'>('questions');
  const [selectedQId, setSelectedQId] = useState<string | null>(null);
  const [qSearch, setQSearch] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);

  useEffect(() => {
    if (sourceExam) {
      const cloned = structuredClone(sourceExam);
      setDraft(cloned);
      setSelectedQId(cloned.questions[0]?.id ?? null);
      setDirty(false);
    }
  }, [sourceExam?.id]);

  if (!draft) {
    return (
      <div className="p-10 text-center">
        <p className="text-[#6b7280] mb-4">Không tìm thấy bài kiểm tra cần chỉnh sửa.</p>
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

  const updateDraft = (updater: (prev: Exam) => Exam) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  };

  const handleSave = async (): Promise<Exam | null> => {
    if (!draft) return null;
    setSaving(true);
    try {
      const cleaned: Exam = {
        ...draft,
        title: draft.title.trim() || 'Bài kiểm tra chưa đặt tên',
        subject: draft.subject.trim() || 'Chưa phân loại',
        questions: draft.questions.map((q) => ({
          ...q,
          acceptedAnswers: q.acceptedAnswers?.map((s) => s.trim()).filter(Boolean),
        })),
      };
      const saved = await saveExam(cleaned);
      setDraft(structuredClone(saved));
      setDirty(false);
      showToast('Đã lưu bài kiểm tra thành công!', 'success');
      return saved;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPreviewExam = async () => {
    const saved = await handleSave();
    if (saved) openLobby(saved.id);
  };

  const handleAddQuestion = () => {
    const newId = generateId('q');
    const newQ: Question = {
      id: newId,
      type: 'single',
      prompt: '',
      points: 1,
      choices: [
        { id: `${newId}_a`, text: '', isCorrect: true },
        { id: `${newId}_b`, text: '', isCorrect: false },
        { id: `${newId}_c`, text: '', isCorrect: false },
        { id: `${newId}_d`, text: '', isCorrect: false },
      ],
      explanation: '',
    };
    updateDraft((prev) => ({
      ...prev,
      questions: [...prev.questions, newQ],
    }));
    setSelectedQId(newId);
    setActiveTab('questions');
  };

  const handleDuplicateQuestion = (q: Question) => {
    const copyId = generateId('q');
    const copy: Question = {
      ...structuredClone(q),
      id: copyId,
      choices: q.choices.map((c, idx) => ({ ...c, id: `${copyId}_c${idx + 1}` })),
    };
    const idx = draft.questions.findIndex((item) => item.id === q.id);
    updateDraft((prev) => {
      const next = [...prev.questions];
      next.splice(idx + 1, 0, copy);
      return { ...prev, questions: next };
    });
    setSelectedQId(copyId);
  };

  const handleDeleteQuestion = (qId: string) => {
    if (draft.questions.length <= 1) {
      showToast('Đề thi cần ít nhất 1 câu hỏi.', 'warning');
      return;
    }
    const idx = draft.questions.findIndex((q) => q.id === qId);
    const nextList = draft.questions.filter((q) => q.id !== qId);
    updateDraft((prev) => ({ ...prev, questions: nextList }));
    const nextFocus = nextList[Math.max(0, idx - 1)]?.id ?? null;
    setSelectedQId(nextFocus);
  };

  const handleMoveQuestion = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draft.questions.length) return;
    updateDraft((prev) => {
      const next = [...prev.questions];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, questions: next };
    });
  };

  const handleBulkImport = (
    questions: Question[],
    options: { replaceExisting?: boolean }
  ) => {
    updateDraft((prev) => ({
      ...prev,
      questions: options.replaceExisting ? questions : [...prev.questions, ...questions],
    }));
    if (questions[0]) setSelectedQId(questions[0].id);
    setActiveTab('questions');
    showToast(`Đã nhập ${questions.length} câu hỏi vào đề.`, 'success');
  };

  const filteredQuestions = draft.questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q, idx }) => {
      if (!qSearch.trim()) return true;
      const needle = qSearch.toLowerCase();
      return (
        q.prompt.toLowerCase().includes(needle) ||
        `câu ${idx + 1}`.includes(needle)
      );
    });

  const activeQuestionIdx = draft.questions.findIndex((q) => q.id === selectedQId);
  const activeQuestion =
    activeQuestionIdx >= 0 ? draft.questions[activeQuestionIdx] : draft.questions[0] ?? null;

  return (
    <div className="max-w-[1400px] mx-auto w-full px-6 py-4 space-y-4">
      {/* Top Action Bar */}
      <div className="bg-white border border-[#e5e7eb] rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={goDashboard}
            className="p-2 rounded-lg border border-[#e5e7eb] hover:bg-[#f3f4f6] text-[#374151]"
            title="Quay lại kho đề thi"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[17px] font-bold text-[#1f2937] truncate">{draft.title}</h1>
              {dirty && (
                <span className="text-[11.5px] px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-medium">
                  Chưa lưu
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-[#6b7280]">
              {draft.questions.length} câu hỏi • {draft.settings.durationMinutes} phút •{' '}
              {draft.settings.seb.mode === 'kiosk' ? 'SEB Kiosk' : 'SEB Cửa sổ'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#e5e7eb] bg-[#f8f9fa] p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                activeTab === 'questions'
                  ? 'bg-white text-[#1f2937] shadow-sm'
                  : 'text-[#6b7280] hover:text-[#1f2937]'
              }`}
            >
              Câu hỏi ({draft.questions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                activeTab === 'settings'
                  ? 'bg-white text-[#1f2937] shadow-sm'
                  : 'text-[#6b7280] hover:text-[#1f2937]'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Cấu hình & SEB
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="px-3 py-2 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[13.5px] font-medium text-[#374151] inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-[#1b8a5a]" />
            Nhập nhanh
          </button>

          <button
            type="button"
            onClick={() => void handleSaveAndPreviewExam()}
            className="px-3.5 py-2 rounded-lg border border-[#1b8a5a] text-[#1b8a5a] hover:bg-[#ecfdf5] text-[13.5px] font-semibold inline-flex items-center gap-1.5"
          >
            <Play className="w-4 h-4" />
            Vào thi thử
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-4 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu đề'}
          </button>
        </div>
      </div>

      {/* TAB 1: Questions Split Editor */}
      {activeTab === 'questions' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
          {/* Left sidebar: Question list */}
          <aside className="bg-white border border-[#e5e7eb] rounded-[10px] p-3 shadow-sm flex flex-col max-h-[calc(100vh-225px)]">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#9ca3af] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={qSearch}
                  onChange={(e) => setQSearch(e.target.value)}
                  placeholder="Tìm câu hỏi..."
                  className="w-full rounded-lg border border-[#d1d5db] pl-8 pr-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddQuestion}
                title="Thêm câu hỏi mới"
                className="p-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-white shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {filteredQuestions.map(({ q, idx }) => {
                const isSelected = q.id === activeQuestion?.id;
                const hasCorrect =
                  q.type === 'short_answer'
                    ? Boolean(q.acceptedAnswers?.some((s) => s.trim()))
                    : q.choices.some((c) => c.isCorrect);

                return (
                  <div
                    key={q.id}
                    onClick={() => setSelectedQId(q.id)}
                    className={`group rounded-lg border p-2.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-[#1b8a5a] bg-[#ecfdf5]/70'
                        : 'border-[#e5e7eb] bg-white hover:bg-[#f9fafb]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[12.5px] font-bold text-[#b91c1c]">
                        Câu {idx + 1}
                        {!hasCorrect && (
                          <span className="ml-1.5 text-[11px] font-normal text-[#d97706]">
                            (Chưa chọn ĐA)
                          </span>
                        )}
                      </span>
                      <div
                        className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-[#e5e7eb] disabled:opacity-30"
                          title="Đưa lên"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, 1)}
                          disabled={idx === draft.questions.length - 1}
                          className="p-1 rounded hover:bg-[#e5e7eb] disabled:opacity-30"
                          title="Đưa xuống"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateQuestion(q)}
                          className="p-1 rounded hover:bg-[#e5e7eb]"
                          title="Nhân bản câu"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-1 rounded hover:bg-[#fee2e2] text-[#dc2626]"
                          title="Xóa câu"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[12.5px] text-[#374151] line-clamp-2">
                      {q.prompt || <span className="italic text-[#9ca3af]">(Chưa có nội dung)</span>}
                    </p>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right: Question Editor */}
          <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm">
            {activeQuestion ? (
              <QuestionEditor
                question={activeQuestion}
                questionNumber={activeQuestionIdx >= 0 ? activeQuestionIdx + 1 : 1}
                onChange={(updated) =>
                  updateDraft((prev) => ({
                    ...prev,
                    questions: prev.questions.map((item) =>
                      item.id === updated.id ? updated : item
                    ),
                  }))
                }
              />
            ) : (
              <div className="text-center py-12 text-[#6b7280]">
                Nhấn nút <strong>+</strong> để thêm câu hỏi đầu tiên.
              </div>
            )}
          </section>
        </div>
      ) : (
        /* TAB 2: Exam Info & SEB Security Settings */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* General Info & Quiz Settings */}
          <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm space-y-4">
            <h2 className="text-[16px] font-bold text-[#1f2937] pb-2 border-b border-[#e5e7eb]">
              Thông tin bài kiểm tra & Quy tắc chấm
            </h2>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1">
                Tên bài thi (hiển thị sau chữ "Bài thi:")
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1">
                  Môn học / Chủ đề
                </label>
                <input
                  type="text"
                  value={draft.subject}
                  onChange={(e) => updateDraft((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1">
                  Thời gian làm bài (phút)
                </label>
                <input
                  type="number"
                  min={1}
                  max={360}
                  value={draft.settings.durationMinutes}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        durationMinutes: Math.max(1, Number(e.target.value) || 45),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1">
                Mô tả / Hướng dẫn thí sinh
              </label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => updateDraft((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1">
                  Số câu / trang
                </label>
                <select
                  value={draft.settings.questionsPerPage}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, questionsPerPage: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-lg border border-[#d1d5db] px-2.5 py-2 text-[13.5px] bg-white"
                >
                  <option value={1}>1 câu / trang (Chuẩn SEB)</option>
                  <option value={5}>5 câu / trang</option>
                  <option value={10}>10 câu / trang</option>
                  <option value={999}>Tất cả trong 1 trang</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1">
                  Thang điểm
                </label>
                <input
                  type="number"
                  min={1}
                  value={draft.settings.gradeScale}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, gradeScale: Math.max(1, Number(e.target.value) || 10) },
                    }))
                  }
                  className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1">
                  Điểm đạt
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={draft.settings.passScore}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, passScore: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1">
                Ngôn ngữ nhãn giao diện phòng thi
              </label>
              <select
                value={draft.settings.uiLanguage}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    settings: { ...p.settings, uiLanguage: e.target.value as ExamUiLanguage },
                  }))
                }
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] bg-white"
              >
                <option value="moodle_bilingual">
                  Song ngữ chuẩn Moodle (Question 1, Time left, Quiz navigation — giống ảnh mẫu)
                </option>
                <option value="vietnamese">100% Tiếng Việt (Câu 1, Thời gian còn lại, Bảng câu hỏi)</option>
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.shuffleQuestions}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, shuffleQuestions: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Đảo thứ tự câu hỏi mỗi lượt thi
              </label>

              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.shuffleChoices}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, shuffleChoices: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Đảo thứ tự phương án trả lời (a, b, c, d)
              </label>

              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.allowReviewAfterSubmit}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, allowReviewAfterSubmit: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Cho phép xem đáp án đúng & giải thích sau khi nộp bài
              </label>
            </div>
          </section>

          {/* SEB Lockdown Settings */}
          <section className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#e5e7eb]">
              <Shield className="w-5 h-5 text-[#b91c1c]" />
              <h2 className="text-[16px] font-bold text-[#1f2937]">
                Cấu hình bảo mật Safe Exam Browser (SEB)
              </h2>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                Chế độ màn hình mặc định khi vào thi
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(['windowed', 'kiosk'] as SebMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          seb: { ...p.settings.seb, mode: m },
                        },
                      }))
                    }
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      draft.settings.seb.mode === m
                        ? 'border-[#1b8a5a] bg-[#ecfdf5]'
                        : 'border-[#e5e7eb] hover:bg-[#f9fafb]'
                    }`}
                  >
                    <div className="font-semibold text-[14px] text-[#1f2937]">
                      {m === 'windowed' ? 'Cửa sổ mô phỏng SEB' : 'Khóa toàn màn hình Kiosk'}
                    </div>
                    <p className="text-[12px] text-[#6b7280] mt-0.5">
                      {m === 'windowed'
                        ? 'Giống ảnh mẫu, tiện tự luyện và chuyển đổi nhanh.'
                        : 'Khóa fullscreen luôn trên cùng, yêu cầu mật khẩu để thoát.'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.seb.blockCopyPaste}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        seb: { ...p.settings.seb, blockCopyPaste: e.target.checked },
                      },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Chặn Copy / Paste / In trang (Ctrl+C, Ctrl+V, Ctrl+P) & xóa clipboard
              </label>

              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.seb.blockContextMenu}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        seb: { ...p.settings.seb, blockContextMenu: e.target.checked },
                      },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Chặn menu chuột phải trong giờ thi
              </label>

              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.seb.detectWindowBlur}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        seb: { ...p.settings.seb, detectWindowBlur: e.target.checked },
                      },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Cảnh báo & ghi log khi thí sinh rời cửa sổ bài thi (Alt+Tab)
              </label>

              <label className="flex items-center gap-2.5 text-[14px] text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.settings.seb.requireQuitPassword}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        seb: { ...p.settings.seb, requireQuitPassword: e.target.checked },
                      },
                    }))
                  }
                  className="w-4 h-4 accent-[#1b8a5a]"
                />
                Bắt buộc nhập mật khẩu thoát ngay cả ở chế độ Cửa sổ
              </label>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1">
                Mật khẩu thoát Kiosk / Thoát khẩn cấp
              </label>
              <input
                type="text"
                value={draft.settings.seb.quitPassword}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    settings: {
                      ...p.settings,
                      seb: { ...p.settings.seb, quitPassword: e.target.value },
                    },
                  }))
                }
                placeholder="1234"
                className="w-full max-w-xs rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px]"
              />
              <p className="mt-1.5 text-[12.5px] text-[#6b7280]">
                Trong Kiosk Mode, bấm biểu tượng cửa thoát ở góc dưới bên phải hoặc nhấn{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[#f3f4f6] border text-[#111827]">Ctrl+Shift+Q</kbd> rồi nhập mật khẩu này để thoát an toàn.
              </p>
            </div>
          </section>
        </div>
      )}

      <BulkImportModal
        open={bulkOpen}
        mode="append_to_exam"
        onClose={() => setBulkOpen(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
}
