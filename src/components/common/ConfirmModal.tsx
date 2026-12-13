import { X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e5e7eb]">
          <h3 className="text-[16px] font-semibold text-[#1f2937]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded text-[#6b7280] hover:bg-[#f3f4f6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 text-[14.5px] leading-relaxed text-[#4b5563] whitespace-pre-line">
          {description}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-[#f8f9fa] border-t border-[#e5e7eb]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#d1d5db] bg-white text-[14px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold text-white transition-colors ${
              danger
                ? 'bg-[#dc2626] hover:bg-[#b91c1c]'
                : 'bg-[#1b8a5a] hover:bg-[#157347]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
