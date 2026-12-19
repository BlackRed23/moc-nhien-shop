# Mộc Nhiên — Web Bán Cây Cảnh Nghệ Thuật

Ứng dụng web thương mại điện tử bán cây cảnh nội thất, cây để bàn, sen đá & xương rồng và cây thủy sinh theo phong cách **Botanical Editorial**, xây dựng bằng **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** và cơ sở dữ liệu nhúng **SQLite (`sql.js`)**.

---

## Tính năng chính

### Phía Khách hàng (Storefront)
- **Trang chủ (`/`)**: Giới thiệu bộ sưu tập nổi bật, lọc nhanh theo không gian sống (Phòng khách, Bàn làm việc, Ban công nắng, Góc thủy sinh).
- **Bộ sưu tập cây (`/products` & `/products/[id]`)**: Tìm kiếm theo tên/mô tả, lọc theo danh mục, xem thông số chăm sóc (ánh sáng, độ khó), gửi đánh giá & chấm sao sản phẩm.
- **Cẩm nang chăm sóc (`/care`) & Giới thiệu (`/about`)**: Hướng dẫn 4 nguyên tắc chăm sóc cây, chẩn đoán nhanh dấu hiệu của cây và thông tin showroom.
- **Giỏ hàng & Thanh toán (`/checkout`)**: Giỏ hàng lưu trên `localStorage`, nhập thông tin người nhận (họ tên, địa chỉ, SĐT), tính tổng tiền an toàn từ đơn giá gốc trong CSDL.
- **Quản lý đơn hàng & Hồ sơ (`/orders`, `/orders/[id]`, `/account`)**: Xem lịch sử đơn hàng, chi tiết đơn hàng, hủy đơn và cập nhật thông tin cá nhân.

### Phía Quản trị (`/admin`)
- Giao diện Dashboard riêng biệt (ẩn Navbar/Footer cửa hàng) với thanh điều hướng bên trái.
- **Tổng quan**: Thống kê đơn hàng, doanh thu, sản phẩm, tài khoản.
- **Quản lý Tài khoản / Danh mục / Sản phẩm**: Đầy đủ chức năng Thêm (`Create`), Sửa (`Update`), Xóa/Ẩn (`Delete`), Làm mới (`Reset`).
- **Quản lý Đơn hàng**: Theo dõi và cập nhật trạng thái đơn (`PENDING`, `CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED`).
- **Quản lý Phân quyền**: Ma trận bật/tắt vai trò (`USER`, `STAFF`, `ADMIN`) cho từng tài khoản.
- Tự động điều hướng tài khoản `ADMIN` / `STAFF` vào `/admin` khi đăng nhập và quay về `/` khi đăng xuất.

---

## Công nghệ sử dụng

- **Framework**: Next.js `16.5.3` (App Router + Turbopack)
- **UI**: React `19.3.1`, Tailwind CSS `4.3.3`, Lucide React `^1.94.0`
- **Ngôn ngữ**: TypeScript `^5`
- **Cơ sở dữ liệu**: SQLite nhúng qua `sql.js` (`^1.17.0` WebAssembly), lưu file tại `data/plantshop.db`
- **Bảo mật**: `bcryptjs` (`^3.0.3`), Cookie phiên `httpOnly` / `SameSite`, Anti-CSRF Token, Parameterized Query, Content Security Policy

---

## Cài đặt và Khởi chạy

### Yêu cầu môi trường
- **Node.js** v20 trở lên và **npm**
- Không cần cài đặt database server rời (`sql.js` tự khởi tạo `data/plantshop.db` khi chạy lần đầu).

### Các bước chạy dự án
```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Chạy ở chế độ phát triển (Development)
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:3000`.

### Build Production & Lint
```bash
npm run build
npm run start
npm run lint
```

---

## Tài liệu bổ sung trong Repository

- [Hướng dẫn Cài đặt Môi trường & Công nghệ (cho Báo cáo)](./docs/ENVIRONMENT_SETUP.md)
- [Các lỗi Bảo mật – Lý thuyết – Nguyên nhân – Giải pháp ngăn chặn](./docs/SECURITY_REPORT.md)

---

## Cấu trúc thư mục

```text
├── data/                   # Tập tin SQLite plantshop.db (tự sinh khi khởi chạy)
├── docs/                   # Tài liệu báo cáo (Cài đặt môi trường & Bảo mật)
├── public/images/plants/   # Hình ảnh sản phẩm cây cảnh (.jpg)
└── src/
    ├── app/                # Trang giao diện & API Routes (/api/*)
    ├── components/         # Navbar, Footer, ProductCard, CartDrawer, AppProvider
    └── lib/                # db.ts (SQLite/sql.js), auth.ts, security.ts
```
