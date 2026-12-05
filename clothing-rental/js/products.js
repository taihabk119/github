/* =========================================================
   DỮ LIỆU SẢN PHẨM & CẤU HÌNH CỬA HÀNG
   Sửa file này để thay tên shop, số điện thoại, sản phẩm.
   - image: đường dẫn ảnh, ví dụ "images/vay-cuoi-01.jpg".
     Để trống "" thì web tự hiện khung màu thay ảnh.
   - pricePerDay: giá thuê 1 ngày (VNĐ)
   - deposit: tiền cọc (VNĐ), hoàn lại khi trả đồ
   ========================================================= */

const SHOP = {
  name: "Mây Closet",
  slogan: "Thuê đồ đẹp – Tỏa sáng mọi dịp",
  phone: "0900 000 000",
  zalo: "0900000000",            // số Zalo, viết liền
  messenger: "",                  // username fanpage, ví dụ "maycloset" → m.me/maycloset
  email: "lienhe@maycloset.vn",
  address: "123 Đường ABC, Quận 1, TP. Hồ Chí Minh",
  openHours: "8:30 – 21:00 hằng ngày",
  minDays: 1,
  maxDays: 14,
  // Thuê từ ngày thứ 4 trở đi giảm giá
  longRentDiscount: { fromDay: 4, percent: 30 },
};

const CATEGORIES = [
  { id: "all",      name: "Tất cả" },
  { id: "vay-cuoi", name: "Váy cưới" },
  { id: "ao-dai",   name: "Áo dài" },
  { id: "dam-tiec", name: "Đầm dạ hội" },
  { id: "vest",     name: "Vest nam" },
  { id: "ky-yeu",   name: "Kỷ yếu – Sự kiện" },
  { id: "co-trang", name: "Cổ trang – Chụp ảnh" },
];

const PRODUCTS = [
  { id: 1,  name: "Váy cưới đuôi cá ren Pháp", category: "vay-cuoi", pricePerDay: 1500000, deposit: 5000000, sizes: ["S","M","L"],        colors: ["Trắng ngà"], tag: "Bán chạy", image: "", desc: "Ren Pháp đính pha lê thủ công, dáng đuôi cá tôn đường cong. Phù hợp lễ cưới, chụp pre-wedding." },
  { id: 2,  name: "Váy cưới công chúa xòe",    category: "vay-cuoi", pricePerDay: 1200000, deposit: 4000000, sizes: ["S","M","L","XL"],   colors: ["Trắng"],     tag: "",         image: "", desc: "Chân váy xòe nhiều tầng voan, cúp ngực ôm. Kèm voan cài tóc." },
  { id: 3,  name: "Áo dài cưới đỏ thêu phượng", category: "ao-dai",  pricePerDay: 500000,  deposit: 1500000, sizes: ["S","M","L"],        colors: ["Đỏ"],        tag: "Mới",      image: "", desc: "Gấm đỏ thêu phượng vàng, kèm khăn đóng. Dùng cho lễ ăn hỏi, vu quy." },
  { id: 4,  name: "Áo dài lụa trơn pastel",     category: "ao-dai",  pricePerDay: 200000,  deposit: 500000,  sizes: ["S","M","L","XL"],   colors: ["Hồng","Xanh ngọc","Kem"], tag: "", image: "", desc: "Lụa mềm, nhẹ, lên ảnh trong trẻo. Hợp chụp Tết, kỷ yếu, sự kiện." },
  { id: 5,  name: "Đầm dạ hội đính sequin",     category: "dam-tiec", pricePerDay: 600000, deposit: 2000000, sizes: ["S","M","L"],        colors: ["Bạc","Đen"], tag: "Hot",      image: "", desc: "Sequin lấp lánh dưới đèn, xẻ tà nhẹ. Dành cho gala, tiệc cuối năm." },
  { id: 6,  name: "Đầm satin trễ vai",          category: "dam-tiec", pricePerDay: 400000, deposit: 1200000, sizes: ["XS","S","M","L"],   colors: ["Đỏ rượu","Xanh navy"], tag: "", image: "", desc: "Satin bóng mềm, trễ vai thanh lịch. Đi tiệc cưới, sinh nhật." },
  { id: 7,  name: "Vest nam slim-fit 3 món",    category: "vest",    pricePerDay: 450000,  deposit: 1500000, sizes: ["M","L","XL","XXL"], colors: ["Đen","Xanh than","Xám"], tag: "Bán chạy", image: "", desc: "Áo vest, gile, quần âu. Kèm cà vạt hoặc nơ tùy chọn." },
  { id: 8,  name: "Vest chú rể trắng",          category: "vest",    pricePerDay: 550000,  deposit: 2000000, sizes: ["M","L","XL"],       colors: ["Trắng"],     tag: "",         image: "", desc: "Vest trắng ve bóng, phối cùng váy cưới. Kèm nơ và cài áo." },
  { id: 9,  name: "Áo cử nhân + mũ tốt nghiệp", category: "ky-yeu",  pricePerDay: 80000,   deposit: 200000,  sizes: ["S","M","L","XL"],   colors: ["Đen","Xanh"], tag: "",        image: "", desc: "Bộ đầy đủ áo, mũ, dây tua. Giảm giá khi thuê theo lớp." },
  { id: 10, name: "Đồng phục kỷ yếu nữ sinh",   category: "ky-yeu",  pricePerDay: 60000,   deposit: 150000,  sizes: ["S","M","L"],        colors: ["Trắng – Xanh"], tag: "",      image: "", desc: "Áo sơ mi, chân váy xếp ly, nơ. Đặt số lượng lớn có ưu đãi." },
  { id: 11, name: "Nhật Bình cung đình Huế",    category: "co-trang", pricePerDay: 350000, deposit: 1000000, sizes: ["Freesize"],         colors: ["Vàng","Xanh lam"], tag: "Mới", image: "", desc: "Phục dựng trang phục cung đình, kèm mấn. Chụp ảnh cổ phục, lễ hội." },
  { id: 12, name: "Hanbok truyền thống",        category: "co-trang", pricePerDay: 250000, deposit: 800000,  sizes: ["S","M","L"],        colors: ["Hồng – Trắng"], tag: "",      image: "", desc: "Hanbok voan xòe, phù hợp chụp ảnh concept, du lịch." },
];
