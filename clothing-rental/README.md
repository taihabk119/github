# Website cho thuê trang phục – Thư Xinh

Web tĩnh (HTML/CSS/JS) + trang quản trị `/admin` (Decap CMS) để chủ shop tự thêm đồ, sửa giá, đăng ảnh.

## Cấu trúc
- `index.html`, `css/`, `js/app.js`: giao diện web
- `data/products.json`: danh sách trang phục (sửa qua `/admin`)
- `data/shop.json`: tên shop, hotline, Zalo, địa chỉ, chính sách giảm giá (sửa qua `/admin`)
- `images/`: ảnh; ảnh chủ shop tải lên nằm trong `images/uploads/`
- `admin/`: trang quản trị (`config.yml` khai báo các ô nhập liệu)
- `../netlify.toml`: báo Netlify chạy web trong thư mục này

## Cài đặt (làm 1 lần)
1. **Gộp code vào nhánh `main`** (file `admin/config.yml` đang trỏ tới `main`).
2. **Đưa web lên Netlify:** app.netlify.com → Add new site → Import an existing project → GitHub → chọn repo `taihabk119/github`, nhánh `main` → Deploy. (`netlify.toml` đã khai báo sẵn thư mục.)
3. **Tạo GitHub OAuth App:** GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: địa chỉ web trên Netlify (ví dụ `https://thuxinh.netlify.app`)
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - Tạo xong: chép **Client ID**, bấm Generate để lấy **Client secret**.
4. **Gắn vào Netlify:** Site configuration → Access & security → OAuth → Install provider → GitHub → dán Client ID và Client secret.
5. **Cấp quyền cho chủ shop:** chủ shop tạo tài khoản GitHub miễn phí → repo Settings → Collaborators → Add people → mời tài khoản đó (quyền Write). Chủ shop mở email chấp nhận lời mời.
6. Vào `https://<web>/admin` → Đăng nhập bằng GitHub → dùng được.

Mỗi lần chủ shop bấm **Công bố**, Netlify tự cập nhật web sau khoảng 1–2 phút.

## Lưu ý
- Danh mục cố định ở 2 nơi: `js/app.js` (biến `CATEGORIES`) và `admin/config.yml` (ô "Danh mục"). Đổi thì đổi cả hai.
- Chạy thử trên máy: cần chạy qua server (ví dụ `python3 -m http.server` trong thư mục này), mở file trực tiếp sẽ không tải được dữ liệu.
- Repo này còn chứa code khác; nên tách web sang repo riêng để chủ shop chỉ có quyền vào đúng web của mình.
- Đơn hàng chưa tự lưu về shop: khách gửi nội dung đơn qua Zalo.
