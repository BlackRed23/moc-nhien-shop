# NOTE CODE VÁ LỖI & KỊCH BẢN SHOW KHI BẢO VỆ ĐỒ ÁN
**Dự án:** Website Bán Cây cảnh **Mộc Nhiên** (`d:\hoc\bmweb\new` — `http://localhost:3000`)

---

## 1. SQL Injection (SQLi)

### Vị trí mở nhanh trong IDE
- Đăng nhập: [src/app/api/auth/login/route.ts](file:///d:/hoc/bmweb/new/src/app/api/auth/login/route.ts#L20-L50)
- Tìm kiếm sản phẩm: [src/app/api/products/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/route.ts#L15-L55)
- Hàm lõi Prepared Statements: [src/lib/db.ts](file:///d:/hoc/bmweb/new/src/lib/db.ts#L334-L356)

### Code đã vá trong Project
```ts
// src/app/api/auth/login/route.ts — Dùng Prepared Statement (?) + bcrypt.compareSync()
const user = queryOne<{
  username: string;
  password_hash: string;
  fullname: string;
  email: string;
  is_active: number;
}>(
  db,
  "SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = ?",
  [username.trim()]
);

if (!user || user.is_active === 0 || !bcrypt.compareSync(password, user.password_hash)) {
  return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
}
```

```ts
// src/app/api/products/route.ts — Bind tham số tìm kiếm bằng placeholder ?
if (q.trim()) {
  sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
  params.push(`%${q.trim()}%`, `%${q.trim()}%`);
}
const products = queryAll(db, sql, params);
```

### Cách show trực tiếp trên trình duyệt
- Vào `/login`, nhập tên đăng nhập `'` + mật khẩu bất kỳ → báo **`401 Unauthorized`** (*"Sai tên đăng nhập hoặc mật khẩu"*), không vỡ câu SQL và không báo lỗi `500`.
- Vào `/products`, nhập `' OR 1=1` vào ô tìm kiếm → trả **`200 OK`** (*"Không tìm thấy cây phù hợp."*).

---

## 2. Stored Cross-Site Scripting (Stored XSS)

### Vị trí mở nhanh trong IDE
- Lọc đầu vào ở Server: [src/app/api/products/[id]/reviews/route.ts](file:///d:/hoc/bmweb/new/src/app/api/products/%5Bid%5D/reviews/route.ts#L33-L52)
- Escape khi hiển thị ở Frontend: [src/app/products/[id]/page.tsx](file:///d:/hoc/bmweb/new/src/app/products/%5Bid%5D/page.tsx#L203-L208)
- Hàm `sanitizePlainText` & `withSecurityHeaders`: [src/lib/security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts#L37-L60)
- Cookie `httpOnly: true`: [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts#L89-L110)

### Code đã vá trong Project
```ts
// src/lib/security.ts — Lọc thẻ <script>, sự kiện on*=, javascript: và mã hóa < >
export function sanitizePlainText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"));
}

// Bật HTTP Security Headers (CSP, nosniff, DENY)
export function withSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'self';"
  );
  return res;
}
```

```tsx
// src/app/products/[id]/page.tsx — Render JSX chuẩn (tự động escape), KHÔNG dùng dangerouslySetInnerHTML
<p className="text-sm text-[#4A6B5D]">{r.comment}</p>
```

### Cách show trực tiếp trên trình duyệt
1. Đăng nhập `user1` / `User@123`, mở **DevTools → Application → Cookies**: chỉ rõ `botanica_session` có **`HttpOnly ✓`**.
2. Gõ `document.cookie` trong **Console**: không đọc được `botanica_session`.
3. Gửi bình luận `<b>Test HTML</b>` tại `/products/1`: chỉ hiển thị dạng chữ thuần, không in đậm; Response Headers có `Content-Security-Policy`.

---

## 3. Cross-Site Request Forgery (CSRF)

### Vị trí mở nhanh trong IDE
- Kiểm tra `Origin` & `X-CSRF-Token`: [src/lib/security.ts](file:///d:/hoc/bmweb/new/src/lib/security.ts#L4-L35)
- Cookie `sameSite: "lax"`: [src/lib/auth.ts](file:///d:/hoc/bmweb/new/src/lib/auth.ts#L89-L110)
- Áp dụng tại API: [src/app/api/account/profile/route.ts](file:///d:/hoc/bmweb/new/src/app/api/account/profile/route.ts#L44-L49)

### Code đã vá trong Project
```ts
// src/lib/security.ts — Đối chiếu Origin == Host & X-CSRF-Token == session.csrfToken
export function verifyCsrf(req: NextRequest, session: UserSession, bodyToken?: string) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return { ok: false, reason: `Cross-origin request blocked (${originHost} != ${host})` };
    }
  }
  const token = req.headers.get("x-csrf-token") || bodyToken;
  if (!token || token !== session.csrfToken) {
    return { ok: false, reason: "Missing or invalid Anti-CSRF Token" };
  }
  return { ok: true };
}
```

```ts
// src/lib/auth.ts — Gắn cookie SameSite: "lax"
res.cookies.set(SESSION_COOKIE, token, {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60,
});
```

### Cách show trực tiếp trên trình duyệt
- Trong **Application → Cookies**: chỉ rõ cột **`SameSite: Lax`**.
- Chạy lệnh gọi API thiếu `X-CSRF-Token` trong Console:
  ```js
  fetch("/api/account/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullname: "Test CSRF", email: "test@example.com" })
  }).then(async r => console.log(r.status, await r.json()));
  ```
  → Bị chặn **`403 Forbidden`** (*"Missing or invalid Anti-CSRF Token"*).

---

## 4. Insecure Direct Object Reference (IDOR / BOLA)

### Vị trí mở nhanh trong IDE
- Kiểm tra chủ sở hữu & `order_code`: [src/app/api/orders/[id]/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/%5Bid%5D/route.ts#L44-L66)
- Link đơn hàng dùng `order_code`: [src/app/orders/page.tsx](file:///d:/hoc/bmweb/new/src/app/orders/page.tsx#L50-L56)

### Code đã vá trong Project
```ts
// src/app/api/orders/[id]/route.ts — Object-Level Authorization
if (order.username !== session.username && !isAdminOrStaff) {
  return NextResponse.json(
    { error: "403 Forbidden: Bạn không có quyền xem đơn hàng của người khác" },
    { status: 403 }
  );
}
if (isNumeric && !isAdminOrStaff) {
  return NextResponse.json(
    { error: "403 Forbidden: Vui lòng truy cập bằng mã đơn hàng bảo mật (order_code)" },
    { status: 403 }
  );
}
```

### Cách show trực tiếp trên trình duyệt
- Đăng nhập `user2` / `User@123`, chạy trong Console để thử xem đơn số `1` (của `user1`):
  ```js
  fetch("/api/orders/1").then(async r => console.log(r.status, await r.json()));
  ```
  → Bị chặn **`403 Forbidden`** (*"Bạn không có quyền xem đơn hàng của người khác"*).

---

## 5. Logic Nghiệp vụ (Chống sửa giá) & Phân quyền (RBAC)

### Vị trí mở nhanh trong IDE
- Chống sửa giá đơn hàng: [src/app/api/orders/route.ts](file:///d:/hoc/bmweb/new/src/app/api/orders/route.ts#L53-L80)
- Kiểm soát phân quyền RBAC: [src/app/api/admin/route.ts](file:///d:/hoc/bmweb/new/src/app/api/admin/route.ts#L8-L25)

### Code đã vá trong Project
```ts
// src/app/api/orders/route.ts — Server tự truy vấn đơn giá gốc & tồn kho từ SQLite
const product = queryOne<{ id: number; price: number; stock: number; available: number; name: string }>(
  db,
  "SELECT id, price, stock, available, name FROM products WHERE id = ?",
  [Number(item.productId)]
);
totalAmount += product.price * qty;
```

```ts
// src/app/api/admin/route.ts — Chặn tài khoản USER gọi API quản trị
const session = await getSession();
if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
  return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 403 });
}
```

### Cách show trực tiếp trên trình duyệt
- **Chống sửa giá (`user1`):**
  ```js
  const csrf = document.cookie.split("; ").find(c => c.startsWith("botanica_csrf="))?.split("=")[1];
  fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
    body: JSON.stringify({
      recipientName: "Trần Minh Anh", address: "Quận 1, TP.HCM", phone: "0901234567",
      totalAmount: 1000, items: [{ productId: 1, quantity: 1, price: 1000 }]
    })
  }).then(async r => console.log(r.status, await r.json()));
  ```
  → Đơn hàng tạo ra vẫn có `totalAmount: 450000` (bỏ qua giá giả `1000`).
- **RBAC (`user1` gọi `/api/admin`):**
  ```js
  fetch("/api/admin").then(async r => console.log(r.status, await r.json()));
  ```
  → Bị chặn **`403 Forbidden`** (*"Không có quyền truy cập"*).
