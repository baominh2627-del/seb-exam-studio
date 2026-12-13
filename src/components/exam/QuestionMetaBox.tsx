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
  let statusColor = 'text-[#374151]';

  if (reviewGrade) {
    if (reviewGrade.status === 'correct') {
      statusText = labels.correctLabel;
      statusColor = 'text-[#15803d] font-semibold';
    } else if (reviewGrade.status === 'partial') {
      statusText = labels.partialLabel;
      statusColor = 'text-[#b45309] font-semibold';
    } else if (reviewGrade.status === 'incorrect') {
      statusText = labels.incorrectLabel;
      statusColor = 'text-[#b91c1c] font-semibold';
    } else {
      statusText = labels.unansweredLabel;
      statusColor = 'text-[#6b7280] font-medium';
    }
  }

  return (
    <aside className="w-[146px] shrink-0 bg-[#f8f9fa] border border-[#dee2e6] rounded-[6px] p-3.5 text-[12.5px] leading-[1.45] text-[#374151] space-y-2.5">
      <div className="text-[14px] font-bold text-[#b91c1c]">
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
          className={`inline-flex items-center gap-1.5 text-[12.5px] transition-colors pt-0.5 ${
            flagged
              ? 'text-[#dc2626] font-medium'
              : 'text-[#4b5563] hover:text-[#111827]'
          }`}
        >
          <Flag
            className={`w-3.5 h-3.5 shrink-0 ${
              flagged ? 'fill-[#dc2626] text-[#dc2626]' : 'text-[#6b7280]'
            }`}
          />
          <span>{flagged ? labels.removeFlag : labels.flagQuestion}</span>
        </button>
      )}
    </aside>
  );
}
