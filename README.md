# IJC START! — Website Tĩnh Chào Mừng Tân Sinh Viên K47 (AJC)

Dự án web tĩnh (HTML5 / CSS3 / Vanilla JavaScript — không cần backend) được dựng lại sát theo bản thiết kế pixel-art từ Canva của bạn.

## 1. Cấu trúc thư mục
- `index.html`: Giao diện chính (bầu trời pixel, tòa nhà AJC, bảng Nổi bật, thanh tìm kiếm, bong bóng chào K47, hàng thư mục & khung đọc chi tiết).
- `css/style.css`: Hệ thống màu sắc chuẩn theo Guideline (`#cb0400`, `#ffc62f`, `#fddf81`, `#29b13b`, `#81da5a`, `#088efd`, `#a2d8fc`, `#f7a4d0`, `#d1a6fc`) và hiệu ứng cửa sổ thư mục.
- `js/data.js`: **File dữ liệu nội dung** — nơi bạn có thể sửa đổi tiêu đề, đoạn mô tả, thẻ thông tin của toàn bộ 6 thư mục (`TRANG CHỦ`, `KHÁM PHÁ IJC`, `HỌC TẬP`, `ĐỜI SỐNG SINH VIÊN`, `TIN TỨC`, `TÂN SINH VIÊN`).
- `js/app.js`: Xử lý tương tác (chuyển thư mục, xoay carousel `<` `>`, phân trang mục con, phóng to/thu nhỏ khung đọc toàn màn hình, tìm kiếm nhanh).
- `fonts/`: Thư mục dự phòng nếu bạn có sẵn file font `DeArPix.ttf` và `rOcOoiLinotte.ttf`.

## 2. Cách chạy trực tiếp trên máy
1. Giải nén file `ijc-start-web.zip`.
2. Nhấp đúp vào file `index.html` để mở trực tiếp bằng trình duyệt (Chrome, Edge, Safari, Firefox) — không cần cài đặt server.

## 3. Cách đưa lên mạng miễn phí (Deploy)
Bạn có thể upload thư mục này lên **GitHub Pages**, **Netlify** (kéo thả thư mục vào app.netlify.com/drop) hoặc **Vercel** để lấy link chia sẻ ngay cho tân sinh viên K47.
