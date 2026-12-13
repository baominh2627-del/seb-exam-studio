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
    <div
      className={`bg-[#fdf0ee] border-[1.5px] border-[#d97062] rounded-[10px] px-4 py-3.5 flex items-center justify-between gap-2 shadow-sm ${
        isCritical && !hidden ? 'ring-2 ring-[#dc2626]/35' : ''
      }`}
    >
      <div className="flex items-baseline gap-2.5 min-w-0">
        <span className="text-[14px] text-[#374151] whitespace-nowrap">
          {labels.timeLeft}
        </span>
        <span
          className={`text-[21px] font-bold tracking-tight tabular-nums leading-none ${
            hidden
              ? 'text-[#9ca3af]'
              : isCritical
                ? 'text-[#dc2626] animate-pulse'
                : isWarning
                  ? 'text-[#b91c1c]'
                  : 'text-[#111827]'
          }`}
        >
          {hidden ? '••:••:••' : formatCountdown(remainingSeconds)}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleHidden}
        className="text-[14px] text-[#2563eb] hover:underline font-medium shrink-0"
      >
        {hidden ? labels.show : labels.hide}
      </button>
    </div>
  );
}
