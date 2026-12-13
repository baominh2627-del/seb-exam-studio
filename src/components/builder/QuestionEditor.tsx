import { useRef, useState, type ChangeEvent, type ClipboardEvent } from 'react';
import { Eye, EyeOff, ImagePlus, Plus, Trash2 } from 'lucide-react';
import type { Choice, Question, QuestionType } from '../../types/exam';
import { generateId, letterFromIndex } from '../../utils/format';
import { getSebClient } from '../../utils/sebClient';
import { getExamLabels } from '../../utils/i18nExam';
import { QuestionCard } from '../exam/QuestionCard';

interface QuestionEditorProps {
  question: Question;
  questionNumber: number;
  onChange: (updated: Question) => void;
}

const QUICK_SYMBOLS = [
  { label: '→', insert: ' → ' },
  { label: '↔', insert: ' ↔ ' },
  { label: '⊆', insert: ' ⊆ ' },
  { label: '∪', insert: ' ∪ ' },
  { label: '∩', insert: ' ∩ ' },
  { label: '≠', insert: ' ≠ ' },
  { label: '≤', insert: ' ≤ ' },
  { label: '≥', insert: ' ≥ ' },
  { label: 'Δ', insert: 'Δ' },
  { label: '°C', insert: '°C' },
  { label: '$...$', insert: '$x$' },
  { label: '$$...$$', insert: '\n$$\\frac{a}{b}$$\n' },
];

export function QuestionEditor({
  question,
  questionNumber,
  onChange,
}: QuestionEditorProps) {
  const [showPreview, setShowPreview] = useState(true);
  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const insertAtCursor = (snippet: string) => {
    const el = promptRef.current;
    if (!el) {
      onChange({ ...question, prompt: question.prompt + snippet });
      return;
    }
    const start = el.selectionStart ?? question.prompt.length;
    const end = el.selectionEnd ?? question.prompt.length;
    const next = question.prompt.slice(0, start) + snippet + question.prompt.slice(end);
    onChange({ ...question, prompt: next });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const handleTypeChange = (nextType: QuestionType) => {
    if (nextType === 'true_false') {
      onChange({
        ...question,
        type: nextType,
        choices: [
          { id: generateId('c'), text: 'Đúng', isCorrect: true },
          { id: generateId('c'), text: 'Sai', isCorrect: false },
        ],
      });
      return;
    }

    if (nextType === 'short_answer') {
      onChange({
        ...question,
        type: nextType,
        acceptedAnswers: question.acceptedAnswers?.length ? question.acceptedAnswers : [''],
      });
      return;
    }

    let nextChoices = question.choices;
    if (nextChoices.length < 2) {
      nextChoices = [
        { id: generateId('c'), text: 'Phương án A', isCorrect: true },
        { id: generateId('c'), text: 'Phương án B', isCorrect: false },
        { id: generateId('c'), text: 'Phương án C', isCorrect: false },
        { id: generateId('c'), text: 'Phương án D', isCorrect: false },
      ];
    }

    if (nextType === 'single') {
      // Ensure at most one choice is marked correct
      let seen = false;
      nextChoices = nextChoices.map((c) => {
        if (c.isCorrect && !seen) {
          seen = true;
          return c;
        }
        return { ...c, isCorrect: false };
      });
      if (!seen && nextChoices.length > 0) {
        nextChoices[0] = { ...nextChoices[0], isCorrect: true };
      }
    }

    onChange({
      ...question,
      type: nextType,
      choices: nextChoices,
    });
  };

  const handleChoiceText = (choiceId: string, text: string) => {
    onChange({
      ...question,
      choices: question.choices.map((c) => (c.id === choiceId ? { ...c, text } : c)),
    });
  };

  const handleToggleCorrect = (choiceId: string) => {
    if (question.type === 'multiple') {
      onChange({
        ...question,
        choices: question.choices.map((c) =>
          c.id === choiceId ? { ...c, isCorrect: !c.isCorrect } : c
        ),
      });
    } else {
      onChange({
        ...question,
        choices: question.choices.map((c) => ({ ...c, isCorrect: c.id === choiceId })),
      });
    }
  };

  const handleAddChoice = () => {
    const newChoice: Choice = {
      id: generateId('c'),
      text: '',
      isCorrect: false,
    };
    onChange({
      ...question,
      choices: [...question.choices, newChoice],
    });
  };

  const handleRemoveChoice = (choiceId: string) => {
    if (question.choices.length <= 2) return;
    onChange({
      ...question,
      choices: question.choices.filter((c) => c.id !== choiceId),
    });
  };

  const saveImageFile = async (file: File) => {
    const ext = file.name.split('.').pop() || 'png';
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Không đọc được ảnh'));
      reader.readAsDataURL(file);
    });
    const assetName = await getSebClient().saveImageAsset(dataUrl, ext);
    onChange({ ...question, imageAsset: assetName });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void saveImageFile(file);
    }
    e.target.value = '';
  };

  const handlePromptPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void saveImageFile(file);
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Type, Points, Preview Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e5e7eb]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[16px] font-bold text-[#b91c1c]">Câu {questionNumber}</span>

          <select
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            className="rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 text-[13.5px] font-medium text-[#1f2937] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
          >
            <option value="single">Trắc nghiệm 1 đáp án</option>
            <option value="multiple">Trắc nghiệm nhiều đáp án</option>
            <option value="true_false">Đúng / Sai</option>
            <option value="short_answer">Điền đáp án ngắn</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-[13.5px] text-[#374151]">
            <span>Điểm:</span>
            <input
              type="number"
              min={0.25}
              step={0.25}
              value={question.points}
              onChange={(e) =>
                onChange({ ...question, points: Math.max(0.25, Number(e.target.value) || 1) })
              }
              className="w-20 rounded-lg border border-[#d1d5db] px-2.5 py-1.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[13px] font-medium text-[#374151]"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showPreview ? 'Ẩn xem trước' : 'Xem trước giao diện thi'}
        </button>
      </div>

      {/* Prompt & Quick Symbol Toolbar */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label className="text-[13.5px] font-semibold text-[#374151]">
            Nội dung câu hỏi (hỗ trợ KaTeX <code className="text-[12px] bg-[#f3f4f6] px-1 rounded">$...$</code> và dán ảnh <code className="text-[12px] bg-[#f3f4f6] px-1 rounded">Ctrl+V</code>)
          </label>
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[12px] font-medium text-[#374151]"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Chèn ảnh
            </button>
            {question.imageAsset && (
              <button
                type="button"
                onClick={() => onChange({ ...question, imageAsset: undefined })}
                className="px-2 py-1 rounded text-[12px] text-[#dc2626] hover:bg-[#fee2e2]"
              >
                Xóa ảnh
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-1.5">
          {QUICK_SYMBOLS.map((sym) => (
            <button
              key={sym.label}
              type="button"
              onClick={() => insertAtCursor(sym.insert)}
              className="px-2 py-0.5 rounded border border-[#e5e7eb] bg-[#f8f9fa] hover:bg-[#e5e7eb] text-[12.5px] font-medium text-[#374151]"
              title={`Chèn ${sym.label}`}
            >
              {sym.label}
            </button>
          ))}
        </div>

        <textarea
          ref={promptRef}
          rows={3}
          value={question.prompt}
          onChange={(e) => onChange({ ...question, prompt: e.target.value })}
          onPaste={handlePromptPaste}
          placeholder="Nhập nội dung câu hỏi..."
          className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2.5 text-[14.5px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
        />
      </div>

      {/* Choices or Short Answer */}
      {question.type === 'short_answer' ? (
        <div>
          <label className="block text-[13.5px] font-semibold text-[#374151] mb-1.5">
            Các đáp án được chấp nhận (mỗi đáp án một dòng, không phân biệt hoa/thường)
          </label>
          <textarea
            rows={3}
            value={(question.acceptedAnswers ?? []).join('\n')}
            onChange={(e) =>
              onChange({
                ...question,
                acceptedAnswers: e.target.value.split('\n'),
              })
            }
            placeholder={'300\n300K\n300 K'}
            className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2 text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[13.5px] font-semibold text-[#374151]">
              Các phương án trả lời (tích chọn đáp án đúng)
            </label>
            {question.type !== 'true_false' && (
              <button
                type="button"
                onClick={handleAddChoice}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1b8a5a] hover:underline"
              >
                <Plus className="w-4 h-4" />
                Thêm phương án
              </button>
            )}
          </div>

          <div className="space-y-2">
            {question.choices.map((choice, idx) => (
              <div
                key={choice.id}
                className={`flex items-center gap-2.5 p-2 rounded-lg border transition-colors ${
                  choice.isCorrect
                    ? 'border-[#86efac] bg-[#f0fdf4]'
                    : 'border-[#e5e7eb] bg-white'
                }`}
              >
                <input
                  type={question.type === 'multiple' ? 'checkbox' : 'radio'}
                  name={`builder_correct_${question.id}`}
                  checked={choice.isCorrect}
                  onChange={() => handleToggleCorrect(choice.id)}
                  title="Đánh dấu đáp án đúng"
                  className="w-4 h-4 accent-[#1b8a5a] cursor-pointer shrink-0 ml-1"
                />
                <span className="w-6 text-[14px] font-semibold text-[#4b5563] shrink-0">
                  {letterFromIndex(idx)}.
                </span>
                <input
                  type="text"
                  value={choice.text}
                  onChange={(e) => handleChoiceText(choice.id, e.target.value)}
                  placeholder={`Nhập nội dung phương án ${letterFromIndex(idx).toUpperCase()}...`}
                  className="flex-1 bg-transparent text-[14px] text-[#1f2937] focus:outline-none"
                />
                {question.type !== 'true_false' && question.choices.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveChoice(choice.id)}
                    title="Xóa phương án"
                    className="p-1.5 rounded text-[#9ca3af] hover:text-[#dc2626] hover:bg-[#fee2e2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explanation */}
      <div>
        <label className="block text-[13.5px] font-semibold text-[#374151] mb-1.5">
          Giải thích / Lời giải (hiện khi xem lại bài sau khi nộp)
        </label>
        <textarea
          rows={2}
          value={question.explanation ?? ''}
          onChange={(e) => onChange({ ...question, explanation: e.target.value })}
          placeholder="Nhập lời giải ngắn gọn (tùy chọn)..."
          className="w-full rounded-lg border border-[#d1d5db] px-3.5 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
        />
      </div>

      {/* Live Preview matching exact SEB + Moodle view */}
      {showPreview && (
        <div className="pt-2">
          <div className="text-[12.5px] font-semibold uppercase tracking-wide text-[#6b7280] mb-2">
            Xem trước trong phòng thi SEB
          </div>
          <div className="rounded-[10px] border border-[#e5e7eb] bg-white p-4">
            <QuestionCard
              question={question}
              questionNumber={questionNumber}
              orderedChoices={question.choices}
              labels={getExamLabels('moodle_bilingual')}
              readOnly
            />
          </div>
        </div>
      )}
    </div>
  );
}
