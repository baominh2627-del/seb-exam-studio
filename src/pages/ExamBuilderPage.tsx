import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FileText,
  Play,
  Plus,
  Save,
  Search,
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
        <p className="text-[#596068] mb-3">Không tìm thấy bài kiểm tra cần chỉnh sửa.</p>
        <button type="button" onClick={goDashboard} className="classic-btn-green">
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
    updateDraft((prev) => ({ ...prev, questions: [...prev.questions, newQ] }));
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
    setSelectedQId(nextList[Math.max(0, idx - 1)]?.id ?? null);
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
      return q.prompt.toLowerCase().includes(needle) || `câu ${idx + 1}`.includes(needle);
    });

  const activeQuestionIdx = draft.questions.findIndex((q) => q.id === selectedQId);
  const activeQuestion =
    activeQuestionIdx >= 0 ? draft.questions[activeQuestionIdx] : draft.questions[0] ?? null;

  return (
    <div className="max-w-[1360px] mx-auto w-full px-5 py-4 space-y-3.5">
      {/* Classic Builder Header */}
      <div className="classic-panel overflow-hidden">
        <div className="px-4 py-2.5 bg-[#f0f2f4] border-b border-[#cfd4da] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goDashboard}
              className="classic-btn text-[12.5px] py-1 px-2.5"
            >
              ← Kho đề
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[15.5px] font-bold text-[#212529] truncate">{draft.title}</h1>
                {dirty && (
                  <span className="text-[11.5px] px-1.5 py-0.5 rounded-[2px] bg-[#fcf6dc] border border-[#e6d18a] text-[#6b5308]">
                    Chưa lưu
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[#596068]">
                {draft.questions.length} câu hỏi • {draft.settings.durationMinutes} phút
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#b8bec5] rounded-[2px] overflow-hidden bg-white text-[13px]">
              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className={`px-3 py-1 border-r border-[#b8bec5] ${
                  activeTab === 'questions'
                    ? 'bg-[#e7f3f5] text-[#0f6cbf] font-bold'
                    : 'text-[#343a40] hover:bg-[#f0f2f4]'
                }`}
              >
                Soạn câu hỏi ({draft.questions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-1 ${
                  activeTab === 'settings'
                    ? 'bg-[#e7f3f5] text-[#0f6cbf] font-bold'
                    : 'text-[#343a40] hover:bg-[#f0f2f4]'
                }`}
              >
                Cấu hình đề & SEB
              </button>
            </div>

            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="classic-btn text-[13px] py-1 px-2.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Nhập nhanh
            </button>

            <button
              type="button"
              onClick={() => void handleSaveAndPreviewExam()}
              className="classic-btn text-[13px] py-1 px-2.5"
            >
              <Play className="w-3.5 h-3.5" />
              Thi thử
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="classic-btn-green text-[13px] py-1 px-3"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Đang lưu...' : 'Lưu đề'}
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'questions' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[295px_minmax(0,1fr)] gap-3.5 items-start">
          <aside className="classic-panel p-2.5 flex flex-col max-h-[calc(100vh-205px)]">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-2 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={qSearch}
                  onChange={(e) => setQSearch(e.target.value)}
                  placeholder="Tìm câu hỏi..."
                  className="classic-input w-full pl-7 py-1 text-[12.5px]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddQuestion}
                title="Thêm câu hỏi mới"
                className="classic-btn-green py-1 px-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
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
                    className={`group rounded-[2px] border p-2 cursor-pointer ${
                      isSelected
                        ? 'border-[#0f6cbf] bg-[#e7f3f5]'
                        : 'border-[#dee2e6] bg-white hover:bg-[#f5f6f8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-[12px] font-bold text-[#b51f1f]">
                        Câu {idx + 1}
                        {!hasCorrect && (
                          <span className="ml-1 text-[11px] font-normal text-[#996500]">
                            (Thiếu ĐA)
                          </span>
                        )}
                      </span>
                      <div
                        className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, -1)}
                          disabled={idx === 0}
                          className="p-0.5 hover:bg-[#dce0e5] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, 1)}
                          disabled={idx === draft.questions.length - 1}
                          className="p-0.5 hover:bg-[#dce0e5] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateQuestion(q)}
                          className="p-0.5 hover:bg-[#dce0e5]"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-0.5 hover:bg-[#f8d7da] text-[#b51f1f]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[12px] text-[#343a40] line-clamp-2">
                      {q.prompt || <span className="italic text-[#8c939a]">(Chưa có nội dung)</span>}
                    </p>
                  </div>
                );
              })}
            </div>
          </aside>

          <section className="classic-panel p-4">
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
              <div className="text-center py-10 text-[#596068]">
                Nhấn nút <strong>+</strong> để thêm câu hỏi đầu tiên.
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="classic-panel overflow-hidden">
            <div className="classic-panel-header">Thông tin chung & Quy tắc chấm điểm</div>
            <div className="p-4 space-y-3.5">
              <div>
                <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                  Tên bài thi:
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                  className="classic-input w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                    Môn học:
                  </label>
                  <input
                    type="text"
                    value={draft.subject}
                    onChange={(e) => updateDraft((p) => ({ ...p, subject: e.target.value }))}
                    className="classic-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                    Thời gian (phút):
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
                    className="classic-input w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                  Mô tả / Hướng dẫn:
                </label>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) => updateDraft((p) => ({ ...p, description: e.target.value }))}
                  className="classic-input w-full"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                    Số câu / trang:
                  </label>
                  <select
                    value={draft.settings.questionsPerPage}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: { ...p.settings, questionsPerPage: Number(e.target.value) },
                      }))
                    }
                    className="classic-input w-full"
                  >
                    <option value={1}>1 câu / trang</option>
                    <option value={5}>5 câu / trang</option>
                    <option value={10}>10 câu / trang</option>
                    <option value={999}>Tất cả</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                    Thang điểm:
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={draft.settings.gradeScale}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          gradeScale: Math.max(1, Number(e.target.value) || 10),
                        },
                      }))
                    }
                    className="classic-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                    Điểm đạt:
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={draft.settings.passScore}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          passScore: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                    className="classic-input w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                  Ngôn ngữ nhãn phòng thi:
                </label>
                <select
                  value={draft.settings.uiLanguage}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: { ...p.settings, uiLanguage: e.target.value as ExamUiLanguage },
                    }))
                  }
                  className="classic-input w-full"
                >
                  <option value="moodle_bilingual">Song ngữ chuẩn Moodle (Question 1, Time left...)</option>
                  <option value="vietnamese">100% Tiếng Việt (Câu 1, Thời gian còn lại...)</option>
                </select>
              </div>

              <div className="space-y-1.5 pt-1 text-[13.5px]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.settings.shuffleQuestions}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: { ...p.settings, shuffleQuestions: e.target.checked },
                      }))
                    }
                  />
                  Đảo thứ tự câu hỏi mỗi lượt thi
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.settings.shuffleChoices}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: { ...p.settings, shuffleChoices: e.target.checked },
                      }))
                    }
                  />
                  Đảo thứ tự phương án trả lời (a, b, c, d)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.settings.allowReviewAfterSubmit}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: { ...p.settings, allowReviewAfterSubmit: e.target.checked },
                      }))
                    }
                  />
                  Cho phép xem đáp án đúng & giải thích sau khi nộp bài
                </label>
              </div>
            </div>
          </section>

          <section className="classic-panel overflow-hidden">
            <div className="classic-panel-header">Cấu hình Safe Exam Browser (SEB)</div>
            <div className="p-4 space-y-3.5">
              <div>
                <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                  Chế độ mặc định khi vào thi:
                </label>
                <select
                  value={draft.settings.seb.mode}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        seb: { ...p.settings.seb, mode: e.target.value as SebMode },
                      },
                    }))
                  }
                  className="classic-input w-full"
                >
                  <option value="kiosk">Toàn màn hình chuẩn SEB (Kiosk)</option>
                  <option value="windowed">Toàn màn hình luyện tập</option>
                </select>
              </div>

              <div className="space-y-1.5 text-[13.5px]">
                <label className="flex items-center gap-2 cursor-pointer">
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
                  />
                  Chặn Copy / Paste / In trang (khi bật khóa SEB)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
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
                  />
                  Chặn chuột phải trong giờ thi (khi bật khóa SEB)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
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
                  />
                  Ghi nhận cảnh báo khi rời cửa sổ (khi bật khóa SEB)
                </label>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                  Mật khẩu thoát Kiosk:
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
                  className="classic-input w-48"
                />
              </div>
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
