# Tamda Express – bản dựng lại giao diện (bước 2)

Next.js 16 (App Router, TypeScript). Giữ nguyên cấu trúc URL của web gốc:
`/<slug>.html` cho danh mục, sản phẩm, nhãn hiệu, trang thông tin; `/index.php?dispatch=...` tự chuyển hướng
(auth.login_form → /login.html, checkout.cart → /cart.html, profiles.add → /register.html ...).
Ngôn ngữ `?sl=vi|en|cs` và tiền tệ `?currency=CZK|EUR` được nhớ bằng cookie như bản gốc.

## Chạy thử
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Cấu trúc
- `src/app/page.tsx` – trang chủ (banner, Quan tâm nhiều, Mini game, ô danh mục, newsletter, mạng xã hội)
- `src/app/[slug]/page.tsx` – bộ định tuyến: danh mục, sản phẩm, nhãn hiệu, Leták, Hàng mới về, Mini game,
  tìm kiếm, đăng nhập, đăng ký, giỏ hàng, yêu thích, trang tài khoản, trang thông tin
- `src/components/` – Header (mega menu), Footer, thẻ sản phẩm, lưới + sắp xếp/lọc/"Xem thêm", giỏ hàng...
- `src/lib/i18n.ts` – chuỗi giao diện vi/en/cs; `src/lib/catalog.ts` – truy cập dữ liệu
- `src/data/*.json` – dữ liệu mẫu lấy từ web gốc (menu 230 danh mục, sản phẩm, banner, khuyến mãi, nhãn hiệu)
- `src/proxy.ts` – xử lý `?sl=`, `?currency=`, URL `index.php?dispatch=`

## Phần đang là bản tạm (chờ bước 3 – backend)
- Đăng nhập: chỉ là demo (email bất kỳ) để xem giao diện sau đăng nhập. Giá hiển thị là **giá mẫu**, tỷ giá EUR tạm 25.
- Giỏ hàng, yêu thích lưu trong trình duyệt (localStorage). Chưa có checkout, chọn ngày giao, đơn hàng.
- Form đăng ký: trường đoán theo B2B (bản gốc bị chặn captcha nên chưa xem được).
- Nội dung trang thông tin (Giới thiệu, Điều khoản...), chi tiết Mini game: chưa chuyển.
- Ảnh sản phẩm/banner đang trỏ về tamdaexpress.eu; sẽ chuyển về máy chủ mới ở bước dữ liệu.

## Làm mới dữ liệu mẫu
`scripts/extract.py` (đọc các trang đã tải về /tmp/raw) và `scripts/crawl.sh`.
