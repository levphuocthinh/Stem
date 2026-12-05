# Bàn giao nhánh CODEX

Nhánh `CODEX` ghi lại phần việc Codex đã thực hiện để người tiếp quản có thể đọc nguồn, tái kiểm tra và phối hợp qua Git. `main` là nhánh được Render triển khai.

## 2026-12-05 · Bổ sung bài từ Word, ảnh và video

Thêm 5 slide hướng dẫn cho mỗi bài trong 8 bài SPIKE chưa có PDF hoặc PowerPoint. Nội dung nằm trong `thu-vien/guided-lessons.js`. `thu-vien/app.js` dùng chung trình chiếu kiểu Automate it!, hỗ trợ chiếu MP4 của lớp hoặc YouTube trong phần ví dụ và vẫn đưa các tệp gốc xuống cuối bài.

| Lớp | Bài | Nguồn code và lưu ý |
| --- | --- | --- |
| SPIKE Level 2 | 6 · Đá banh vào goal | Ảnh/video Goal của lớp. Mẫu code Main Program và hướng dẫn lắp lấy từ giáo án Goal! của LEGO Education. |
| SPIKE Level 2 | 9 · This Is Uphill | Uphill4.jpg và giáo án This Is Uphill. Một phần khối đồ thị bị che trong ảnh, cần đối chiếu mẫu SPIKE. |
| SPIKE Level 2 | 12 · Lego Color Sorting Robot | Bài mở rộng 1.docx, video Ukqfc0YqERA và Lap trinh chia mau.jpg. Mẫu lớp dùng cảm biến A, động cơ B. |
| SPIKE Level 2 | 13 · Con dụ | Link lắp ráp và lập trình.docx và lap trinh.jpg. Số tốc độ trong ảnh bất thường, chưa xác nhận cấu hình chạy. |
| SPIKE Level 3 | 1 · Di chuyển vật | Các ảnh và video lớp. Ảnh 3.jpg ghi điều kiện khoảng cách B dưới 5 cm. Chưa có bản lắp từng bước. |
| SPIKE Level 3 | 6 · Cân điện tử | Link bài học.docx, video lớp và Can dien tu - Lap trinh.jpg. Mẫu đọc lực theo N, không có đổi sang gam. |
| SPIKE Level 3 | 8 · Brain Game | Link huong dan.docx và giáo án Brain Game chính thức. Slide dùng mã giả theo luật, liên kết tới khối lệnh chính thức. |
| SPIKE Level 3 | 9 · Khoan tay | Khoan tay.mp4 và Khoan tay - Lap trinh.jpg. Ảnh mẫu ghi C là động cơ, D là cảm biến lực. |

### Kiểm tra lại

1. Chạy `npm ci --prefix thu-vien` và `node thu-vien/server.mjs`.
2. Mở các bài trong bảng. Từ bìa, bấm **Bắt đầu bài học**, kiểm tra **Ví dụ thực tế**, **Thực hành**, **Lập trình** và **Tài liệu gốc**.
3. Đối chiếu URL, cổng, chiều quay và đơn vị với tài liệu dẫn dưới slide. Nội dung web được kiểm tra bằng trình duyệt. Cấu hình robot thật cần giáo viên xác nhận trước buổi học.
4. Sau khi nhập vào `main`, kiểm tra Render đã triển khai commit mới và mở trực tiếp ít nhất một bài có video và một slide code.

## Phối hợp với các nhánh sau

### 2026-12-05 · Kiểm tra Render và phát hành ảnh học liệu GG

- Kiểm tra trên Render sau PR #1 (`b996040`): chọn G2 và G3, xác nhận mỗi nút điểm danh trỏ đúng Google Sheet và mở tab mới; **Tiếp tục chọn bài** mở SPIKE Level 2 và Level 3 tương ứng. Google Sheets trả HTTP 401 khi truy cập không xác thực. Chưa xác nhận quyền sửa bảng và không ghi dữ liệu điểm danh thử.
- Tìm `phan loai theo mau` từ danh sách lớp G2 rồi mở Bài 12. Trình chiếu chuyển từ mục lập trình (slide 5/11) qua slide kiểm tra rồi quay lại, và bật được toàn màn hình. Tìm toàn thư viện bằng `can dien tu` trả đúng bài Cân điện tử.
- Đọc bàn giao GG và review commit `36a11db`. Bổ sung 76 ảnh, nâng danh mục lên 142 mục có ảnh, mở tuyến tên ảnh chứa chữ thường, chữ số và gạch nối. Đã đối chiếu khóa với danh mục và kiểm tra mã HTTP, loại nội dung của 142/142 ảnh trên máy thử. Một số mục dùng ảnh giống nhau; lần kiểm tra này chưa đối chiếu trực quan từng ảnh với tài liệu nguồn.
- Phát hành qua PR #2 theo ủy quyền của chủ dự án. Render đã phục vụ bản `ab97802`, danh mục ảnh khớp bản phát hành, 142/142 mục ảnh trả về thành công và `/healthz` trả `ok`.

### Ca tích hợp GG

- Đã đọc `HANDOFF-GG.md` tại commit `1243f82` và review diff với `origin/main`. Commit GG có trong workspace; tại thời điểm tích hợp GitHub chưa có ref `origin/GG`.
- Tích hợp nguyên lịch sử GG vào CODEX. Dữ liệu `thu-vien/guided-lessons.js` giữ nguyên; GG bổ sung giao diện tương phản, tìm toàn thư viện, tiếp tục theo số slide, xử lý lỗi phát MP4 và tên tải đúng theo tài nguyên.
- Sửa trên CODEX trường hợp mở cùng bài với ngữ cảnh lớp khác để tiêu đề và liên kết bài trước/sau cập nhật. Đã kiểm tra chuyển URL bài 12 sang lớp G2, slide code, mở Word, tìm `can dien tu` và endpoint `/healthz` trên máy.
- Mỗi ca đọc bàn giao và review nhánh đối tác trước khi tích hợp trên nhánh của mình. Mở PR để chủ dự án duyệt. Chỉ sau khi được chủ dự án đồng ý mới merge `main` và xác minh Render.

1. Trước khi bắt đầu, chạy `git fetch origin`. Đọc file bàn giao ở nhánh liên quan và xem `git log --oneline origin/main..origin/TEN_NHANH` cùng `git diff origin/main...origin/TEN_NHANH`.
2. Làm trong nhánh của người phụ trách. Mỗi phần việc ghi lại mục tiêu, tệp đã sửa, nguồn học liệu, cách kiểm tra và phần còn thiếu vào file bàn giao của nhánh. Codex cập nhật file này trên nhánh `CODEX`.
3. Khi phối hợp, dùng commit hoặc PR để trao đổi thay đổi. Đọc diff và ghi rõ mục nào đã áp dụng, mục nào còn cần đối chiếu, đặc biệt khi có hai nhánh cùng sửa một bài.
4. Trước khi merge vào `main`, rà nguồn, mở thử luồng đã sửa và xử lý xung đột mà vẫn giữ nội dung có căn cứ của cả hai bên. Sau merge, xác minh phiên bản Render và cập nhật kết quả bàn giao. Các PR tương lai cần được review theo nội dung thực tế khi có nhánh mới.
