import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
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
      <div className="w-full max-w-md rounded-[3px] bg-white border border-[#9aa2aa] shadow-md overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#cfd4da] bg-[#f0f2f4]">
          <h3 className="text-[14.5px] font-bold text-[#212529]">Cài đặt hệ thống</h3>
          <button
            type="button"
            onClick={() => setShowSettingsModal(false)}
            className="p-0.5 rounded-[2px] text-[#596068] hover:bg-[#dce0e5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="px-4 py-4 space-y-3.5">
          <div>
            <label className="block text-[13px] font-bold text-[#343a40] mb-1">
              Tiêu đề hệ thống hiển thị trên thanh trên:
            </label>
            <input
              type="text"
              value={systemTitle}
              onChange={(e) => setSystemTitle(e.target.value)}
              className="classic-input w-full"
            />
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#343a40] mb-1">
              Tên thí sinh mặc định:
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="classic-input w-full"
            />
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#343a40] mb-1">
              Mật khẩu thoát Kiosk mặc định:
            </label>
            <input
              type="text"
              value={quitPassword}
              onChange={(e) => setQuitPassword(e.target.value)}
              className="classic-input w-full"
            />
            <p className="mt-1 text-[12px] text-[#596068]">
              Phím tắt thoát khẩn cấp: <span className="font-mono font-bold">Ctrl + Shift + Q</span>
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#e5e7eb]">
            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="classic-btn"
            >
              Hủy
            </button>
            <button type="submit" className="classic-btn-green">
              Lưu cài đặt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
