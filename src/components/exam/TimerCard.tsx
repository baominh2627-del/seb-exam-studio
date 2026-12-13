import { formatCountdown } from '../../utils/format';
import type { ExamLabels } from '../../utils/i18nExam';

interface TimerCardProps {
  remainingSeconds: number;
  hidden: boolean;
  labels: ExamLabels;
  onToggleHidden: () => void;
}

export function TimerCard({
  remainingSeconds,
  hidden,
  labels,
  onToggleHidden,
}: TimerCardProps) {
  const isCritical = remainingSeconds <= 60;
  const isWarning = remainingSeconds <= 300;

  return (
    <div className="bg-[#fdf0ee] border border-[#d36a5c] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="text-[13.5px] text-[#343a40] whitespace-nowrap">
          {labels.timeLeft}
        </span>
        <span
          className={`text-[19px] font-bold tabular-nums leading-none ${
            hidden
              ? 'text-[#8c939a]'
              : isCritical
                ? 'text-[#cc2222]'
                : isWarning
                  ? 'text-[#b51f1f]'
                  : 'text-[#111827]'
          }`}
        >
          {hidden ? '••:••:••' : formatCountdown(remainingSeconds)}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleHidden}
        className="text-[12.5px] text-[#0f6cbf] hover:underline shrink-0 px-1.5 py-0.5 border border-[#d6c2bf] bg-white rounded-[2px]"
      >
        {hidden ? labels.show : labels.hide}
      </button>
    </div>
  );
}
