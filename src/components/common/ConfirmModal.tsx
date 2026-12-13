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
      <div className="w-full max-w-md rounded-[3px] bg-white border border-[#9aa2aa] shadow-md overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f2f4] border-b border-[#cfd4da]">
          <h3 className="text-[14.5px] font-bold text-[#212529]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-0.5 rounded-[2px] text-[#596068] hover:bg-[#dce0e5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-4 text-[13.5px] leading-relaxed text-[#343a40] whitespace-pre-line">
          {description}
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-2.5 bg-[#f5f6f8] border-t border-[#d8dce0]">
          <button type="button" onClick={onCancel} className="classic-btn">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={danger ? 'classic-btn-danger' : 'classic-btn-green'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
