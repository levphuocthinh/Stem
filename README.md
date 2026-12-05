# STEM Square

Thư viện bài giảng **LEGO SPIKE** và **Scratch** của trung tâm STEM Square, hỗ trợ chọn lớp, liên kết điểm danh Google Sheets, tìm kiếm toàn bộ học liệu và trình chiếu trực tiếp (PDF, PowerPoint, Word, Video, bài học tương tác).

## Chạy trên máy

Cài Node.js 22, rồi chạy từ thư mục dự án:

```powershell
npm ci --prefix thu-vien
node thu-vien/server.mjs
```

Mở [thư viện STEM Square](http://localhost:8766/).

- Trên Windows, có thể bấm đúp `Khoi-dong.cmd` hoặc `Khoi-dong-thu-vien.cmd` (tự động cài `node_modules` nếu chạy lần đầu và mở trình duyệt).
- Để chia sẻ cho các máy học sinh cùng mạng Wi-Fi/LAN trong lớp, chạy `Mo-cong-LAN.cmd` bằng quyền Administrator (mở cổng `8766`), sau đó dùng địa chỉ `Dia chi mang LAN` in trên cửa sổ terminal.

## Tài liệu hướng dẫn & Phối hợp nhánh

- [Hướng dẫn cập nhật học liệu & lớp học](thu-vien/README.md)
- [Bàn giao nhánh CODEX](HANDOFF-CODEX.md)
- [Bàn giao nhánh GG](HANDOFF-GG.md)
