import { Flag } from 'lucide-react';
import type { ExamLabels } from '../../utils/i18nExam';
import type { QuestionGrade } from '../../types/attempt';

interface QuestionMetaBoxProps {
  questionNumber: number;
  points: number;
  answered: boolean;
  flagged: boolean;
  labels: ExamLabels;
  onToggleFlag?: () => void;
  reviewGrade?: QuestionGrade;
}

export function QuestionMetaBox({
  questionNumber,
  points,
  answered,
  flagged,
  labels,
  onToggleFlag,
  reviewGrade,
}: QuestionMetaBoxProps) {
  let statusText = answered ? labels.answerSaved : labels.notYetAnswered;
  let statusColor = 'text-[#343a40]';

  if (reviewGrade) {
    if (reviewGrade.status === 'correct') {
      statusText = labels.correctLabel;
      statusColor = 'text-[#146c43] font-bold';
    } else if (reviewGrade.status === 'partial') {
      statusText = labels.partialLabel;
      statusColor = 'text-[#996500] font-bold';
    } else if (reviewGrade.status === 'incorrect') {
      statusText = labels.incorrectLabel;
      statusColor = 'text-[#b51f1f] font-bold';
    } else {
      statusText = labels.unansweredLabel;
      statusColor = 'text-[#596068]';
    }
  }

  return (
    <aside className="w-[154px] shrink-0 bg-[#f5f5f5] border border-[#d6d8db] rounded-[2px] p-3.5 text-[13px] leading-[1.5] text-[#343a40] space-y-2.5">
      <div className="text-[15px] font-bold text-[#b51f1f] pb-1.5 border-b border-[#e2e5e9]">
        {labels.questionTitle(questionNumber)}
      </div>

      <div className={statusColor}>{statusText}</div>

      <div>
        {reviewGrade
          ? labels.markResult(reviewGrade.earnedPoints, reviewGrade.maxPoints)
          : labels.markedOutOf(points)}
      </div>

      {onToggleFlag && (
        <button
          type="button"
          onClick={onToggleFlag}
          className={`inline-flex items-center gap-1.5 text-[13px] pt-1 ${
            flagged
              ? 'text-[#cc2222] font-bold'
              : 'text-[#343a40] hover:text-[#0f6cbf] hover:underline'
          }`}
        >
          <Flag
            className={`w-3.5 h-3.5 shrink-0 ${
              flagged ? 'fill-[#cc2222] text-[#cc2222]' : 'text-[#596068]'
            }`}
          />
          <span>{flagged ? labels.removeFlag : labels.flagQuestion}</span>
        </button>
      )}
    </aside>
  );
}
