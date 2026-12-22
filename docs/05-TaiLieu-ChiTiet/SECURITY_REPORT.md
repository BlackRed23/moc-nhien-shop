# CÁC LỖI BẢO MẬT – NGUYÊN NHÂN – GIẢI PHÁP NGĂN CHẶN TRONG DỰ ÁN

Tài liệu này tổng hợp các lỗ hổng bảo mật web phổ biến theo chuẩn **OWASP Top 10** được mô phỏng và xử lý trong dự án **Web Bán Cây Cảnh Mộc Nhiên**, kèm theo nguyên nhân kỹ thuật và giải pháp khắc phục thực tế trong mã nguồn.

---

## 1. Lỗ hổng SQL Injection (SQLi)

### Lý thuyết (Khái niệm & Cơ chế)
- **SQL Injection (SQLi)** là kỹ thuật tấn công cho phép kẻ tấn công chèn thêm các đoạn mã SQL độc hại thông qua dữ liệu đầu vào (form đăng nhập, thanh tìm kiếm, tham số URL...) để can thiệp vào cấu trúc câu truy vấn của cơ sở dữ liệu.
- **Tác hại**: Vượt qua cơ chế xác thực (Authentication Bypass), đọc trộm dữ liệu nhạy cảm (`UNION SELECT`), sửa/xóa dữ liệu hoặc thậm chí chiếm quyền điều khiển hệ thống.
- **Phân loại phổ biến**: In-band SQLi (Error-based, Union-based), Inferential/Blind SQLi (Boolean-based, Time-based) và Out-of-band SQLi.

### Hiện tượng & Vị trí trong Project
- **Đăng nhập** (`src/app/api/auth/login/route.ts`): Kẻ tấn công nhập payload như `admin' --` vào ô tên đăng nhập để vượt qua bước kiểm tra mật khẩu và chiếm quyền quản trị.
- **Tìm kiếm sản phẩm** (`src/app/api/products/route.ts`): Kẻ tấn công chèn câu lệnh `UNION SELECT` vào tham số `?q=...` để trích xuất dữ liệu nhạy cảm từ bảng `accounts` (`username`, `password_hash`, `email`).

### Nguyên nhân
- Nối trực tiếp chuỗi đầu vào từ người dùng (`req.json()`, `searchParams`) vào câu truy vấn SQL bằng template string:
  ```ts
  const unsafeSql = `SELECT ... FROM accounts WHERE username = '${username}' AND password_hash = '${password}'`;
  db.exec(unsafeSql);
  ```
- Hệ quản trị CSDL không phân biệt được đâu là **mã lệnh SQL** và đâu là **dữ liệu người dùng nhập**.

### Giải pháp ngăn chặn & Chỉnh sửa trong Project
- **Sử dụng Parameterized Query (Prepared Statements)** thông qua các hàm `queryOne` và `queryAll` (`src/lib/db.ts`), truyền tham số qua dấu `?` (`stmt.bind(params)`):
  ```ts
  const user = queryOne(
    db,
    "SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = ?",
    [username.trim()]
  );
  ```
- **Kiểm tra mật khẩu bằng `bcryptjs.compareSync`** thay vì so sánh chuỗi trực tiếp trong câu SQL.
- **Ẩn thông báo lỗi SQL chi tiết**: Trả về thông báo lỗi chung chung thay vì xuất `err.message` ra ngoài cho người dùng.

---

## 2. Lỗ hổng Stored Cross-Site Scripting (Stored XSS)

### Lý thuyết (Khái niệm & Cơ chế)
- **Cross-Site Scripting (XSS)** là lỗ hổng xảy ra khi ứng dụng web hiển thị dữ liệu do người dùng cung cấp lên trình duyệt mà không kiểm tra, lọc bỏ hoặc mã hóa (escape) các ký tự đặc biệt của HTML/JavaScript.
- **Stored XSS (Persistent XSS)** là dạng nguy hiểm nhất: mã độc được gửi lên và **lưu trữ vĩnh viễn** trong cơ sở dữ liệu (như bình luận, bài viết, hồ sơ). Mỗi khi người dùng khác truy cập trang chứa dữ liệu đó, trình duyệt sẽ tự động thực thi đoạn script độc hại.
- **Tác hại**: Đánh cắp cookie phiên đăng nhập (`document.cookie`), chiếm quyền tài khoản (Session Hijacking), chuyển hướng tới trang lừa đảo hoặc tự động thực hiện hành động dưới danh nghĩa nạn nhân.

### Hiện tượng & Vị trí trong Project
- **Đánh giá sản phẩm** (`src/app/api/products/[id]/reviews/route.ts` và `src/app/products/[id]/page.tsx`): Người dùng gửi bình luận chứa mã JavaScript độc hại (ví dụ: `<img src="x" onerror="alert(document.cookie)">`). Mã này được lưu vào bảng `reviews` và tự động thực thi trên trình duyệt của mọi khách hàng khác khi xem sản phẩm đó.

### Nguyên nhân
- Server lưu trữ nguyên văn chuỗi HTML/JS từ người dùng mà không lọc hoặc mã hóa ký tự đặc biệt.
- Frontend render nội dung bằng `dangerouslySetInnerHTML={{ __html: r.comment }}`.
- Cookie phiên (`botanica_session`) không đặt cờ `httpOnly`, khiến JavaScript có thể đọc được qua `document.cookie`.

### Giải pháp ngăn chặn & Chỉnh sửa trong Project
- **Lọc và mã hóa đầu vào ở Server** (`sanitizePlainText` trong `src/lib/security.ts`): Loại bỏ thẻ `<script>`, các thuộc tính sự kiện `on*=`, giao thức `javascript:` và chuyển `<`, `>` thành `&lt;`, `&gt;` trước khi lưu vào CSDL.
- **Escape tự động khi hiển thị ở Frontend**: Render bình luận bằng JSX chuẩn `<p>{r.comment}</p>` của React thay vì `dangerouslySetInnerHTML`.
- **Bảo vệ Cookie phiên** (`src/lib/auth.ts`): Bật cờ `httpOnly: true` cho `botanica_session` để ngăn JavaScript truy cập cookie.
- **Bật HTTP Security Headers** (`withSecurityHeaders` trong `src/lib/security.ts`): Thiết lập `Content-Security-Policy` (`default-src 'self'; script-src 'self'; object-src 'none'`), `X-Content-Type-Options: nosniff` và `X-Frame-Options: DENY`.

---

## 3. Lỗ hổng Cross-Site Request Forgery (CSRF)

### Lý thuyết (Khái niệm & Cơ chế)
- **Cross-Site Request Forgery (CSRF)** là kỹ thuật tấn công lừa trình duyệt của người dùng (đang đăng nhập hợp lệ vào một trang web) tự động gửi một yêu cầu HTTP trái phép tới trang web đó thông qua một trang web độc hại bên thứ ba.
- **Cơ chế hoạt động**: Theo cơ chế mặc định của trình duyệt, khi có request gửi tới một tên miền (ví dụ qua thẻ `<form>` hoặc `<img>`), trình duyệt sẽ **tự động đính kèm cookie phiên** của tên miền đó. Nếu server chỉ dựa vào cookie để xác thực mà không kiểm tra nguồn gốc hoặc token bí mật, server sẽ hiểu nhầm đó là thao tác hợp lệ của chính người dùng.
- **Tác hại**: Thay đổi thông tin cá nhân, đổi mật khẩu, đặt hàng giả, hoặc thực hiện các thao tác quản trị (tạo/xóa tài khoản) nếu nạn nhân là Admin.

### Hiện tượng & Vị trí trong Project
- **Cập nhật hồ sơ, đặt hàng, thao tác quản trị** (`src/app/api/account/profile/route.ts`, `src/app/api/orders/route.ts`, `src/app/api/admin/route.ts`): Một trang web độc hại bên thứ ba (`public/csrf-poc.html`) tạo form ẩn tự động gửi request `POST` tới `/api/account/profile`. Trình duyệt tự động đính kèm cookie phiên của nạn nhân, khiến thông tin tài khoản bị thay đổi ngoài ý muốn.

### Nguyên nhân
- Server chỉ dựa vào cookie phiên để xác thực mà không kiểm tra nguồn gốc request (`Origin`) hay mã xác thực chống giả mạo (`Anti-CSRF Token`).
- Cookie không thiết lập thuộc tính `SameSite`.

### Giải pháp ngăn chặn & Chỉnh sửa trong Project
- **Kiểm tra Anti-CSRF Token** (`verifyCsrf` trong `src/lib/security.ts`):
  - Khi đăng nhập, server sinh `csrfToken` ngẫu nhiên lưu vào bảng `sessions` và cookie `botanica_csrf`.
  - Mọi request thay đổi dữ liệu từ Frontend (`AppProvider.tsx`) phải gửi kèm header `X-CSRF-Token`, và server đối chiếu với `session.csrfToken`.
- **Kiểm tra `Origin` Header**: Đối chiếu `Origin` với `Host` để chặn các yêu cầu gửi chéo tên miền (Cross-Origin).
- **Thiết lập `SameSite: "lax"`** cho cookie phiên (`src/lib/auth.ts`) để trình duyệt không tự gửi cookie trong các form `POST` từ trang web khác.

---

## 4. Lỗ hổng Insecure Direct Object Reference (IDOR)

### Lý thuyết (Khái niệm & Cơ chế)
- **Insecure Direct Object Reference (IDOR)** — thuộc nhóm *Broken Object Level Authorization (BOLA)* trong OWASP — xảy ra khi ứng dụng sử dụng trực tiếp mã định danh nội bộ của đối tượng (như `id` đơn hàng, `id` người dùng) trên URL hoặc tham số API để truy xuất dữ liệu mà không kiểm tra xem người dùng hiện tại có quyền truy cập đối tượng đó hay không.
- **Cơ chế hoạt động**: Kẻ tấn công chỉ cần thay đổi giá trị tham số định danh (ví dụ từ `/orders/1` thành `/orders/2`, `/orders/3`...) để duyệt và truy cập dữ liệu của người khác.
- **Tác hại**: Rò rỉ thông tin cá nhân (địa chỉ, số điện thoại, lịch sử mua hàng) hoặc cho phép sửa/hủy tài nguyên thuộc sở hữu của người dùng khác.

### Hiện tượng & Vị trí trong Project
- **Xem và hủy đơn hàng** (`src/app/api/orders/[id]/route.ts`, `src/app/orders/page.tsx`): Đường dẫn sử dụng ID số tuần tự (`/orders/1`, `/orders/2`). Người dùng A có thể đổi số trên URL để xem thông tin cá nhân, địa chỉ, số điện thoại hoặc hủy đơn hàng của người dùng B.

### Nguyên nhân
- Backend chỉ truy vấn đơn hàng theo `id` mà **không kiểm tra quyền sở hữu tài nguyên** (`order.username === session.username`).
- Sử dụng khóa chính tự tăng (`1, 2, 3...`) trực tiếp trên URL nên dễ bị đoán và dò quét.

### Giải pháp ngăn chặn & Chỉnh sửa trong Project
- **Kiểm tra quyền sở hữu ở mức đối tượng (Object-Level Authorization)** trong `src/app/api/orders/[id]/route.ts`:
  ```ts
  if (order.username !== session.username && !isAdminOrStaff) {
    return NextResponse.json(
      { error: "403 Forbidden: Bạn không có quyền xem đơn hàng của người khác" },
      { status: 403 }
    );
  }
  ```
- **Sử dụng mã định danh khó đoán (`order_code`)**: Dùng mã ngẫu nhiên dạng `ORD-XXXXXXXX` thay cho ID số tuần tự trên URL, đồng thời chặn tra cứu bằng ID số đối với tài khoản khách hàng thông thường.

---

## 5. Lỗ hổng Logic Nghiệp vụ (Sửa giá) & Phân quyền (RBAC)

### Lý thuyết (Khái niệm & Cơ chế)
- **Lỗ hổng Logic nghiệp vụ (Business Logic Vulnerability)** phát sinh khi thiết kế luồng xử lý tin tưởng vào dữ liệu hoặc trạng thái gửi từ phía Client (như giá tiền, tổng hóa đơn, mức giảm giá) thay vì tính toán và xác minh lại ở Server.
- **Broken Access Control / RBAC (Role-Based Access Control)** là mô hình kiểm soát truy cập dựa trên vai trò (`ADMIN`, `STAFF`, `USER`). Nếu thiếu kiểm tra vai trò ở tầng API/Backend (chỉ ẩn nút trên giao diện Frontend), người dùng thường vẫn có thể gọi trực tiếp API quản trị.

### Hiện tượng & Giải pháp trong Project
- **Chống sửa giá từ phía Client (Price Tampering)** trong `src/app/api/orders/route.ts`:
  - **Nguyên nhân**: Nếu server tin tưởng tổng tiền hoặc đơn giá gửi lên từ trình duyệt, kẻ tấn công có thể sửa request thành `price: 1000`.
  - **Giải pháp**: Client chỉ gửi `productId` và `quantity`. Server tự truy vấn đơn giá gốc và kiểm tra `stock` trực tiếp từ bảng `products` trong CSDL để tính `totalAmount`.
- **Kiểm soát phân quyền theo vai trò (RBAC)** trong `src/app/api/admin/route.ts`:
  - Kiểm tra `session.roles` (`ADMIN`, `STAFF`) trước khi cho phép truy cập hoặc thao tác CRUD; riêng thao tác tạo/sửa/xóa tài khoản và phân quyền bắt buộc phải có vai trò `ADMIN`.
- **Mã hóa mật khẩu an toàn**: Sử dụng `bcryptjs` với `saltRounds = 10` khi tạo và cập nhật tài khoản, tuyệt đối không lưu mật khẩu dạng văn bản thuần (plain text).
