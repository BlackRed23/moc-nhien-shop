# HƯỚNG DẪN THỰC HÀNH KIỂM THỬ & VÁ LỖI TRỰC TIẾP TRONG CODE
**Dự án:** Website Bán Cây cảnh **Mộc Nhiên** (`d:\hoc\bmweb\new` — `http://localhost:3000`)

---

## 1. Chuẩn bị môi trường & Tài khoản mẫu

### 1.1. Khởi chạy ứng dụng
Mở PowerShell tại `d:\hoc\bmweb\new` và chạy:
```powershell
npm run dev
```
Truy cập `http://localhost:3000` trên Google Chrome và nhấn **`F12`** để mở **Chrome DevTools** (dùng 3 tab chính: **Network**, **Console**, **Application → Cookies**).

### 1.2. Tài khoản mẫu có sẵn ([src/lib/db.ts](file:///d:/hoc/bmweb/new/src/lib/db.ts))
| Tài khoản | Mật khẩu | Vai trò | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `admin` | `Admin@123` | `ADMIN` | Kiểm thử khu vực quản trị `/admin` (RBAC) |
| `user1` | `User@123` | `USER` | Khách hàng A (đặt hàng, bình luận, sửa hồ sơ) |
| `user2` | `User@123` | `USER` | Khách hàng B (kiểm thử IDOR xem đơn người khác & RBAC) |

### 1.3. Quy trình thực hành 3 bước (Không dùng công tắc `/lab`)
Hiện tại 4 lỗ hổng chính (**5.1 SQLi**, **5.2 Stored XSS**, **5.3 CSRF**, **5.4 IDOR**) đang ở trạng thái **chưa vá** để bạn demo trực tiếp, còn đoạn **`[CODE VÁ LỖI]`** đã được viết và comment sẵn ngay phía dưới trong từng file:
1. **Bước A (Trước khi vá):** Chạy kiểm thử trên trình duyệt để thấy lỗi và chụp ảnh minh chứng.
2. **Bước B (Vá lỗi trong IDE):** Mở đúng file mã nguồn, comment khối `CHƯA VÁ`, bỏ comment khối `[CODE VÁ LỖI]` và bấm **`Ctrl + S`** (Next.js tự biên dịch lại sau 1–2 giây).
3. **Bước C (Sau khi vá):** Thử lại đúng thao tác cũ trên trình duyệt để xác nhận lỗi đã bị chặn hoàn toàn và chụp ảnh đối chiếu.

> [!IMPORTANT]
> Riêng **Bài 2 (XSS)** và **Bài 3 (CSRF)**, các cờ cookie (`HttpOnly`, `SameSite`) chỉ được trình duyệt cập nhật **lúc đăng nhập**. Vì vậy sau khi sửa code trong [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts) và bấm `Ctrl + S`, bạn nhớ **Đăng xuất → Đăng nhập lại** rồi mới kiểm tra `Application → Cookies`.

---

## 2. Bảng tổng hợp vị trí file cần sửa & kết quả Trước / Sau

| Bài | Lỗ hổng / Hạng mục | File cần mở để sửa code | Trước khi vá | Sau khi vá (`Ctrl + S`) |
| :---: | :--- | :--- | :--- | :--- |
| **1A** | **SQLi — Đăng nhập** | [src/app/api/auth/login/route.ts](file:///d:/hoc/bmweb/new/src/app/api/auth/login/route.ts) | Nhập `'` → vỡ cú pháp SQL, trả **`500`** (*Có lỗi xảy ra, vui lòng thử lại*) | Trả **`401 Unauthorized`** (*Sai tên đăng nhập hoặc mật khẩu*) |
| **1B** | **SQLi — Tìm kiếm** | [src/app/api/products/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/route.ts) | Nhập `' OR 1=1` → trả **`500`** (*Có lỗi xảy ra, không thể tải danh sách sản phẩm*) | Trả **`200 OK`**, hiện *"Không tìm thấy cây phù hợp."* |
| **2** | **Stored XSS** | [reviews/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/%5Bid%5D/reviews/route.ts), [products/[id]/page.tsx](file:///d:/hoc/bmweb/new/src/app/(storefront)/products/%5Bid%5D/page.tsx), [auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts), [security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts) | Cookie trống `HttpOnly`, `document.cookie` lộ session, thiếu `CSP`, lưu thô HTML chưa lọc | Lọc `sanitizePlainText` + JSX `<p>{r.comment}</p>`, cookie có **`HttpOnly ✓`**, có header **`Content-Security-Policy`** |
| **3** | **CSRF** | [src/lib/security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts), [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts) | Gọi `POST /api/account/profile` thiếu `X-CSRF-Token` vẫn trả **`200 OK`**; cookie trống `SameSite` | Bị chặn **`403 Forbidden`** (*Missing or invalid Anti-CSRF Token*); cookie có **`SameSite: Lax`** |
| **4** | **IDOR (BOLA)** | [orders/[id]/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/%5Bid%5D/route.ts), [orders/page.tsx](file:///d:/hoc/bmweb/new/src/app/(storefront)/orders/page.tsx) | `user2` gọi `/api/orders/1` vẫn trả **`200 OK`** và lộ đơn hàng của `user1` | `user2` bị chặn **`403 Forbidden`** (*Bạn không có quyền xem đơn hàng của người khác*) |
| **5A** | **Chống sửa giá** | [src/app/api/orders/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/route.ts) | *(Luôn bật bảo vệ mặc định)* | Gửi kèm `price: 1000` bị bỏ qua; Server tự tính giá gốc DB **`450000`** |
| **5B** | **Phân quyền RBAC** | [src/app/api/admin/route.ts](file:///d:/hoc/bmweb/new/src/app/api/admin/route.ts) | *(Luôn bật bảo vệ mặc định)* | `user1` (`USER`) gọi `/api/admin` bị chặn **`403 Forbidden`**; `admin` trả **`200 OK`** |

---

## 3. Chi tiết từng bài thực hành (Trước → Sửa Code → Sau)

### Bài 1: SQL Injection (SQLi)

- **Bước A — Trước khi vá:**
  1. Vào `http://localhost:3000/login`, nhập tên đăng nhập `'` + mật khẩu bất kỳ → bấm **Đăng nhập**.
     - *Kết quả:* Giao diện hiện *"Có lỗi xảy ra, vui lòng thử lại"*, Console/Network báo **`500 Internal Server Error`** (khác với sai tài khoản bình thường là `401`).
  2. Vào `http://localhost:3000/products`, nhập `' OR 1=1` vào ô tìm kiếm → bấm **Tìm kiếm**.
     - *Kết quả:* Giao diện hiện *"Có lỗi xảy ra, không thể tải danh sách sản phẩm"*, Network báo **`500`**.
- **Bước B — Sửa code vá lỗi:**
  1. Mở [src/app/api/auth/login/route.ts](file:///d:/hoc/bmweb/new/src/app/api/auth/login/route.ts): comment khối `unsafeSql` (dòng 24–60), bỏ comment khối **`[5.1 - CODE VÁ LỖI SQL INJECTION]`** (`queryOne` + `bcrypt.compareSync`) → bấm **`Ctrl + S`**.
  2. Mở [src/app/api/products/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/route.ts): comment khối `if (q.trim() !== "")` (dòng 19–45) để truy vấn chạy qua `queryAll` với `?` → bấm **`Ctrl + S`**.
- **Bước C — Sau khi vá:**
  1. Thử lại tại `/login` với `'`: trả **`401 Unauthorized`** (*"Sai tên đăng nhập hoặc mật khẩu"*), không còn lỗi `500`.
  2. Thử lại tại `/products` với `' OR 1=1`: trả **`200 OK`** (*"Không tìm thấy cây phù hợp."*).

---

### Bài 2: Stored Cross-Site Scripting (Stored XSS)

- **Bước A — Trước khi vá:**
  1. Đăng nhập `user1` / `User@123`.
  2. Mở **DevTools → Application → Cookies → `http://localhost:3000`**: cột **`HttpOnly`** của `botanica_session` đang trống.
  3. Mở **Console**, gõ `document.cookie` → thấy lộ nguyên `botanica_session=...`.
  4. Kiểm tra tab **Network → Response Headers** của `/api/products/1`: chưa có `Content-Security-Policy`.
- **Bước B — Sửa code vá lỗi:**
  1. [src/app/api/products/[id]/reviews/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/%5Bid%5D/reviews/route.ts): comment `body.comment.trim()`, mở `sanitizePlainText(body.comment.trim())` → **`Ctrl + S`**.
  2. [src/app/(storefront)/products/[id]/page.tsx](file:///d:/hoc/bmweb/new/src/app/(storefront)/products/%5Bid%5D/page.tsx): comment thẻ `div` có `dangerouslySetInnerHTML`, mở `<p className="text-sm text-[#4A6B5D]">{r.comment}</p>` → **`Ctrl + S`**.
  3. [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts): comment khối `httpOnly: false`, mở khối `httpOnly: true` & `sameSite: "lax"` → **`Ctrl + S`**.
  4. [src/lib/security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts): mở comment khối `Content-Security-Policy` trong `withSecurityHeaders` → **`Ctrl + S`**.
  5. **Đăng xuất → Đăng nhập lại** `user1` / `User@123`.
- **Bước C — Sau khi vá:**
  1. Kiểm tra `Application → Cookies`: `botanica_session` có **`HttpOnly ✓`**. Gõ `document.cookie` ở Console → **không còn thấy `botanica_session`**.
  2. Kiểm tra tab **Network → Response Headers** của API: đã có **`Content-Security-Policy`**, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`.

---

### Bài 3: Cross-Site Request Forgery (CSRF)

- **Bước A — Trước khi vá:**
  1. Đang đăng nhập `user1` / `User@123` (khi chưa vá `auth.ts` và `security.ts`).
  2. Kiểm tra `Application → Cookies`: cột **`SameSite`** đang trống.
  3. Mở **Console**, gửi request `POST /api/account/profile` **không có header `X-CSRF-Token`**:
     ```js
     fetch("/api/account/profile", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ fullname: "Tên Bị Đổi Do Thiếu CSRF", email: "minhanh@gmail.com" })
     }).then(async r => console.log("Trước khi vá:", r.status, await r.json()));
     ```
     - *Kết quả:* Trả **`200 OK`** — Server vẫn cập nhật hồ sơ dù không có Anti-CSRF Token.
- **Bước B — Sửa code vá lỗi:**
  1. Mở [src/lib/security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts): trong `verifyCsrf`, comment 4 dòng `void ...; return { ok: true };`, bỏ comment khối kiểm tra `Origin` & `X-CSRF-Token` → **`Ctrl + S`**.
  2. Đảm bảo đã bật `sameSite: "lax"` trong [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts) → **Đăng xuất → Đăng nhập lại** `user1`.
- **Bước C — Sau khi vá:**
  1. Kiểm tra `Application → Cookies`: cột **`SameSite`** hiện **`Lax`**.
  2. Chạy lại đúng lệnh `fetch` thiếu token ở trên → bị chặn **`403 Forbidden`** (*"Missing or invalid Anti-CSRF Token"*).
  3. Lưu hồ sơ bình thường tại `/account` → tab Network thấy có header `x-csrf-token` và trả **`200 OK`**.

---

### Bài 4: Insecure Direct Object Reference (IDOR / BOLA)

*(Chuẩn bị 1 lần: đăng nhập `user1` / `User@123`, đặt 1 đơn hàng bất kỳ để có đơn ID `1`, rồi đăng xuất.)*

- **Bước A — Trước khi vá:**
  1. Đăng nhập bằng tài khoản khác: **`user2` / `User@123`**.
  2. Chạy trong Console:
     ```js
     fetch("/api/orders/1").then(async r => console.log("Trước khi vá:", r.status, await r.json()));
     ```
     - *Kết quả:* Trả **`200 OK`** và lộ toàn bộ thông tin đơn hàng của `user1` (`username: "user1"`, địa chỉ, SĐT, danh sách cây).
- **Bước B — Sửa code vá lỗi:**
  1. Mở [src/app/api/orders/[id]/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/%5Bid%5D/route.ts): bỏ comment 2 khối kiểm tra `order.username !== session.username && !isAdminOrStaff` (ở cả hàm `GET` và `POST`) → **`Ctrl + S`**.
  2. Mở [src/app/(storefront)/orders/page.tsx](file:///d:/hoc/bmweb/new/src/app/(storefront)/orders/page.tsx): đổi `href` từ `/orders/${o.id}` sang `/orders/${o.order_code}` → **`Ctrl + S`**.
- **Bước C — Sau khi vá:**
  1. Vẫn đăng nhập `user2`, chạy lại lệnh `fetch("/api/orders/1")` → bị chặn **`403 Forbidden`** (*"Bạn không có quyền xem đơn hàng của người khác"*).

---

### Bài 5: Logic Nghiệp vụ (Chống sửa giá) & Phân quyền (RBAC)

*(Hai cơ chế này luôn bật bảo vệ mặc định ở Backend trong [src/app/api/orders/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/route.ts) và [src/app/api/admin/route.ts](file:///d:/hoc/bmweb/new/src/app/api/admin/route.ts).)*

- **5A — Kiểm thử Chống sửa giá (`POST /api/orders`):**
  Đăng nhập `user1` / `User@123`, chạy lệnh đặt hàng có chèn giá giả `1000`:
  ```js
  const csrf = document.cookie.split("; ").find(c => c.startsWith("botanica_csrf="))?.split("=")[1];
  fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
    body: JSON.stringify({
      recipientName: "Trần Minh Anh",
      address: "Quận 1, TP.HCM",
      phone: "0901234567",
      totalAmount: 1000,
      items: [{ productId: 1, quantity: 1, price: 1000 }]
    })
  }).then(async r => console.log("Đặt hàng:", r.status, await r.json()));
  ```
  → Đơn hàng tạo ra có tổng tiền đúng **`450000`** (`450.000₫` — tự truy vấn từ bảng `products`), hoàn toàn bỏ qua giá giả `1000`.

- **5B — Kiểm thử Phân quyền RBAC (`GET /api/admin`):**
  Vẫn đăng nhập `user1` (`USER`), chạy trong Console:
  ```js
  fetch("/api/admin").then(async r => console.log("USER gọi /api/admin:", r.status, await r.json()));
  ```
  → Bị chặn **`403 Forbidden`** (*"Không có quyền truy cập"*). Đăng nhập `admin` / `Admin@123` → truy cập `/admin` bình thường (`200 OK`).

---

## 4. Quay lại trạng thái ban đầu sau khi vá (Để demo lại)

- **Mở lại lỗ hổng trong code:** Comment lại khối `[CODE VÁ LỖI]` và bỏ comment khối `CHƯA VÁ` trong file tương ứng → bấm **`Ctrl + S`** *(riêng Bài 2 & 3 nhớ Đăng xuất → Đăng nhập lại để nhận cookie cũ)*.
- **Reset sạch dữ liệu test (đơn hàng/bình luận):** Tắt `npm run dev` (`Ctrl + C`), xóa file `d:\hoc\bmweb\new\data\plantshop.db`, rồi chạy lại `npm run dev` để CSDL tự khởi tạo lại sạch sẽ với tài khoản & sản phẩm mẫu.

---

## 5. Hướng dẫn kiểm thử trực quan bằng Burp Suite (Proxy & Repeater)

Bạn hoàn toàn có thể dùng **Burp Suite Community Edition** để bắt Request/Response HTTP thô và chụp ảnh đối chiếu Request (trái) – Response (phải) đưa vào báo cáo.

> [!TIP]
> **Để Burp Suite bắt được `http://localhost:3000`:** Trong Burp Suite, vào tab **Proxy → Intercept** và bấm nút **Open Browser** (dùng trình duyệt tích hợp sẵn của Burp thay vì Chrome thường).

### 5.1. Bài 1 — SQL Injection (`POST /api/auth/login` & `GET /api/products?q=...`)
1. Dùng trình duyệt của Burp truy cập `http://localhost:3000/login` hoặc `/products`, thực hiện 1 lần đăng nhập / tìm kiếm bất kỳ.
2. Vào **Proxy → HTTP history**, tìm request `POST /api/auth/login` (hoặc `GET /api/products?q=...`) → chuột phải chọn **Send to Repeater**.
3. Trong **Repeater**, sửa giá trị `username` hoặc `q` thành ký tự `'` rồi bấm **Send**:
   - **Trước khi vá:** Response trả **`HTTP/1.1 500 Internal Server Error`**.
   - **Sau khi vá (`Ctrl + S`):** Response trả **`HTTP/1.1 401 Unauthorized`** (đăng nhập) / **`HTTP/1.1 200 OK`** (tìm kiếm).

### 5.2. Bài 2 — Stored XSS (`POST /api/auth/login`, `POST /api/products/1/reviews`)
Quan sát trực tiếp 2 lớp bảo vệ ngay trên Response thô trong **HTTP history / Repeater**:
- **Cookie phiên (`POST /api/auth/login`):** Dòng `Set-Cookie: botanica_session=...` (Trước: không có `HttpOnly` → Sau: có **`HttpOnly; SameSite=Lax`**).
- **Security Headers (`POST /api/products/1/reviews`):** Trước: thiếu CSP → Sau: hiện đủ **`Content-Security-Policy`**, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`.

### 5.3. Bài 3 — CSRF (`POST /api/account/profile`)
1. Thực hiện lưu hồ sơ bình thường tại `/account` → lấy request `POST /api/account/profile` trong **HTTP history → Send to Repeater**.
2. Xóa dòng header `X-CSRF-Token: ...` trong Request rồi bấm **Send**:
   - **Trước khi vá:** Trả **`HTTP/1.1 200 OK`**.
   - **Sau khi vá:** Bị chặn **`HTTP/1.1 403 Forbidden`** (*"Missing or invalid Anti-CSRF Token"*).

### 5.4. Bài 4 — IDOR (`GET /api/orders/1`)
1. Đăng nhập `user2` / `User@123`, gửi một request bất kỳ của `user2` sang **Repeater** (giữ nguyên `Cookie: botanica_session=...` của `user2`).
2. Sửa dòng đầu tiên thành `GET /api/orders/1 HTTP/1.1` → bấm **Send**:
   - **Trước khi vá:** Trả **`HTTP/1.1 200 OK`** và lộ dữ liệu đơn hàng của `user1`.
   - **Sau khi vá:** Bị chặn **`HTTP/1.1 403 Forbidden`** (*"Bạn không có quyền xem đơn hàng của người khác"*).

### 5.5. Bài 5 — Chống sửa giá (`POST /api/orders`) & Phân quyền RBAC (`GET /api/admin`)
- **5A — Chống sửa giá:**
  1. Đặt hàng bình thường → gửi request `POST /api/orders` sang **Repeater** (hoặc bật **Intercept is on** để sửa trực tiếp).
  2. Chèn thêm `"price": 1000`, `"totalAmount": 1000` vào JSON body → bấm **Send / Forward**.
  3. *Kết quả:* Response bên phải vẫn trả `"totalAmount": 450000` (Server tự lấy giá gốc trong SQLite, bỏ qua giá bị sửa).
- **5B — Phân quyền RBAC:**
  1. Đang đăng nhập `user1` (`USER`), gửi một request bất kỳ của `user1` sang **Repeater**.
  2. Sửa dòng đầu thành `GET /api/admin HTTP/1.1` → bấm **Send**.
  3. *Kết quả:* Response trả **`HTTP/1.1 403 Forbidden`** (*"Không có quyền truy cập"*).
