# Bàn giao nhánh GG

Nhánh `GG` ghi lại toàn bộ phần việc nhánh GG đã thực hiện (sửa lỗi hiển thị, nâng cấp giao diện tổng thể và tối ưu luồng chạy dự án) để `CODEX` hoặc các nhánh tiếp theo có thể đọc hiểu, đối chiếu code và phối hợp hai chiều trước khi review/merge lên `main` (nhánh triển khai Render).

---

## 1. Đọc hiểu & Kế thừa từ nhánh `CODEX` (`b29412b` / `main` `c9cb9ee`)

Trước khi thực hiện, nhánh `GG` đã tách từ `main` (`c9cb9ee`, đã gộp commit `b29412b` của `CODEX`) và đối chiếu [HANDOFF-CODEX.md](HANDOFF-CODEX.md):

- **Giữ nguyên 100% dữ liệu học liệu của `CODEX`**: Bảo toàn toàn bộ 8 bài hướng dẫn SPIKE mới trong `thu-vien/guided-lessons.js` (`spike-2/bai-6`, `bai-9`, `bai-12`, `bai-13` và `spike-3/bai-1`, `bai-6`, `bai-8`, `bai-9`) cùng nhánh render thẻ `<video>` MP4 cục bộ (`slide.video`) trong `renderGuidedSlide()`.
- **Đồng bộ tên bài hiển thị tiếng Việt có dấu**: `displayLessonTitle()` trong `thu-vien/app.js` nay ưu tiên lấy tiêu đề biên soạn từ `guidedLessons[key][0].title` để các bài có tên thư mục không dấu/viết tắt của `CODEX` (như `MR - Can dien tu`, `MR - Di chuyen vat`, `MR - Khoan tay`, `What is this_`) tự động hiển thị tên tiếng Việt chuẩn trên thẻ bài học, ô tìm kiếm, thanh tiêu đề và trang bìa.

---

## 2. Nhật ký thay đổi trên nhánh `GG` · 2026-12-05

### A. Sửa lỗi màu phông chữ & Tương phản trình chiếu
- **Nguyên nhân gốc rễ lỗi chữ tối trên nền tối**: Sau khi hợp nhất khung trình chiếu ở commit `73bce5d`, quy tắc `.lesson-page #stage { background: #132625; }` nằm dưới `#stage:has(.guided-slide)` với cùng độ ưu tiên `(1, 1, 0)`, làm nền của toàn bộ slide hướng dẫn bị đổi sang xanh đen `#132625` trong khi chữ tiêu đề và nội dung vẫn mang màu tối (`#182e28` / `#334b42`).
- **Cách khắc phục triệt để (`thu-vien/style.css`)**:
  - Đặt `.lesson-page #stage:has(> .guided-slide)` cùng nhóm với `.resource-slide`, `.content`, `.build` nằm sau `.lesson-page #stage`, đồng thời gán trực tiếp `background: #ffffff; color: var(--ink);` trên `.guided-slide` để luôn giữ nền sáng tinh khôi và chữ đậm sắc nét (`#0d211b` / `#1c352d` — tương phản đạt chuẩn máy chiếu lớp học).
  - Cố định `color: #111827` cho `.ppt-mount` để các hộp văn bản mặc định trong tệp PowerPoint không bị thừa kế chữ trắng của sân khấu tối `#stage`, trong khi thông báo lỗi `.ppt-error` vẫn dùng chữ sáng trên nền tối.
  - Bổ sung đầy đủ định dạng còn thiếu cho bài *Automate it!* và tài liệu Word khi nhúng trong thư viện (`.lede`, `figcaption`, `.note`, `.solution`, thẻ `<code>` inline, bảng biểu và liên kết `.readable-body a`).

### B. Nâng cấp giao diện tổng thể (UI/UX)
- Thiết lập hệ thống biến màu, bóng đổ, bo góc và phông chữ hệ thống rõ dấu tiếng Việt (hoạt động 100% offline cho phòng máy không có Internet).
- Thanh điều hướng trên cùng cố định (`sticky`), bổ sung liên kết **Trang chủ** và hiển thị mã lớp đang chọn (`Vào học · G2`).
- Thẻ bài học hiển thị nhãn phân loại trực quan (`Hướng dẫn 5 bước`, `97 slide lắp ráp`, `PDF`, `PowerPoint`, `Word`, `Video`) và nhãn `Vừa mở` cho bài học gần nhất.
- Slide hướng dẫn (`.guided-slide`) được trình bày lại với nhãn bước học dạng pill, danh sách bước thực hành đánh số nổi bật, khung mã giả dạng terminal độ tương phản cao.

### C. Tối ưu luồng điều hướng & Luồng chạy dự án
| Khu vực | Tệp thay đổi | Nội dung nâng cấp |
| --- | --- | --- |
| Vào học & Điểm danh (`#hoc`) | `thu-vien/app.js`, `thu-vien/style.css` | Lưu lớp đã chọn vào `localStorage` (`stem-selected-class`) kèm thanh vào nhanh cho lần truy cập sau; bổ sung khu vực **Vào học trực tiếp theo giáo trình** (đầy đủ SPIKE & Scratch) để các lớp ngoài G2/G3 không bị kẹt ở màn hình điểm danh. |
| Tìm kiếm toàn cục (`#tai-lieu`) | `thu-vien/index.html`, `thu-vien/app.js` | Thêm ô tìm kiếm xuyên suốt toàn bộ **11 giáo trình / 155 bài học** (tìm theo tên bài, tiêu đề tiếng Việt, nội dung slide hướng dẫn và tên tệp gốc) kèm bộ lọc nhanh `Có slide hướng dẫn` trong từng Level. |
| Trình chiếu liền mạch (`#player`) | `thu-vien/index.html`, `thu-vien/app.js` | Ghi nhớ đúng số trang đang học (`?slide=N`) cho thẻ **Học tiếp** ở trang chủ; thêm nút **‹ Bài trước / Bài tiếp ›** trên thanh bar và nút **Qua Bài tiếp theo →** khi học tới slide cuối; thêm phím tắt `F` bật/tắt toàn màn hình và số lượng trang trên từng mục lục. |
| Khởi chạy máy trạm, LAN & Render | `thu-vien/server.mjs`, `Khoi-dong.cmd`, `Khoi-dong-thu-vien.cmd`, `Mo-cong-LAN.cmd`, `README.md` | Đồng bộ `Khoi-dong.cmd` mở thư viện chính cổng `8766` (tự chạy `npm ci --prefix thu-vien` nếu thiếu `node_modules`); `Mo-cong-LAN.cmd` mở tường lửa cổng `8766`; `server.mjs` in địa chỉ IP mạng LAN, xử lý êm khi cổng đang chạy sẵn (`EADDRINUSE`) và thêm endpoint `/healthz` cho Render. |

---

## 3. Cách kiểm tra lại

1. Chạy `node --check thu-vien/app.js` và `node --check thu-vien/server.mjs`, sau đó khởi chạy `node thu-vien/server.mjs` (mặc định `http://localhost:8766/`, vẫn tương thích biến `PORT` của Render).
2. Kiểm tra màn hình từng bị lỗi màu chữ: mở `#spike-2/bai-1?slide=3` (*"Máy CNC làm gì trong xưởng?"*) và các bài hướng dẫn mới của `CODEX` (`#spike-2/bai-6`, `#spike-3/bai-6`, `#spike-3/bai-8`) — xác nhận chữ đậm rõ trên nền trắng, video MP4/YouTube và mã lệnh hiển thị tốt.
3. Kiểm tra luồng **Vào học** (`#hoc` → chọn `Lớp G2` → quay lại `#hoc` xem thanh lưu lớp → bấm vào danh sách bài và lọc `Có slide hướng dẫn`).
4. Kiểm tra ô tìm kiếm toàn thư viện tại `#tai-lieu` (gõ `"cân điện tử"` hoặc `"số hoàn hảo"`), kiểm tra chuyển tiếp cuối bài (**Qua Bài X →**) và thẻ **Học tiếp** tại trang chủ (`#`).

---

## 4. Quy tắc phối hợp hai chiều giữa `GG`, `CODEX` và các nhánh tương lai

1. **Đọc trước khi sửa**: Luôn chạy `git fetch origin`, đọc tất cả các tệp `HANDOFF-*.md` (`HANDOFF-CODEX.md`, `HANDOFF-GG.md`, và file bàn giao của nhánh mới nếu có), kiểm tra `git log --oneline origin/main..origin/<TEN_NHANH>` và `git diff` để nắm rõ phần việc bên kia đã làm.
2. **Phân vùng trách nhiệm để giảm xung đột (Conflict)**:
   - Khi cập nhật/bổ sung **nội dung bài giảng**: ưu tiên thêm vào `thu-vien/guided-lessons.js`, `thu-vien/products.json`, `thu-vien/catalog.json` theo đúng cấu trúc dữ liệu hiện tại (`title`, `lead`, `steps`, `code`, `image`, `youtube`, `video`, `credit`, `links`) — `app.js` và `style.css` của nhánh `GG` đã tự động dựng giao diện sáng, mục lục và tìm kiếm cho mọi bài mới mà không cần sửa lại CSS.
   - Khi nâng cấp **giao diện hoặc luồng khung (`app.js`, `style.css`, `index.html`)**: giữ tương thích ngược với tất cả khóa trong `guided-lessons.js`, cấu trúc `catalog.json` và cơ chế `PORT` của `thu-vien/server.mjs` trên Render, đồng thời tăng chuỗi `?v=...` trong `thu-vien/index.html` để làm mới bộ nhớ đệm trình duyệt.
3. **Review & Merge lên `main`**:
   - Chỉ merge lên `main` sau khi đã gộp đầy đủ thay đổi hợp lệ từ các nhánh đang hoạt động, kiểm tra cú pháp JS và mở thử trên trình duyệt cả bài có slide hướng dẫn, PDF, PowerPoint và Word.
   - Mỗi nhánh cập nhật nhật ký công việc của mình vào đúng tệp `HANDOFF-<TEN_NHANH>.md` để lịch sử bàn giao luôn minh bạch.
