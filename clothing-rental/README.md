# Website cho thuê trang phục – Mây Closet (bản mẫu)

Web tĩnh (HTML/CSS/JS), không cần server. Mở `index.html` là chạy.

## Tính năng
- Bộ sưu tập có lọc theo danh mục, tìm kiếm, sắp xếp giá
- Xem chi tiết: chọn size, màu, ngày nhận – ngày trả, tự tính tiền thuê + cọc
- Giảm giá thuê dài ngày (mặc định: từ ngày thứ 4 giảm 30%)
- Giỏ thuê (lưu trên trình duyệt), form đặt thuê, form đặt lịch thử đồ
- Sau khi gửi: tạo sẵn nội dung đơn để khách sao chép gửi qua Zalo
- Quy trình thuê, chính sách cọc, đánh giá, hỏi đáp, nút Zalo nổi
- Giao diện điện thoại

## Chỉnh sửa
Mọi thông tin nằm trong `js/products.js`:
- `SHOP`: tên shop, hotline, Zalo, địa chỉ, giờ mở cửa, mức giảm giá
- `CATEGORIES`: danh mục
- `PRODUCTS`: sản phẩm. Ảnh bỏ vào thư mục `images/`, ghi `image: "images/ten-anh.jpg"`
  (ảnh dọc tỉ lệ 3:4, khoảng 900×1200px). Để trống thì hiện khung màu.

Nội dung khác (chính sách, hỏi đáp, đánh giá) sửa trực tiếp trong `index.html`.

## Đưa lên mạng (miễn phí)
- Netlify Drop: kéo thả thư mục `clothing-rental` vào https://app.netlify.com/drop
- Hoặc GitHub Pages / Vercel

## Hạn chế của bản này
Đơn hàng chưa tự lưu về shop — khách gửi nội dung đơn qua Zalo.
Có thể nâng cấp: lưu đơn vào Google Sheets, gửi email, thanh toán cọc online, trang quản lý lịch thuê.
