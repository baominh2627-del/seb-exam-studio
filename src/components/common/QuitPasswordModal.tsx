import { useState, type FormEvent } from 'react';
import { Lock, LogOut, Send, X } from 'lucide-react';
import { useSessionStore } from '../../stores/useSessionStore';

export function QuitPasswordModal() {
  const showExitPrompt = useSessionStore((s) => s.showExitPrompt);
  const activeAttempt = useSessionStore((s) => s.activeAttempt);
  const closeExitPrompt = useSessionStore((s) => s.closeExitPrompt);
  const requiresQuitPassword = useSessionStore((s) => s.requiresQuitPassword);
  const verifyQuitPassword = useSessionStore((s) => s.verifyQuitPassword);
  const exitSessionWithoutSubmitting = useSessionStore((s) => s.exitSessionWithoutSubmitting);
  const submitAndFinish = useSessionStore((s) => s.submitAndFinish);

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!showExitPrompt || !activeAttempt) return null;

  const needsPass = requiresQuitPassword();

  const handlePauseExit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (needsPass && !verifyQuitPassword(password)) {
      setError('Mật khẩu thoát SEB không chính xác.');
      return;
    }
    setPassword('');
    setError('');
    await exitSessionWithoutSubmitting();
  };

  const handleClose = () => {
    setPassword('');
    setError('');
    closeExitPrompt();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e5e7eb] bg-[#f8f9fa]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#b91c1c]" />
            <h3 className="text-[15.5px] font-semibold text-[#1f2937]">
              Thoát Safe Exam Browser
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 rounded text-[#6b7280] hover:bg-[#e5e7eb]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handlePauseExit(e)} className="px-5 py-4 space-y-4">
          <p className="text-[14px] text-[#4b5563] leading-relaxed">
            Bạn đang trong phiên thi <strong>{activeAttempt.examTitleSnapshot}</strong>.
            {needsPass
              ? ' Để thoát tạm thời khỏi chế độ khóa SEB, vui lòng nhập mật khẩu giáo viên.'
              : ' Bạn có thể lưu tạm để làm tiếp sau hoặc nộp bài ngay bây giờ.'}
          </p>

          {needsPass && (
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1.5">
                Mật khẩu thoát SEB
              </label>
              <input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Nhập mật khẩu thoát (mặc định: 1234)"
                className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
              />
              {error && <p className="mt-1.5 text-[12.5px] text-[#dc2626]">{error}</p>}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 rounded-lg border border-[#d1d5db] bg-white text-[13.5px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
            >
              Tiếp tục làm bài
            </button>
            <button
              type="button"
              onClick={() => void submitAndFinish()}
              className="px-3.5 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-[13.5px] font-semibold text-white inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Nộp bài ngay
            </button>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-[13.5px] font-semibold text-white inline-flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lưu tạm & Thoát
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
