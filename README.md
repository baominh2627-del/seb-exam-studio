# SEB Exam Studio (Desktop App)

Ứng dụng Windows Desktop mô phỏng chuẩn **Safe Exam Browser (SEB) + Moodle Quiz** giúp bạn tự tạo bài kiểm tra, nhập đề hàng loạt từ Word/AI và vào thi như học sinh hoàn toàn offline.

## Tính năng chính

- **Phòng thi SEB chuẩn Moodle:** Thanh tiêu đề SEB, header bài thi, hộp thông tin `Question N` + cắm cờ `Flag question`, khung đề xanh nhạt hỗ trợ công thức **KaTeX/LaTeX** (`$...$`, `$$...$$`) và hình ảnh, đồng hồ đếm ngược có nút `Hide`, lưới `Quiz navigation` 6 cột, nút `Next page` / `Finish attempt...`, và thanh tác vụ SEB đáy màn hình (đồng hồ, pin, Wi-Fi, nút thoát).
- **2 chế độ bảo mật SEB:**
  - **Cửa sổ mô phỏng (`Windowed`):** Giống ảnh mẫu, chặn copy/chuột phải/DevTools, ghi nhận cảnh báo khi chuyển cửa sổ.
  - **Khóa toàn màn hình (`Kiosk`):** Khóa fullscreen luôn trên cùng, chặn `Alt+F4`, yêu cầu mật khẩu thoát (mặc định `1234`, có thể đổi theo từng đề). Phím tắt thoát khẩn cấp: `Ctrl + Shift + Q`.
- **Trình tạo & sửa đề (`Exam Studio`):** Hỗ trợ 4 dạng câu hỏi (Trắc nghiệm 1 đáp án, Nhiều đáp án, Đúng/Sai, Điền đáp án ngắn), thanh chèn nhanh ký hiệu (`→`, `↔`, `⊆`, `∪`, `∩`, `Δ`, `$...$`), chèn/dán ảnh `Ctrl+V` và khung xem trước trực tiếp.
- **Nhập đề nhanh hàng loạt:** Copy/paste trực tiếp từ Word/TXT/ChatGPT/Gemini (hỗ trợ đánh dấu `*`, dòng `Đáp án: B`, hoặc bảng đáp án cuối đề `ĐÁP ÁN: 1B 2A...`).
- **Tự động lưu & Chấm điểm:** Lưu nháp tự động liên tục, màn hình `Summary of attempt`, chấm điểm tự động và màn hình `Review` xem lại kèm lời giải & lịch sử thi.
- **Xuất / Nhập file `.sebexam.json`:** Đóng gói đề kèm hình ảnh để sao lưu hoặc chia sẻ sang máy khác.

## Lệnh chạy & đóng gói

```powershell
# Chạy chế độ phát triển (Hot Reload + Electron)
npm run dev

# Build và chạy ứng dụng Desktop Electron
npm start

# Chạy kiểm tra TypeScript & Unit Tests
npm run typecheck
npm test

# Đóng gói file chạy Windows Portable (.exe) vào thư mục release/
npm run package
```

## Nơi lưu dữ liệu cục bộ

Toàn bộ bài kiểm tra, ảnh đính kèm, lịch sử làm bài và cài đặt được lưu dưới dạng JSON nguyên tử (atomic) tại:
`%APPDATA%\seb-exam-studio\seb-exam-studio-data\`
