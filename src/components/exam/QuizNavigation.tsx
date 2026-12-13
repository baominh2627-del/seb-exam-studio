import type { ExamLabels } from '../../utils/i18nExam';
import type { QuestionGrade } from '../../types/attempt';

export interface NavTileItem {
  questionId: string;
  number: number;
  answered: boolean;
  visited?: boolean;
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
          let topAreaClass = 'bg-white text-[#1f2937]';
          let bottomStripClass = 'bg-white';

          if (item.reviewGrade) {
            if (item.reviewGrade.status === 'correct') bottomStripClass = 'bg-[#198754]';
            else if (item.reviewGrade.status === 'partial') bottomStripClass = 'bg-[#d97706]';
            else if (item.reviewGrade.status === 'incorrect') bottomStripClass = 'bg-[#dc2626]';
            else bottomStripClass = 'bg-[#e5e7eb]';
          } else if (item.active) {
            topAreaClass = 'bg-white text-[#111827] font-semibold';
            bottomStripClass = item.answered ? 'bg-[#6b7280]' : 'bg-white';
          } else if (item.answered) {
            topAreaClass = 'bg-[#e5e7eb] text-[#1f2937]';
            bottomStripClass = 'bg-[#6b7280]';
          } else if (item.visited) {
            topAreaClass = 'bg-[#e5e7eb] text-[#4b5563]';
            bottomStripClass = 'bg-[#cbd5e1]';
          }

          return (
            <button
              key={item.questionId}
              type="button"
              onClick={() => onSelectTile(idx)}
              title={`Câu ${item.number}${item.flagged ? ' (Đã cắm cờ)' : ''}${
                item.answered
                  ? ' (Đã trả lời)'
                  : item.visited
                    ? ' (Đã xem qua - Chưa trả lời)'
                    : ' (Chưa trả lời)'
              }`}
              className={`relative h-[40px] rounded-[5px] overflow-hidden flex flex-col transition-all ${
                item.active
                  ? 'border-[2px] border-[#374151] shadow-sm'
                  : 'border border-[#9ca3af] hover:border-[#374151]'
              }`}
            >
              {/* Red flag strip along the top edge of the tile */}
              {item.flagged && (
                <span
                  className="absolute top-0 left-0 right-0 h-[5px] bg-[#dc2626] pointer-events-none z-10"
                  aria-hidden="true"
                />
              )}

              <span
                className={`flex-1 w-full flex items-center justify-center text-[13px] font-medium leading-none ${
                  item.flagged ? 'pt-[3px]' : ''
                } ${topAreaClass}`}
              >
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
