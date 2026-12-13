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
    <div className="classic-panel overflow-hidden">
      <div className="px-3.5 py-2 bg-[#f5f6f8] border-b border-[#d8dce0]">
        <h2 className="text-[14.5px] font-bold text-[#212529]">{labels.quizNavigation}</h2>
      </div>

      <div className="p-3.5">
        <div className="grid grid-cols-6 gap-[6px]">
          {items.map((item, idx) => {
            let topAreaClass = 'bg-white text-[#212529]';
            let bottomStripClass = 'bg-white';

            if (item.reviewGrade) {
              if (item.reviewGrade.status === 'correct') bottomStripClass = 'bg-[#198754]';
              else if (item.reviewGrade.status === 'partial') bottomStripClass = 'bg-[#d97706]';
              else if (item.reviewGrade.status === 'incorrect') bottomStripClass = 'bg-[#cc2222]';
              else bottomStripClass = 'bg-[#e2e5e9]';
            } else if (item.active) {
              topAreaClass = 'bg-white text-[#111827] font-bold';
              bottomStripClass = item.answered ? 'bg-[#6c757d]' : 'bg-white';
            } else if (item.answered) {
              topAreaClass = 'bg-[#e2e5e9] text-[#212529]';
              bottomStripClass = 'bg-[#6c757d]';
            } else if (item.visited) {
              topAreaClass = 'bg-[#e2e5e9] text-[#495057]';
              bottomStripClass = 'bg-[#c5cbd3]';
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
                className={`relative h-[38px] rounded-[2px] overflow-hidden flex flex-col ${
                  item.active
                    ? 'border-[2px] border-[#222222]'
                    : 'border border-[#8c939a] hover:border-[#222222]'
                }`}
              >
                {/* Red horizontal strip across top edge for flagged questions */}
                {item.flagged && (
                  <span
                    className="absolute top-0 left-0 right-0 h-[5px] bg-[#cc2222] pointer-events-none z-10"
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`flex-1 w-full flex items-center justify-center text-[12.5px] leading-none ${
                    item.flagged ? 'pt-[3px]' : ''
                  } ${topAreaClass}`}
                >
                  {item.number}
                </span>
                <span className={`w-full h-[12px] shrink-0 ${bottomStripClass}`} />
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 pt-2.5 border-t border-[#e5e7eb]">
          <button
            type="button"
            onClick={onFooterAction}
            className="text-[13.5px] text-[#0f6cbf] hover:underline"
          >
            {footerActionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
