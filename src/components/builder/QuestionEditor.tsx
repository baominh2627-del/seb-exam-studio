import { useRef, useState, type ChangeEvent, type ClipboardEvent } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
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
  { label: '<u>PK</u>', insert: '<u>MaSV</u>' },
  { label: '$...$', insert: '$x$' },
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

    onChange({ ...question, type: nextType, choices: nextChoices });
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
    const newChoice: Choice = { id: generateId('c'), text: '', isCorrect: false };
    onChange({ ...question, choices: [...question.choices, newChoice] });
  };

  const handleRemoveChoice = (choiceId: string) => {
    if (question.choices.length <= 2) return;
    onChange({ ...question, choices: question.choices.filter((c) => c.id !== choiceId) });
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
    if (file) void saveImageFile(file);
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#dee2e6]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[15px] font-bold text-[#b51f1f]">Câu {questionNumber}</span>

          <select
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            className="classic-input py-1"
          >
            <option value="single">Trắc nghiệm 1 đáp án</option>
            <option value="multiple">Trắc nghiệm nhiều đáp án</option>
            <option value="true_false">Đúng / Sai</option>
            <option value="short_answer">Điền đáp án ngắn</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-[13px] text-[#343a40]">
            <span>Điểm:</span>
            <input
              type="number"
              min={0.25}
              step={0.25}
              value={question.points}
              onChange={(e) =>
                onChange({ ...question, points: Math.max(0.25, Number(e.target.value) || 1) })
              }
              className="classic-input w-20 py-1"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="classic-btn text-[12.5px] py-1 px-2.5"
        >
          {showPreview ? 'Ẩn xem trước' : 'Hiện xem trước'}
        </button>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <label className="text-[13px] font-bold text-[#343a40]">
            Nội dung câu hỏi (hỗ trợ KaTeX $...$, bảng Markdown và dán ảnh Ctrl+V):
          </label>
          <div className="flex items-center gap-1.5">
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
              className="classic-btn text-[12px] py-1 px-2"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Chèn ảnh
            </button>
            {question.imageAsset && (
              <button
                type="button"
                onClick={() => onChange({ ...question, imageAsset: undefined })}
                className="text-[12px] text-[#b51f1f] hover:underline"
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
              className="px-2 py-0.5 rounded-[2px] border border-[#ced4da] bg-[#f5f6f8] hover:bg-[#e2e6ea] text-[12px] text-[#212529]"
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
          className="classic-input w-full leading-relaxed"
        />
      </div>

      {question.type === 'short_answer' ? (
        <div>
          <label className="block text-[13px] font-bold text-[#343a40] mb-1">
            Các đáp án được chấp nhận (mỗi đáp án một dòng):
          </label>
          <textarea
            rows={3}
            value={(question.acceptedAnswers ?? []).join('\n')}
            onChange={(e) =>
              onChange({ ...question, acceptedAnswers: e.target.value.split('\n') })
            }
            placeholder={'300\n300K'}
            className="classic-input w-full font-mono"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-bold text-[#343a40]">
              Các phương án trả lời (tích chọn đáp án đúng):
            </label>
            {question.type !== 'true_false' && (
              <button
                type="button"
                onClick={handleAddChoice}
                className="text-[12.5px] text-[#0f6cbf] hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm phương án
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {question.choices.map((choice, idx) => (
              <div
                key={choice.id}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] border ${
                  choice.isCorrect
                    ? 'border-[#8ec5a5] bg-[#ebf7ef]'
                    : 'border-[#cfd4da] bg-white'
                }`}
              >
                <input
                  type={question.type === 'multiple' ? 'checkbox' : 'radio'}
                  name={`builder_correct_${question.id}`}
                  checked={choice.isCorrect}
                  onChange={() => handleToggleCorrect(choice.id)}
                  className="w-4 h-4 accent-[#198754] cursor-pointer shrink-0"
                />
                <span className="w-5 text-[13.5px] font-bold text-[#495057] shrink-0">
                  {letterFromIndex(idx)}.
                </span>
                <input
                  type="text"
                  value={choice.text}
                  onChange={(e) => handleChoiceText(choice.id, e.target.value)}
                  placeholder={`Nội dung phương án ${letterFromIndex(idx).toUpperCase()}...`}
                  className="flex-1 bg-transparent text-[13.5px] text-[#212529] focus:outline-none"
                />
                {question.type !== 'true_false' && question.choices.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveChoice(choice.id)}
                    title="Xóa phương án"
                    className="p-1 rounded-[2px] text-[#6c757d] hover:text-[#b51f1f] hover:bg-[#f8d7da]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-[13px] font-bold text-[#343a40] mb-1">
          Giải thích / Lời giải (hiện khi xem lại bài):
        </label>
        <textarea
          rows={2}
          value={question.explanation ?? ''}
          onChange={(e) => onChange({ ...question, explanation: e.target.value })}
          placeholder="Nhập lời giải ngắn gọn (tùy chọn)..."
          className="classic-input w-full"
        />
      </div>

      {showPreview && (
        <div className="pt-2 border-t border-[#dee2e6]">
          <div className="text-[12px] font-bold text-[#596068] mb-2">
            Xem trước trong phòng thi:
          </div>
          <div className="border border-[#cfd4da] rounded-[2px] bg-white p-3.5">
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
