import { useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-[3px] bg-white border border-[#9aa2aa] shadow-md overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#cfd4da] bg-[#f0f2f4]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#b51f1f]" />
            <h3 className="text-[14.5px] font-bold text-[#212529]">
              Thoát Safe Exam Browser
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-0.5 rounded-[2px] text-[#596068] hover:bg-[#dce0e5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handlePauseExit(e)} className="px-4 py-4 space-y-3.5">
          <p className="text-[13.5px] text-[#343a40] leading-relaxed">
            Bạn đang trong phiên thi <strong>{activeAttempt.examTitleSnapshot}</strong>.
            {needsPass
              ? ' Để thoát tạm thời khỏi chế độ khóa SEB, vui lòng nhập mật khẩu giáo viên.'
              : ' Bạn có thể lưu tạm để làm tiếp sau hoặc nộp bài ngay bây giờ.'}
          </p>

          {needsPass && (
            <div>
              <label className="block text-[13px] font-bold text-[#343a40] mb-1">
                Mật khẩu thoát SEB:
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
                className="classic-input w-full"
              />
              {error && <p className="mt-1 text-[12.5px] text-[#cc2222]">{error}</p>}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#e5e7eb]">
            <button type="button" onClick={handleClose} className="classic-btn">
              Tiếp tục làm bài
            </button>
            <button
              type="button"
              onClick={() => void submitAndFinish()}
              className="classic-btn-green"
            >
              Nộp bài ngay
            </button>
            <button type="submit" className="classic-btn-danger">
              Lưu tạm & Thoát
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
