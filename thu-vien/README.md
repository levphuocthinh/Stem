# Thư viện bài giảng STEM Square

Chạy Khoi-dong-thu-vien.cmd ở thư mục STEM rồi mở http://localhost:8766/.
Website cần Node.js. Học liệu gốc đã được sao chép vào thư mục media nên việc trình chiếu không phụ thuộc các thư mục nguồn trong Downloads.

Danh mục đi theo giáo trình, Level và bài. Với SPIKE, thư mục bài quyết định thứ tự khi số bài trong tên tệp hoặc trên slide khác số bài của thư mục. Với Scratch, các tệp đánh số cùng bài được nhóm lại và giữ nguyên tên tệp gốc. Bootcamp và đề thi có mục riêng.

PDF và PowerPoint mở trong trình chiếu. Phím trái và phải chuyển trang, và ô Trang cho phép nhảy đến một trang cụ thể. PowerPoint được dựng tĩnh trong trình duyệt. Hiệu ứng, font, video nhúng và các bố cục đặc biệt có thể khác PowerPoint gốc. Dùng nút Tải tệp gốc để mở bằng ứng dụng phù hợp.

## Bổ sung học liệu

- Thêm tệp vào thư mục bài tương ứng trong bộ nguồn, hoặc thêm thư mục bài mới theo mẫu tên của Level. Sau đó chạy `python thu-vien/nhap-hoc-lieu.py` từ thư mục STEM. Script nhận thêm tham số thư mục cha nếu nguồn được chuyển khỏi Downloads.
- Tên bốn thư mục nguồn được đặt trong `thu-vien/nhap-hoc-lieu.py`. Cập nhật các tên này khi nhận một bản xuất mới. Script tạo lại `catalog.json` và sao chép tệp mới hoặc đã sửa. Tệp nguồn không bị ghi đè.
- Với bài cần soạn riêng như Automate it!, thêm trang bài học riêng rồi liên kết trong danh mục và trình chiếu.
- Nếu cài lại thư viện JavaScript, chạy `npm ci --prefix thu-vien`. Nếu cập nhật bộ đọc PowerPoint, tạo lại gói trình duyệt bằng `npm run build:pptx --prefix thu-vien`.

## Lớp và ảnh sản phẩm

- Sửa danh sách lớp trong `classGroups` ở `app.js`. Mỗi lớp gồm mã, tên hiển thị, Level và URL bảng điểm danh. Trang chỉ dẫn người dùng sang Google Sheets, còn quyền truy cập do Google Sheets quản lý.
- Ảnh sản phẩm đặt trong `products/`. Thêm đường dẫn vào `products.json` theo khóa `id-level/id-bài` (ví dụ `spike-2/bai-1`). Chọn đúng ảnh mô hình hoặc sân khấu chạy thực tế của bài.
- Liên kết Học tiếp ghi nhớ bài mở gần đây trên trình duyệt đang dùng.
