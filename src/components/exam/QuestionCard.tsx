import { CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import type { Choice, Question } from '../../types/exam';
import type { AttemptAnswer, QuestionGrade } from '../../types/attempt';
import type { ExamLabels } from '../../utils/i18nExam';
import { letterFromIndex } from '../../utils/format';
import { isQuestionAnswered } from '../../utils/grading';
import { RichContent } from '../common/RichContent';
import { QuestionMetaBox } from './QuestionMetaBox';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  orderedChoices: Choice[];
  answer?: AttemptAnswer;
  labels: ExamLabels;
  readOnly?: boolean;
  reviewGrade?: QuestionGrade;
  showExplanation?: boolean;
  onSelectChoice?: (choiceId: string, mode: 'single' | 'multiple') => void;
  onChangeText?: (value: string) => void;
  onClearChoice?: () => void;
  onToggleFlag?: () => void;
}

export function QuestionCard({
  question,
  questionNumber,
  orderedChoices,
  answer,
  labels,
  readOnly = false,
  reviewGrade,
  showExplanation = false,
  onSelectChoice,
  onChangeText,
  onClearChoice,
  onToggleFlag,
}: QuestionCardProps) {
  const answered = isQuestionAnswered(question, answer);
  const selectedIds = new Set(answer?.selectedChoiceIds ?? []);

  return (
    <div className="flex flex-col sm:flex-row gap-5 items-start">
      <QuestionMetaBox
        questionNumber={questionNumber}
        points={question.points}
        answered={answered}
        flagged={Boolean(answer?.flagged)}
        labels={labels}
        onToggleFlag={readOnly ? undefined : onToggleFlag}
        reviewGrade={reviewGrade}
      />

      <div className="flex-1 min-w-0 w-full space-y-3">
        <div className="bg-[#eef4f9] rounded-[8px] px-6 py-5 min-h-[236px]">
          <RichContent
            text={question.prompt}
            imageAsset={question.imageAsset}
            className="text-[15.5px] leading-[1.75] text-[#1f2937] font-normal"
          />

          {question.type === 'multiple' && !readOnly && (
            <p className="mt-3 text-[12.5px] font-medium text-[#4b5563]">
              {labels.selectMultiple}
            </p>
          )}

          {question.type === 'short_answer' ? (
            <div className="mt-5 pl-1 max-w-lg">
              <input
                type="text"
                disabled={readOnly}
                value={answer?.textAnswer ?? ''}
                onChange={(e) => onChangeText?.(e.target.value)}
                placeholder={labels.shortAnswerPlaceholder}
                className={`w-full rounded-md border px-3.5 py-2.5 text-[15px] bg-white focus:outline-none focus:ring-2 focus:ring-[#1b8a5a] ${
                  readOnly
                    ? reviewGrade?.status === 'correct'
                      ? 'border-[#16a34a] bg-[#f0fdf4]'
                      : 'border-[#dc2626] bg-[#fef2f2]'
                    : 'border-[#cbd5e1]'
                }`}
              />
              {readOnly && question.acceptedAnswers && question.acceptedAnswers.length > 0 && (
                <p className="mt-2 text-[13.5px] text-[#15803d] font-medium">
                  Đáp án đúng: {question.acceptedAnswers.join(' / ')}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5 pl-2.5 space-y-2">
              {orderedChoices.map((choice, idx) => {
                const checked = selectedIds.has(choice.id);
                const letter = letterFromIndex(idx);
                const isMulti = question.type === 'multiple';

                let reviewRowStyle = '';
                if (readOnly && showExplanation) {
                  if (choice.isCorrect) {
                    reviewRowStyle = 'bg-[#dcfce7]/80 border border-[#86efac]';
                  } else if (checked && !choice.isCorrect) {
                    reviewRowStyle = 'bg-[#fee2e2]/80 border border-[#fca5a5]';
                  }
                }

                return (
                  <label
                    key={choice.id}
                    className={`flex items-start gap-2.5 px-2.5 py-1.5 rounded-md transition-colors ${
                      readOnly ? 'cursor-default' : 'cursor-pointer hover:bg-white/60'
                    } ${reviewRowStyle}`}
                  >
                    {isMulti ? (
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={checked}
                        onChange={() => !readOnly && onSelectChoice?.(choice.id, 'multiple')}
                        className="mt-1 w-4 h-4 rounded border-[#6b7280] accent-[#374151] cursor-pointer shrink-0"
                      />
                    ) : (
                      <input
                        type="radio"
                        name={`q_${question.id}`}
                        disabled={readOnly}
                        checked={checked}
                        onChange={() => !readOnly && onSelectChoice?.(choice.id, 'single')}
                        className="moodle-radio mt-[3px]"
                      />
                    )}

                    <div className="flex-1 flex items-start gap-1.5 text-[15px] leading-[1.55] text-[#1f2937]">
                      <span className="shrink-0 font-normal">{letter}.</span>
                      <RichContent text={choice.text} className="flex-1 min-w-0" />
                    </div>

                    {readOnly && showExplanation && choice.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-1" />
                    )}
                    {readOnly && showExplanation && checked && !choice.isCorrect && (
                      <XCircle className="w-4 h-4 text-[#dc2626] shrink-0 mt-1" />
                    )}
                  </label>
                );
              })}

              {!readOnly && answered && onClearChoice && (
                <div className="pt-1 pl-2">
                  <button
                    type="button"
                    onClick={onClearChoice}
                    className="text-[12.5px] text-[#2563eb] hover:underline"
                  >
                    {labels.clearChoice}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Review feedback / explanation */}
        {readOnly && showExplanation && (
          <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-[13.5px] text-[#78350f] space-y-1.5">
            {question.type !== 'short_answer' && (
              <div className="font-semibold text-[#15803d]">
                Đáp án đúng:{' '}
                {orderedChoices
                  .map((c, idx) => (c.isCorrect ? `${letterFromIndex(idx).toUpperCase()}. ${c.text}` : null))
                  .filter(Boolean)
                  .join(' | ') || 'Chưa cấu hình'}
              </div>
            )}
            {question.explanation && (
              <div className="flex items-start gap-2 pt-0.5">
                <Lightbulb className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" />
                <RichContent text={question.explanation} className="leading-relaxed" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
