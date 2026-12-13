import { Check, X } from 'lucide-react';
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
        <div className="bg-[#e7f3f5] border border-[#cfe3e8] rounded-[2px] px-6 py-5 min-h-[268px]">
          <RichContent
            text={question.prompt}
            imageAsset={question.imageAsset}
            className="text-[16.5px] leading-[1.68] text-[#212529]"
          />

          {question.type === 'multiple' && !readOnly && (
            <p className="mt-3 text-[13.5px] text-[#495057] italic">
              {labels.selectMultiple}
            </p>
          )}

          {question.type === 'short_answer' ? (
            <div className="mt-5 max-w-lg">
              <input
                type="text"
                disabled={readOnly}
                value={answer?.textAnswer ?? ''}
                onChange={(e) => onChangeText?.(e.target.value)}
                placeholder={labels.shortAnswerPlaceholder}
                className={`classic-input w-full py-2 text-[15.5px] ${
                  readOnly
                    ? reviewGrade?.status === 'correct'
                      ? '!border-[#198754] !bg-[#e8f7ee]'
                      : '!border-[#cc2222] !bg-[#fdeeee]'
                    : ''
                }`}
              />
              {readOnly && question.acceptedAnswers && question.acceptedAnswers.length > 0 && (
                <p className="mt-2 text-[14px] text-[#146c43] font-bold">
                  Đáp án đúng: {question.acceptedAnswers.join(' / ')}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5 pl-2 space-y-2.5">
              {orderedChoices.map((choice, idx) => {
                const checked = selectedIds.has(choice.id);
                const letter = letterFromIndex(idx);
                const isMulti = question.type === 'multiple';

                let reviewRowStyle = '';
                if (readOnly && showExplanation) {
                  if (choice.isCorrect) {
                    reviewRowStyle = 'bg-[#d4edda] border border-[#a3cfbb]';
                  } else if (checked && !choice.isCorrect) {
                    reviewRowStyle = 'bg-[#f8d7da] border border-[#f1aeb5]';
                  }
                }

                return (
                  <label
                    key={choice.id}
                    className={`flex items-start gap-2.5 px-2.5 py-1.5 rounded-[2px] ${
                      readOnly ? 'cursor-default' : 'cursor-pointer hover:bg-[#d9ebf0]/70'
                    } ${reviewRowStyle}`}
                  >
                    {isMulti ? (
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={checked}
                        onChange={() => !readOnly && onSelectChoice?.(choice.id, 'multiple')}
                        className="mt-[4px] w-[15px] h-[15px] accent-[#212529] cursor-pointer shrink-0"
                      />
                    ) : (
                      <input
                        type="radio"
                        name={`q_${question.id}`}
                        disabled={readOnly}
                        checked={checked}
                        onChange={() => !readOnly && onSelectChoice?.(choice.id, 'single')}
                        className="moodle-radio mt-[4px]"
                      />
                    )}

                    <div className="flex-1 flex items-start gap-1.5 text-[15.5px] leading-[1.55] text-[#212529]">
                      <span className="shrink-0">{letter}.</span>
                      <RichContent text={choice.text} className="flex-1 min-w-0" />
                    </div>

                    {readOnly && showExplanation && choice.isCorrect && (
                      <Check className="w-4 h-4 text-[#146c43] stroke-[2.5] shrink-0 mt-0.5" />
                    )}
                    {readOnly && showExplanation && checked && !choice.isCorrect && (
                      <X className="w-4 h-4 text-[#cc2222] stroke-[2.5] shrink-0 mt-0.5" />
                    )}
                  </label>
                );
              })}

              {!readOnly && answered && onClearChoice && (
                <div className="pt-1.5 pl-2">
                  <button
                    type="button"
                    onClick={onClearChoice}
                    className="text-[12.5px] text-[#0f6cbf] hover:underline"
                  >
                    {labels.clearChoice}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Classic Moodle yellow feedback box */}
        {readOnly && showExplanation && (
          <div className="rounded-[2px] border border-[#e6d18a] bg-[#fcf6dc] px-4 py-2.5 text-[13px] text-[#5c4807] space-y-1">
            {question.type !== 'short_answer' && (
              <div className="font-bold text-[#146c43]">
                Đáp án đúng:{' '}
                {orderedChoices
                  .map((c, idx) =>
                    c.isCorrect ? `${letterFromIndex(idx).toUpperCase()}. ${c.text}` : null
                  )
                  .filter(Boolean)
                  .join(' | ') || 'Chưa cấu hình'}
              </div>
            )}
            {question.explanation && (
              <div className="pt-0.5">
                <span className="font-bold">Giải thích: </span>
                <RichContent text={question.explanation} className="inline leading-relaxed" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
