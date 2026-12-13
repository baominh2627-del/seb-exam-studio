import { useEffect, useState, type FormEvent } from 'react';
import { Settings, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function AppSettingsModal() {
  const open = useAppStore((s) => s.showSettingsModal);
  const appSettings = useAppStore((s) => s.appSettings);
  const setShowSettingsModal = useAppStore((s) => s.setShowSettingsModal);
  const saveAppSettings = useAppStore((s) => s.saveAppSettings);

  const [studentName, setStudentName] = useState(appSettings.defaultStudentName);
  const [quitPassword, setQuitPassword] = useState(appSettings.defaultQuitPassword);
  const [systemTitle, setSystemTitle] = useState(appSettings.systemTitle);

  useEffect(() => {
    if (open) {
      setStudentName(appSettings.defaultStudentName);
      setQuitPassword(appSettings.defaultQuitPassword);
      setSystemTitle(appSettings.systemTitle);
    }
  }, [open, appSettings]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await saveAppSettings({
      defaultStudentName: studentName.trim() || 'Học sinh',
      defaultQuitPassword: quitPassword.trim() || '1234',
      systemTitle: systemTitle.trim() || 'Hệ thống thi trực tuyến',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e5e7eb] bg-[#f8f9fa]">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#1b8a5a]" />
            <h3 className="text-[15.5px] font-semibold text-[#1f2937]">Cài đặt chung</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowSettingsModal(false)}
            className="p-1 rounded text-[#6b7280] hover:bg-[#e5e7eb]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="px-5 py-4 space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#374151] mb-1">
              Tiêu đề hệ thống hiển thị trên Header
            </label>
            <input
              type="text"
              value={systemTitle}
              onChange={(e) => setSystemTitle(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#374151] mb-1">
              Tên thí sinh mặc định
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#374151] mb-1">
              Mật khẩu thoát Kiosk mặc định (khi tạo đề mới)
            </label>
            <input
              type="text"
              value={quitPassword}
              onChange={(e) => setQuitPassword(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5db] px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1b8a5a]"
            />
            <p className="mt-1 text-[12px] text-[#6b7280]">
              Phím tắt thoát khẩn cấp trong mọi phiên thi SEB: <kbd className="px-1.5 py-0.5 rounded bg-[#f3f4f6] border text-[#111827]">Ctrl + Shift + Q</kbd>
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="px-4 py-2 rounded-lg border border-[#d1d5db] bg-white text-[14px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1b8a5a] hover:bg-[#157347] text-[14px] font-semibold text-white"
            >
              Lưu cài đặt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
