# Hướng dẫn viết mục Cài đặt Môi trường (Dành cho Báo cáo)

Bạn có thể sử dụng trực tiếp nội dung dưới đây để đưa vào phần **Cài đặt môi trường / Công nghệ sử dụng** trong báo cáo đồ án.

---

## 1. Công nghệ và Thư viện sử dụng

Hệ thống **Web Bán Cây Cảnh Mộc Nhiên** được xây dựng theo kiến trúc Full-stack trên nền tảng **Next.js App Router**, kết hợp cơ sở dữ liệu nhúng **SQLite** thông qua thư viện **sql.js**:

| Thành phần | Công nghệ / Thư viện | Phiên bản | Vai trò trong hệ thống |
| :--- | :--- | :--- | :--- |
| **Ngôn ngữ lập trình** | TypeScript | `^5` | Kiểm tra kiểu tĩnh, giảm lỗi runtime cho cả Frontend và Backend API |
| **Framework chính** | Next.js (App Router + Turbopack) | `16.5.3` | Xây dựng giao diện SSR/CSR và hệ thống API Routes (`/api/*`) |
| **Thư viện giao diện** | React & React DOM | `19.3.1` | Xây dựng các thành phần giao diện tương tác |
| **Styling & UI** | Tailwind CSS & Lucide React | `4.3.3` / `^1.94.0` | Thiết kế giao diện Botanical Editorial và bộ biểu tượng SVG |
| **Cơ sở dữ liệu** | SQLite (`sql.js` WebAssembly) | `^1.17.0` | Lưu trữ dữ liệu cục bộ trong file `data/plantshop.db` không cần cài đặt DB server riêng |
| **Bảo mật mật khẩu** | `bcryptjs` | `^3.0.3` | Mã hóa mật khẩu một chiều (hashing) khi đăng ký và xác thực đăng nhập |
| **Kiểm tra chất lượng mã** | ESLint & `eslint-config-next` | `^10` / `16.5.3` | Kiểm tra chuẩn viết mã và phát hiện lỗi cú pháp |

---

## 2. Yêu cầu phần cứng và phần mềm môi trường

Để biên dịch và chạy dự án trên máy cá nhân, môi trường cần đáp ứng các yêu cầu tối thiểu sau:

- **Hệ điều hành**: Windows 10/11, macOS hoặc Linux.
- **Môi trường thực thi**: **Node.js** (khuyến nghị bản LTS v20 trở lên, tương thích `@types/node` `^20`) đi kèm trình quản lý gói **npm**.
- **Trình duyệt web**: Google Chrome, Microsoft Edge hoặc Firefox phiên bản mới.
- **Cơ sở dữ liệu**: Không yêu cầu cài đặt phần mềm quản trị CSDL rời (như MySQL/PostgreSQL), vì `sql.js` chạy nhúng trực tiếp thông qua WebAssembly (`sql-wasm.wasm`) và tự tạo file dữ liệu `data/plantshop.db`.

---

## 3. Các bước cài đặt và khởi chạy dự án

### Bước 1: Kiểm tra Node.js và npm
Mở Terminal (PowerShell hoặc Command Prompt) và kiểm tra phiên bản đã cài đặt:

```bash
node -v
npm -v
```

### Bước 2: Di chuyển vào thư mục mã nguồn và cài đặt thư viện
Tại thư mục gốc của dự án (nơi chứa file `package.json`), chạy lệnh sau để tải toàn bộ các gói phụ thuộc vào thư mục `node_modules`:

```bash
npm install
```

### Bước 3: Khởi tạo cơ sở dữ liệu
Hệ thống có cơ chế tự động khởi tạo CSDL (`getDb()` và `seedDatabase()` trong `src/lib/db.ts`):
- Khi chạy lần đầu, nếu chưa có file `data/plantshop.db`, hệ thống sẽ tự động tạo file, khởi tạo toàn bộ 10 bảng dữ liệu và nạp sẵn dữ liệu mẫu (tài khoản, vai trò, danh mục, 8 sản phẩm cây cảnh, đơn hàng và đánh giá mẫu).
- Nếu muốn đưa dữ liệu về trạng thái mặc định ban đầu, chỉ cần xóa file `data/plantshop.db` và khởi động lại ứng dụng.

### Bước 4: Chạy ứng dụng

- **Chế độ phát triển (Development)**:
  ```bash
  npm run dev
  ```
  Ứng dụng sẽ khởi chạy tại địa chỉ: `http://localhost:3000`.

- **Chế độ đóng gói và chạy thực tế (Production)**:
  ```bash
  npm run build
  npm run start
  ```

- **Kiểm tra lỗi cú pháp / chuẩn code (Lint)**:
  ```bash
  npm run lint
  ```

---

## 4. Cấu trúc thư mục chính (Gợi ý đưa vào báo cáo)

- `src/app/`: Chứa toàn bộ các trang giao diện (Trang chủ `/`, Bộ sưu tập `/products`, Cẩm nang chăm sóc `/care`, Giới thiệu `/about`, Thanh toán `/checkout`, Đơn hàng `/orders`, Quản trị `/admin`, Tài khoản `/login`, `/register`, `/account`) và thư mục `api/` xử lý Backend.
- `src/components/`: Các thành phần giao diện dùng chung (`Navbar.tsx`, `Footer.tsx`, `ProductCard.tsx`, `CartDrawer.tsx`, `AppProvider.tsx`).
- `src/lib/`: Xử lý kết nối & khởi tạo SQLite (`db.ts`), quản lý phiên đăng nhập (`auth.ts`), kiểm tra hợp lệ dữ liệu (`security.ts`).
- `public/images/plants/`: Lưu trữ hình ảnh sản phẩm cây cảnh.
- `data/plantshop.db`: Tập tin cơ sở dữ liệu SQLite lưu toàn bộ dữ liệu hệ thống.
