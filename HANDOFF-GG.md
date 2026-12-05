# Bàn giao ca nhánh GG

Nhánh `GG` hoạt động độc lập song song với nhánh `CODEX` trên cùng kho GitHub. Tài liệu này ghi rõ:
1. Kết quả đọc hiểu & review ca làm việc mới nhất từ nhánh đối tác (`CODEX`).
2. Các thay đổi đã thực hiện trên nhánh `GG`.
3. Quy tắc phối hợp gộp nhánh chéo (`CODEX` ↔ `GG`) **không đẩy thẳng lên `main`** để bảo vệ công việc của nhau.

---

## 1. Báo cáo đọc code & Review nhánh `CODEX` (commit `b29412b`)

Đã thực hiện `git fetch origin`, đọc [HANDOFF-CODEX.md](HANDOFF-CODEX.md) và rà soát toàn bộ diff của commit `b29412b`:

- **Kiểm tra tài nguyên & đường dẫn**:
  - Đã chạy kiểm tra tự động toàn bộ **42 liên kết tệp nội bộ** (`image`, `video`, `links`) trong 12 bài của `thu-vien/guided-lessons.js` cùng toàn bộ **475 tệp** trong `thu-vien/catalog.json` đối chiếu với danh sách `routes` của `thu-vien/server.mjs` → **0 tệp thiếu, 0 đường dẫn bị chặn**.
- **Đánh giá logic `CODEX` vừa thêm & Các điểm `GG` đã hoàn thiện tiếp nối**:
  1. **Trình phát `slide.video` (`thu-vien/app.js`)**: `CODEX` bổ sung nhánh phát MP4 của lớp cho `spike-2/bai-6`, `spike-3/bai-1`, `spike-3/bai-9` hoạt động tốt. Nhánh `GG` giữ nguyên cấu trúc này và bổ sung thêm sự kiện `error` fallback phòng trường hợp trình duyệt thiếu codec video.
  2. **Nhãn mô tả trên danh sách bài**: Bản cũ gán cứng chuỗi `"5 slide · Có video"` cho mọi bài trong `guidedLessons`, dẫn tới bài `spike-2/bai-9` (*This Is Uphill* — chỉ dùng ảnh đồ thị, không có video) bị báo nhầm là có video. Nhánh `GG` đã đổi sang hệ thống badge động (`Hướng dẫn 5 bước` + đúng loại tệp thực tế `Ảnh` / `Video` / `Word`).
  3. **Tên tệp tải về trong `slide.links`**: Bản cũ gán cứng tên tải xuống `.llsp3` thành `'Broken-CNC.llsp3'`. Nhánh `GG` đã sửa lại để tự tra đúng tên tệp gốc trong `lesson.resources` cho cả `.llsp3` và `.sb3` khi `CODEX` thêm dự án mẫu ở các ca sau.
  4. **Hiển thị tiêu đề tiếng Việt**: `displayLessonTitle()` nay ưu tiên lấy tiêu đề có dấu từ `guidedLessons[key][0].title` để các bài `MR - Can dien tu`, `MR - Di chuyen vat`, `MR - Khoan tay`, `What is this_` hiển thị tên tiếng Việt chuẩn trên mọi màn hình.
- **Lưu ý chuyên môn từ `HANDOFF-CODEX.md` được bảo lưu nguyên vẹn**:
  - Các ghi chú cảnh báo giáo viên xác nhận trước buổi học ở `spike-2/bai-9` (khối đồ thị bị che một phần), `spike-2/bai-13` (ô tốc độ dãy số 9 và 200 vòng trên ảnh mẫu), `spike-3/bai-6` (đơn vị Newton chưa đổi sang gam) được giữ nguyên 100% trong `thu-vien/guided-lessons.js`.

---

## 2. Nhật ký thay đổi trên nhánh `GG` · 2026-12-05

### A. Sửa lỗi màu phông chữ & Độ tương phản
- **Nguyên nhân lỗi chữ tối trên nền tối**: Quy tắc `.lesson-page #stage { background: #132625; }` (thêm ở `73bce5d`) nằm sau `#stage:has(.guided-slide)` với cùng độ ưu tiên `(1, 1, 0)`, khiến nền slide hướng dẫn biến thành xanh đen `#132625` trong khi chữ vẫn mang màu tối (`#182e28` / `#334b42`).
- **Khắc phục trong `thu-vien/style.css`**:
  - Đưa `.lesson-page #stage:has(> .guided-slide)` xuống sau `.lesson-page #stage` và gán nền trắng `#ffffff`, màu chữ đậm `#0d211b` / `#1c352d` đạt chuẩn tương phản cao cho máy chiếu lớp học.
  - Khóa `color: #111827` cho `.ppt-mount` để hộp chữ mặc định trong PowerPoint không bị thừa kế chữ trắng từ `#stage`.
  - Bổ sung định dạng cho `.lede`, `figcaption`, `.note`, `.solution`, `<code>`, bảng và liên kết trong `.readable-body`.

### B. Nâng cấp giao diện & Luồng điều hướng dự án
- **Thanh điều hướng & Thẻ bài học (`thu-vien/index.html`, `thu-vien/style.css`)**: Thêm mục **Trang chủ**, hiển thị lớp đang lưu (`Vào học · G2`), gắn badge phân loại tài liệu và nhãn `Vừa mở` cho bài học gần nhất.
- **Luồng Vào học (`#hoc`)**: Ghi nhớ lớp vào `localStorage` (`stem-selected-class`) và bổ sung mục **Vào học trực tiếp theo giáo trình** cho toàn bộ các khóa LEGO SPIKE & Scratch.
- **Tìm kiếm toàn thư viện (`#tai-lieu`)**: Tìm xuyên suốt 11 giáo trình / 155 bài học ngay ở màn hình tổng quan; thêm bộ lọc `Có slide hướng dẫn` trong từng Level.
- **Trình chiếu liền mạch (`#player`)**: Lưu đúng số slide đang học (`?slide=N`) cho thẻ **Học tiếp**, thêm nút **‹ Bài trước / Bài tiếp ›**, nút **Qua Bài tiếp theo →** ở slide cuối và phím tắt `F` toàn màn hình.
- **Khởi chạy máy trạm & LAN (`thu-vien/server.mjs`, `Khoi-dong*.cmd`, `Mo-cong-LAN.cmd`)**: Đồng bộ `Khoi-dong.cmd` mở thư viện cổng `8766` (tự cài `npm ci --prefix thu-vien` nếu thiếu `node_modules`), mở tường lửa cổng `8766`, in IP mạng LAN, xử lý êm `EADDRINUSE` và thêm `/healthz`.

---

## 2B. Ca 2 · 2026-12-05 — Đồng bộ `CODEX` (`0880cca`) & Bổ sung tổng thể 76 ảnh sản phẩm

### Đồng bộ nhánh đối tác
- Đã chạy `git fetch origin --prune`, đọc mục **Ca tích hợp GG** trong [HANDOFF-CODEX.md](HANDOFF-CODEX.md), review diff commit `0880cca` (*làm mới `openLesson` khi đổi ngữ cảnh lớp `?lop=...` trên cùng một bài*) và gộp sạch vào nhánh `GG` (`1243f82..0880cca`).

### Trích xuất & bổ sung ảnh sản phẩm theo chuẩn `CODEX`
- **Nguyên tắc**: Chỉ trích xuất ảnh thật từ chính tệp học liệu gốc (`.pptx`, `.pdf`, ảnh gốc) của từng bài trong `thu-vien/media/`, tuyệt đối không sinh ảnh giả.
- **Quy trình lọc & rà soát**:
  - Tự động loại bỏ **42 mã băm ảnh template/logo lặp lại** (xuất hiện ở ≥ 3 tệp), ưu tiên ảnh sân khấu/mô hình thực tế ở slide 2–4 có tỷ lệ chuẩn, và rà soát trực quan toàn bộ ảnh mới qua 4 bảng đối chiếu (contact sheet).
  - Đã đối chiếu và tách thủ công trường hợp trùng tệp ở Scratch Level 1: gán đúng ảnh sân khấu trò chơi Pong cho `scratch-1/bai-9` (*PONG GAME*) và ảnh mặt đồng hồ Scratch hoàn thiện từ `B10.DONGHO.pptx` cho `scratch-1/bai-10` (*DONGHO*).
  - Chuẩn hóa 5 ảnh ví dụ `scratch-3` (`bai-7, 9, 10, 11, 13`) vào `thu-vien/products.json` để quản lý tập trung.
- **Kết quả độ phủ ảnh toàn thư viện**: Tăng từ **66/155** lên **142/155** bài có ảnh thật (bổ sung **76 ảnh mới** vào `thu-vien/products/` và `thu-vien/products.json`):
  - **LEGO SPIKE**: Bổ sung ảnh trang mục lục cho `spike-2/tai-lieu`, `spike-3/tai-lieu`, `spike-5/tai-lieu` (tất cả bài có học liệu của Level 2, 3, 5 đều có ảnh, trừ `spike-3/bai-8` chỉ có tệp Word chứa link YouTube).
  - **Scratch Level 1–6**: Phủ gần như toàn bộ bài giảng (Scratch Level 1: 13/13, Level 2: 9/9, Level 3: 16/16, Level 4: 14/17, Level 5: 18/19, Level 6: 16/17).
  - **Scratch Bootcamp**: 9/9 bài có ảnh sân khấu trò chơi thật.
  - **Đề thi Tin học trẻ**: 7/7 mục (Năm 2021–2026 và Đề thi bảng D1) có hình minh họa đề thi thật.
- **13 mục giữ nguyên ảnh biểu tượng mặc định (có căn cứ)**:
  - **7 bài trống chưa có tệp học liệu**: `spike-5/bai-10` đến `spike-5/bai-16` (`resources: []`).
  - **6 bài thuần văn bản không có hình riêng**: `spike-3/bai-8`, `scratch-4/bai-9`, `scratch-4/bai-11`, `scratch-4/bai-12`, `scratch-5/tài liệu chung`, `scratch-6/tài liệu chung`.
- **Cập nhật server ([thu-vien/server.mjs](thu-vien/server.mjs))**:
  - Mở rộng regex tuyến `products/` từ `/^products\/(?:spike|scratch)-\d+-bai-\d+\.(?:jpg|png|webp)$/` sang `/^products\/[a-z0-9-]+\.(?:jpg|png|webp)$/` để phục vụ an toàn các ảnh slugified của Bootcamp, Đề thi và Tài liệu chung (đã kiểm tra 142/142 đường dẫn trong `products.json` khớp route và tồn tại tệp thực tế).
- **Kiểm tra trên trình duyệt**: Đã mở kiểm tra `http://localhost:8767/#scratch-2` (9/9 thẻ), `#scratch-bootcamp` (9/9 thẻ), `#scratch-de-thi` (7/7 thẻ) và trang bìa `#scratch-2/bai-12` — 0 lỗi 404, 0 lỗi ảnh hỏng, 0 lỗi console.

---

## 3. Quy trình bàn giao ca chuẩn (Không đẩy thẳng lên `main`)

Vì cả hai bên cùng làm việc trên một tài khoản GitHub nhưng ở hai nhánh riêng (`CODEX` và `GG`), mọi ca làm việc bắt buộc tuân thủ quy trình sau:

1. **Tuyệt đối KHÔNG tự ý push hoặc merge thẳng lên `main`**:
   - Nhánh `main` chỉ dùng khi hai bên đã review chéo xong và có quyết định phát hành chính thức. Tự ý đẩy lên `main` sẽ gây lệch lịch sử và ảnh hưởng trực tiếp đến nhánh đang làm việc của bên kia.
2. **Đầu mỗi ca làm việc trên nhánh `GG`**:
   - Chạy `git fetch origin --prune`.
   - Đọc file bàn giao ca mới nhất của nhánh đối tác (`HANDOFF-CODEX.md` hoặc `HANDOFF-<TEN_NHANH>.md`), kiểm tra `git log --oneline GG..origin/CODEX` và `git diff GG...origin/CODEX` để nắm chính xác dự án đã tiến tới đâu.
   - Review kỹ logic, đường dẫn học liệu và giao diện của các commit mới bên `origin/CODEX`, sau đó **merge `origin/CODEX` vào nhánh `GG`** (`git checkout GG` → `git merge origin/CODEX`), xử lý xung đột hợp lý để bảo toàn thành quả của cả hai nhánh rồi kiểm thử lại trên trình duyệt.
3. **Cuối mỗi ca làm việc trên nhánh `GG`**:
   - Cập nhật kết quả review nhánh bạn + phần việc mới làm vào `HANDOFF-GG.md` (ghi rõ mã commit của nhánh bạn đã được đồng bộ vào `GG`).
   - Chỉ commit và đẩy lên đúng nhánh của mình (`origin/GG`), giữ nguyên `CODEX` và `main` sạch sẽ để bên kia chủ động đọc `HANDOFF-GG.md` và merge ngược từ `GG` sang nhánh của họ khi cần.
