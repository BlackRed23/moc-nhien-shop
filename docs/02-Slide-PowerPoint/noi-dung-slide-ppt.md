# NỘI DUNG SLIDE POWERPOINT THUYẾT TRÌNH ĐỒ ÁN
**Đề tài:** Website Bán Cây cảnh – Phân tích và phòng chống SQL Injection, Stored XSS, CSRF và IDOR

---

## Slide 1: Trang bìa
- **Tiêu đề chính:** ĐỒ ÁN MÔN HỌC BẢO MẬT WEB
- **Tên đề tài:** Website Bán Cây cảnh – Phân tích và phòng chống SQL Injection, Stored XSS, CSRF và IDOR
- **Sinh viên thực hiện:** *(Điền Họ tên & MSSV)*
- **Giảng viên hướng dẫn:** *(Điền tên GV)*

---

## Slide 2: Mục đích & Yêu cầu Đề tài
- **Mục đích:**
  - Xây dựng website thương mại điện tử bán cây cảnh **Mộc Nhiên** đầy đủ chức năng cho Khách hàng và Quản trị viên.
  - Nghiên cứu, phân tích bản chất lý thuyết và triển khai giải pháp phòng chống các lỗ hổng bảo mật web phổ biến.
- **Yêu cầu hệ thống:**
  - Nghiệp vụ hoàn chỉnh: Tìm kiếm, giỏ hàng, thanh toán, theo dõi đơn, đánh giá sản phẩm, quản trị CRUD & phân quyền.
  - Bảo mật toàn diện trước **SQLi, Stored XSS, CSRF, IDOR** và gian lận giá.

---

## Slide 3: Tổng quan về Môn Bảo mật Web & OWASP Top 10
- **Khái niệm Bảo mật Web:** Là tập hợp các kỹ thuật và nguyên tắc bảo vệ ứng dụng web, dữ liệu người dùng và hạ tầng máy chủ trước các cuộc tấn công mạng (truy cập trái phép, đánh cắp dữ liệu, giả mạo yêu cầu, tiêm mã độc).
- **Tam giác an toàn thông tin (CIA Triad):**
  - **Confidentiality (Bảo mật):** Dữ liệu chỉ người có quyền mới xem được (mật khẩu mã hóa, chống IDOR/SQLi).
  - **Integrity (Toàn vẹn):** Dữ liệu không bị sửa đổi trái phép (chống CSRF, chống sửa giá).
  - **Availability (Sẵn sàng):** Hệ thống hoạt động ổn định, không bị gián đoạn.
- **Chuẩn OWASP Top 10:** Bộ tiêu chuẩn hàng đầu thế giới liệt kê 10 nhóm rủi ro bảo mật web nghiêm trọng nhất (Broken Access Control, Injection, Cryptographic Failures, Insecure Design...).

---

## Slide 4: Công nghệ & Cài đặt Môi trường
- **Frontend & Backend:** Next.js `16.5.3` (App Router + Turbopack), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3`
- **Cơ sở dữ liệu:** SQLite nhúng qua `sql.js` (`^1.17.0` WebAssembly) lưu tại `data/plantshop.db`
- **Bảo mật & Xác thực:** `bcryptjs` (`^3.0.3`), Cookie phiên `HttpOnly` / `SameSite`, Anti-CSRF Token, CSP
- **Khởi chạy dự án:**
  - `npm install` → `npm run lint` → `npm run build` → `npm run dev` (`http://localhost:3000`)

---

## Slide 5: Kiến trúc Hệ thống & Cơ sở Dữ liệu
- **Kiến trúc Full-stack Next.js:**
  - Client UI (`AppProvider`, Pages) ↔ API Routes (`/api/*`) ↔ `sql.js` + `data/plantshop.db`
- **Cơ sở dữ liệu (9 bảng chính):**
  - Nhóm tài khoản & quyền: `accounts`, `roles`, `authorities`, `sessions`
  - Nhóm bán hàng: `categories`, `products`, `orders`, `order_details`, `reviews`
- **Hình minh họa đính kèm:** Sơ đồ **ERD** (`erd-mocnhien.png`) & **Database Diagram** (`database-diagram-mocnhien.png`).

---

## Slide 6: Demo Giao diện Khách hàng (Storefront)
- **Trang chủ (`/`) & Giới thiệu (`/about`):** Phong cách Botanical Editorial, lọc nhanh theo không gian sống.
- **Bộ sưu tập (`/products`, `/products/[id]`):** Tìm kiếm, lọc danh mục, xem thông số ánh sáng/độ khó, đánh giá sao.
- **Cẩm nang chăm sóc (`/care`) & Thanh toán (`/checkout`):** Hướng dẫn chăm cây, đặt hàng với họ tên người nhận.
- **Hình minh họa đính kèm:** Ảnh chụp màn hình thực tế Trang chủ & Cẩm nang chăm sóc.

---

## Slide 7: Demo Trang Quản trị (`/admin`)
- **Điều hướng theo quyền:** Đăng nhập `ADMIN` / `STAFF` tự động vào `/admin` (ẩn Navbar/Footer cửa hàng); bấm **Đăng xuất** quay về `/`.
- **Chức năng quản trị:**
  - Tổng quan thống kê (Đơn hàng, Doanh thu, Sản phẩm, Tài khoản)
  - CRUD Tài khoản, Danh mục, Sản phẩm (Create / Update / Delete / Reset)
  - Cập nhật trạng thái Đơn hàng & Ma trận Phân quyền (`USER`, `STAFF`, `ADMIN`)

---

## Slide 8: Lỗ hổng 1 — SQL Injection (SQLi): Lý thuyết
- **Lý thuyết (Khái niệm & Phân loại):**
  - Kỹ thuật chèn mã lệnh SQL độc hại vào dữ liệu đầu vào (form đăng nhập, ô tìm kiếm, tham số URL) để thay đổi cấu trúc câu truy vấn gốc.
  - Phân loại: *In-band SQLi* (Error-based, Union-based `UNION SELECT`) và *Blind SQLi* (Boolean/Time-based).
- **Tác hại:** Vượt qua đăng nhập (`admin' --`), đọc trộm bảng `accounts` (`username`, `password_hash`, `email`), sửa/xóa dữ liệu trái phép.

---

## Slide 9: SQL Injection — Nguyên nhân & Giải pháp trong Project
- **Nguyên nhân:**
  - Nối trực tiếp input của người dùng vào câu SQL (`db.exec("... WHERE username = '" + username + "'")`) tại `/api/auth/login` và `/api/products`.
  - Hệ quản trị CSDL không phân biệt được mã lệnh SQL và dữ liệu.
  - Trả về thông báo lỗi SQL chi tiết ra ngoài cho Client.
- **Giải pháp trong Project:**
  - Dùng **Parameterized Query (Prepared Statements)** qua `queryOne` / `queryAll` (`stmt.bind(params)` trong `src/lib/db.ts`).
  - Xác thực mật khẩu bằng `bcryptjs.compareSync()` thay vì so sánh chuỗi trong SQL.
  - Ẩn thông báo lỗi SQL chi tiết ở tầng API.

---

## Slide 10: Lỗ hổng 2 — Stored XSS: Lý thuyết, Nguyên nhân & Giải pháp
- **Lý thuyết:**
  - Mã JavaScript độc hại được gửi lên và **lưu trữ vĩnh viễn** trong CSDL (bình luận sản phẩm), tự động thực thi trên trình duyệt của người dùng khác khi xem trang.
  - Tác hại: Đánh cắp cookie (`document.cookie`), chiếm quyền phiên (Session Hijacking), chuyển hướng lừa đảo.
- **Nguyên nhân:**
  - Lưu nguyên văn chuỗi HTML/JS vào bảng `reviews` mà không lọc/mã hóa đầu vào.
  - Render bình luận bằng `dangerouslySetInnerHTML` và cookie phiên thiếu cờ `HttpOnly`.
- **Giải pháp trong Project (`reviews/route.ts`, `security.ts`, `auth.ts`):**
  - Lọc & mã hóa ký tự HTML bằng `sanitizePlainText()` trước khi lưu DB.
  - Hiển thị bình luận qua React JSX (`<p>{r.comment}</p>`).
  - Bật `httpOnly: true` cho session cookie & cấu hình `Content-Security-Policy`.

---

## Slide 11: Lỗ hổng 3 — CSRF: Lý thuyết, Nguyên nhân & Giải pháp
- **Lý thuyết:**
  - Kẻ tấn công lừa trình duyệt của nạn nhân (đang đăng nhập hợp lệ) tự động gửi request `POST` trái phép tới server thông qua trang web thứ ba.
  - Cơ chế: Trình duyệt mặc định tự động đính kèm cookie phiên vào mọi request cùng tên miền.
- **Nguyên nhân:**
  - Server chỉ dựa vào cookie phiên để xác thực mà thiếu Anti-CSRF Token và không kiểm tra `Origin` header.
  - Cookie phiên không thiết lập thuộc tính `SameSite`.
- **Giải pháp trong Project (`security.ts`, `AppProvider.tsx`, `auth.ts`):**
  - Sinh `csrfToken` ngẫu nhiên gắn với `sessions`; Frontend gửi header `X-CSRF-Token`, Backend đối chiếu qua `verifyCsrf()`.
  - Kiểm tra `Origin` khớp với `Host` để chặn Cross-Origin POST.
  - Thiết lập `SameSite: "lax"` cho cookie phiên.

---

## Slide 12: Lỗ hổng 4 — IDOR: Lý thuyết, Nguyên nhân & Giải pháp
- **Lý thuyết:**
  - Thuộc nhóm *Broken Object Level Authorization (BOLA)* — ứng dụng dùng trực tiếp ID tuần tự trên URL (`/orders/1`, `/orders/2`) để truy xuất tài nguyên.
  - Tác hại: Đọc trộm thông tin cá nhân (địa chỉ, SĐT) hoặc hủy đơn hàng của người dùng khác.
- **Nguyên nhân:**
  - Backend chỉ truy vấn đơn hàng theo `id` mà **không kiểm tra quyền sở hữu** (`order.username === session.username`).
  - Dùng khóa chính tự tăng dễ đoán trực tiếp trên URL.
- **Giải pháp trong Project (`orders/[id]/route.ts`):**
  - Kiểm tra quyền sở hữu ở Backend: `order.username === session.username` (hoặc `ADMIN`/`STAFF`), trả về `403 Forbidden` nếu vi phạm.
  - Dùng mã đơn ngẫu nhiên `order_code` (`ORD-XXXXXXXX`) thay ID số tuần tự trên URL.

---

## Slide 13: Bảo mật Logic Nghiệp vụ & Phân quyền (RBAC)
- **Lý thuyết:**
  - Lỗ hổng Logic nghiệp vụ xảy ra khi tin tưởng dữ liệu nhạy cảm từ Client; Broken Access Control xảy ra khi thiếu kiểm tra vai trò ở tầng API.
- **Nguyên nhân:**
  - Nếu Server tin tưởng đơn giá/tổng tiền từ Client, kẻ tấn công có thể sửa giá xuống `1.000đ`.
  - Nếu chỉ ẩn nút quản trị ở Frontend mà không kiểm tra vai trò ở API, người dùng thường vẫn gọi được API `/api/admin`.
- **Giải pháp trong Project:**
  - **Chống sửa giá (`/api/orders`):** Client chỉ gửi `{ productId, quantity }`; Server tự truy vấn giá gốc và kiểm tra tồn kho (`stock >= qty`) từ SQLite.
  - **Kiểm soát RBAC (`/api/admin`):** Kiểm tra `session.roles` (`ADMIN`/`STAFF`) tại mọi API quản trị; thao tác tài khoản & phân quyền bắt buộc quyền `ADMIN`.

---

## Slide 14: Kết luận & Hướng phát triển
- **Kết quả đạt được:**
  - Hoàn thiện website bán cây cảnh **Mộc Nhiên** đầy đủ chức năng khách hàng và quản trị.
  - Nắm vững lý thuyết, nguyên nhân và triển khai phòng thủ đồng bộ cho SQLi, Stored XSS, CSRF, IDOR, Business Logic & RBAC.
- **Hướng phát triển:**
  - Chuyển đổi CSDL sang PostgreSQL khi triển khai quy mô lớn.
  - Tích hợp thanh toán trực tuyến, thông báo email và bật HTTPS/HSTS ở môi trường Production.
- **Cảm ơn thầy/cô và các bạn đã lắng nghe!**
