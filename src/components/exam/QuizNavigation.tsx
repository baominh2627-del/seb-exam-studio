import type { ExamLabels } from '../../utils/i18nExam';
import type { QuestionGrade } from '../../types/attempt';

export interface NavTileItem {
  questionId: string;
  number: number;
  answered: boolean;
  flagged: boolean;
  active: boolean;
  reviewGrade?: QuestionGrade;
}

interface QuizNavigationProps {
  items: NavTileItem[];
  labels: ExamLabels;
  footerActionLabel: string;
  onSelectTile: (questionIndex: number) => void;
  onFooterAction: () => void;
}

export function QuizNavigation({
  items,
  labels,
  footerActionLabel,
  onSelectTile,
  onFooterAction,
}: QuizNavigationProps) {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-4 shadow-sm">
      <h2 className="text-[16px] font-bold text-[#1f2937] mb-3.5">
        {labels.quizNavigation}
      </h2>

      <div className="grid grid-cols-6 gap-[7px]">
        {items.map((item, idx) => {
          let bottomStripClass = 'bg-white';
          if (item.reviewGrade) {
            if (item.reviewGrade.status === 'correct') bottomStripClass = 'bg-[#198754]';
            else if (item.reviewGrade.status === 'partial') bottomStripClass = 'bg-[#d97706]';
            else if (item.reviewGrade.status === 'incorrect') bottomStripClass = 'bg-[#dc2626]';
            else bottomStripClass = 'bg-[#e5e7eb]';
          } else if (item.answered) {
            bottomStripClass = 'bg-[#6b7280]';
          }

          return (
            <button
              key={item.questionId}
              type="button"
              onClick={() => onSelectTile(idx)}
              title={`Câu ${item.number}${item.flagged ? ' (Đã cắm cờ)' : ''}${
                item.answered ? ' (Đã trả lời)' : ' (Chưa trả lời)'
              }`}
              className={`relative h-[40px] rounded-[5px] overflow-hidden flex flex-col bg-white transition-all ${
                item.active
                  ? 'border-[2px] border-[#374151] shadow-sm'
                  : 'border border-[#9ca3af] hover:border-[#374151]'
              }`}
            >
              {/* Moodle red corner flag indicator */}
              {item.flagged && (
                <span
                  className="absolute top-0 right-0 w-0 h-0 border-t-[9px] border-l-[9px] border-t-[#dc2626] border-l-transparent pointer-events-none"
                  aria-hidden="true"
                />
              )}

              <span className="flex-1 w-full flex items-center justify-center text-[13px] font-medium text-[#1f2937] leading-none">
                {item.number}
              </span>
              <span className={`w-full h-[13px] shrink-0 ${bottomStripClass}`} />
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-1">
        <button
          type="button"
          onClick={onFooterAction}
          className="text-[14px] text-[#2563eb] hover:underline font-medium"
        >
          {footerActionLabel}
        </button>
      </div>
    </div>
  );
}
