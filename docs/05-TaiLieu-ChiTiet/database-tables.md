# Mô tả Cơ sở Dữ liệu — Web Bán Cây Cảnh Mộc Nhiên

## Bảng tổng hợp mô tả các bảng trong CSDL

| TT | Tên bảng | Mục đích của bảng trong chương trình |
| :---: | :--- | :--- |
| 1 | **ACCOUNTS** | Chứa thông tin người dùng, bao gồm: tên đăng nhập, mật khẩu (đã mã hóa bcrypt), họ tên, email, hình đại diện và trạng thái hoạt động. Dùng để xác thực và quản lý tài khoản của khách hàng, nhân viên và quản trị viên. |
| 2 | **ROLES** | Chứa thông tin về các vai trò truy cập hệ thống, bao gồm: mã vai trò (`id`) và tên vai trò (`name`). Các vai trò gồm `ADMIN` (Quản trị viên), `STAFF` (Nhân viên) và `USER` (Khách hàng). |
| 3 | **AUTHORITIES** | Bảng trung gian liên kết giữa `ACCOUNTS` và `ROLES` để phân quyền chi tiết cho từng tài khoản (một tài khoản có thể có một hoặc nhiều vai trò). |
| 4 | **CATEGORIES** | Chứa thông tin các danh mục cây cảnh (ví dụ: Cây Nội Thất, Cây Để Bàn, Sen Đá & Xương Rồng, Cây Thủy Sinh) gồm mã danh mục, tên danh mục và đường dẫn tĩnh (`slug`). |
| 5 | **PRODUCTS** | Lưu trữ toàn bộ thông tin sản phẩm cây cảnh: tên cây, hình ảnh, giá bán, số lượng tồn kho, trạng thái hiển thị, danh mục, mô tả chi tiết, độ khó chăm sóc và yêu cầu ánh sáng. |
| 6 | **ORDERS** | Lưu thông tin đơn đặt hàng của khách hàng: mã đơn hàng (`order_code`), tài khoản đặt, tên người nhận, ngày tạo, địa chỉ giao cây, số điện thoại, tổng tiền và trạng thái xử lý đơn. |
| 7 | **ORDER_DETAILS** | Lưu chi tiết từng sản phẩm thuộc mỗi đơn hàng, bao gồm mã đơn hàng, mã sản phẩm, đơn giá tại thời điểm đặt và số lượng mua. |
| 8 | **REVIEWS** | Lưu trữ đánh giá và nhận xét của khách hàng đối với từng sản phẩm (số sao từ 1–5, nội dung bình luận và thời gian tạo). |
| 9 | **SESSIONS** | Quản lý phiên đăng nhập của người dùng trên hệ thống, lưu `token` phiên, `csrf_token` và thời gian hết hạn (`expires_at`). |

---

## 2.2.3 Bảng Mô Tả các Trường trong bảng Accounts (Tài khoản người dùng)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `username` | `TEXT` | `PRIMARY KEY` | Tên đăng nhập duy nhất của tài khoản |
| 2 | `password_hash` | `TEXT` | `NOT NULL` | Mật khẩu đã được mã hóa bằng `bcryptjs` |
| 3 | `fullname` | `TEXT` | `NOT NULL` | Họ và tên đầy đủ của người dùng |
| 4 | `email` | `TEXT` | `NOT NULL` | Địa chỉ email của người dùng |
| 5 | `photo` | `TEXT` | `DEFAULT '/images/avatar-default.svg'` | Đường dẫn ảnh đại diện |
| 6 | `is_active` | `INTEGER` | `DEFAULT 1` | Trạng thái hoạt động (`1`: đang mở, `0`: bị khóa) |
| 7 | `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Thời điểm tạo tài khoản |

---

## 2.2.4 Bảng Mô Tả các Trường trong bảng Roles (Vai trò)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `TEXT` | `PRIMARY KEY` | Mã vai trò (`ADMIN`, `STAFF`, `USER`) |
| 2 | `name` | `TEXT` | `NOT NULL` | Tên hiển thị của vai trò (Quản trị viên, Nhân viên, Khách hàng) |

---

## 2.2.5 Bảng Mô Tả các Trường trong bảng Authorities (Phân quyền)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Mã định danh tự tăng của bản ghi phân quyền |
| 2 | `username` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> accounts(username)` | Tên tài khoản được gán quyền |
| 3 | `role_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> roles(id)` | Mã vai trò được gán cho tài khoản |

---

## 2.2.6 Bảng Mô Tả các Trường trong bảng Categories (Danh mục)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `TEXT` | `PRIMARY KEY` | Mã danh mục (ví dụ: `CAT01`, `CAT02`, ...) |
| 2 | `name` | `TEXT` | `NOT NULL` | Tên danh mục cây cảnh |
| 3 | `slug` | `TEXT` | `NOT NULL` | Chuỗi định danh thân thiện URL |

---

## 2.2.7 Bảng Mô Tả các Trường trong bảng Products (Sản phẩm)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Mã định danh tự tăng của sản phẩm |
| 2 | `public_id` | `TEXT` | `NOT NULL` | Mã UUID công khai của sản phẩm |
| 3 | `name` | `TEXT` | `NOT NULL` | Tên sản phẩm cây cảnh |
| 4 | `image` | `TEXT` | `NOT NULL` | Đường dẫn hình ảnh sản phẩm |
| 5 | `price` | `INTEGER` | `NOT NULL` | Giá bán sản phẩm (VNĐ) |
| 6 | `stock` | `INTEGER` | `NOT NULL DEFAULT 20` | Số lượng tồn kho hiện tại |
| 7 | `available` | `INTEGER` | `NOT NULL DEFAULT 1` | Trạng thái kinh doanh (`1`: đang bán, `0`: đã ẩn) |
| 8 | `category_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> categories(id)` | Mã danh mục chứa sản phẩm |
| 9 | `description` | `TEXT` | `NOT NULL` | Mô tả chi tiết về cây, kích thước, chậu và cách tưới |
| 10 | `care_level` | `TEXT` | `DEFAULT 'Dễ chăm sóc'` | Mức độ dễ/khó chăm sóc |
| 11 | `light_requirement` | `TEXT` | `DEFAULT 'Ánh sáng gián tiếp'` | Yêu cầu ánh sáng phù hợp |
| 12 | `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Thời điểm thêm sản phẩm |

---

## 2.2.8 Bảng Mô Tả các Trường trong bảng Orders (Đơn hàng)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Mã định danh tự tăng của đơn hàng |
| 2 | `order_code` | `TEXT` | `NOT NULL UNIQUE` | Mã đơn hàng duy nhất (ví dụ: `ORD-XXXXXXXX`) |
| 3 | `username` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> accounts(username)` | Tài khoản người dùng đã đặt đơn |
| 4 | `recipient_name` | `TEXT` | `NULL` | Họ và tên người nhận hàng |
| 5 | `create_date` | `TEXT` | `DEFAULT (datetime('now'))` | Ngày giờ tạo đơn hàng |
| 6 | `address` | `TEXT` | `NOT NULL` | Địa chỉ giao cây |
| 7 | `phone` | `TEXT` | `NOT NULL` | Số điện thoại liên hệ nhận hàng |
| 8 | `total_amount` | `INTEGER` | `NOT NULL` | Tổng giá trị đơn hàng (VNĐ) |
| 9 | `status` | `TEXT` | `NOT NULL DEFAULT 'PENDING'` | Trạng thái đơn (`PENDING`, `CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED`) |

---

## 2.2.9 Bảng Mô Tả các Trường trong bảng OrderDetails (Chi tiết đơn hàng)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Mã định danh tự tăng của dòng chi tiết |
| 2 | `order_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY -> orders(id)` | Mã đơn hàng chứa sản phẩm |
| 3 | `product_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY -> products(id)` | Mã sản phẩm được đặt mua |
| 4 | `price` | `INTEGER` | `NOT NULL` | Đơn giá sản phẩm tại thời điểm đặt hàng (VNĐ) |
| 5 | `quantity` | `INTEGER` | `NOT NULL` | Số lượng sản phẩm đã đặt |

---

## 2.2.10 Bảng Mô Tả các Trường trong bảng Reviews (Đánh giá sản phẩm)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Mã định danh tự tăng của đánh giá |
| 2 | `product_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY -> products(id)` | Mã sản phẩm được đánh giá |
| 3 | `username` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> accounts(username)` | Tài khoản người viết đánh giá |
| 4 | `rating` | `INTEGER` | `NOT NULL DEFAULT 5` | Điểm đánh giá (từ 1 đến 5 sao) |
| 5 | `comment` | `TEXT` | `NOT NULL` | Nội dung nhận xét của khách hàng |
| 6 | `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Thời điểm gửi đánh giá |

---

## 2.2.11 Bảng Mô Tả các Trường trong bảng Sessions (Phiên đăng nhập)

| TT | Tên trường | Kiểu dữ liệu | Ràng buộc / Khóa | Diễn giải |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `token` | `TEXT` | `PRIMARY KEY` | Chuỗi token xác thực phiên đăng nhập |
| 2 | `username` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> accounts(username)` | Tài khoản sở hữu phiên đăng nhập |
| 3 | `csrf_token` | `TEXT` | `NOT NULL` | Token bảo vệ biểu mẫu gắn với phiên |
| 4 | `expires_at` | `TEXT` | `NOT NULL` | Thời điểm hết hạn của phiên đăng nhập |
