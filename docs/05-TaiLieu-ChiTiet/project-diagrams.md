# Mô hình Diagram Dự án — Mộc Nhiên

## 1. Mô hình ERD Tổng quan (Dạng đơn giản cho báo cáo)

```mermaid
erDiagram
    Roles ||--o{ Authorities : ""
    Accounts ||--o{ Authorities : ""
    Accounts ||--o{ Sessions : ""
    Accounts ||--o{ Orders : ""
    Accounts ||--o{ Reviews : ""
    Orders ||--o{ OrderDetails : ""
    Products ||--o{ OrderDetails : ""
    Categories ||--o{ Products : ""
    Products ||--o{ Reviews : ""
```

---

## 2. Sơ đồ Kiến trúc Hệ thống (System Architecture)

```mermaid
flowchart TD
    User["Người dùng / Trình duyệt"] -->|"HTTP / React UI"| App["Next.js App Router"]

    subgraph Frontend["Giao diện (Client & Server Components)"]
        Store["Cửa hàng (/, /products, /care, /about)"]
        AuthUI["Tài khoản (/login, /register, /account)"]
        OrderUI["Mua hàng (/checkout, /orders)"]
        AdminUI["Quản trị (/admin - không Navbar/Footer)"]
        Context["AppProvider (Cart localStorage, CSRF Cookie)"]
    end

    App --> Store
    App --> AuthUI
    App --> OrderUI
    App --> AdminUI
    Frontend --> Context

    subgraph Backend["API Routes (Next.js Server)"]
        AuthAPI["/api/auth/* (login, register, logout, me)"]
        ProdAPI["/api/products/* & /api/categories"]
        OrderAPI["/api/orders/* & /api/account/profile"]
        AdminAPI["/api/admin (CRUD + Phân quyền)"]
    end

    Context -->|"Fetch + Cookie + X-CSRF-Token"| Backend

    subgraph Database["Tầng Dữ liệu (src/lib/db.ts)"]
        SqlJs["sql.js (SQLite WebAssembly trên RAM)"]
        DbFile["data/plantshop.db (Lưu trữ trên đĩa)"]
        Assets["public/images/plants/*.jpg"]
    end

    Backend -->|"queryAll / queryOne"| SqlJs
    SqlJs <-->|"getDb() / saveDb()"| DbFile
    Store --> Assets
```

---

## 2. Sơ đồ Cơ sở Dữ liệu (ERD)

```mermaid
erDiagram
    accounts ||--o{ authorities : "có vai trò"
    roles ||--o{ authorities : "gán cho"
    accounts ||--o{ sessions : "tạo phiên"
    accounts ||--o{ orders : "đặt"
    accounts ||--o{ reviews : "viết"
    categories ||--o{ products : "phân loại"
    products ||--o{ order_details : "nằm trong"
    orders ||--o{ order_details : "bao gồm"
    products ||--o{ reviews : "nhận"

    accounts {
        TEXT username PK
        TEXT password_hash
        TEXT fullname
        TEXT email
        TEXT photo
        INTEGER is_active
        TEXT created_at
    }

    roles {
        TEXT id PK
        TEXT name
    }

    authorities {
        INTEGER id PK
        TEXT username FK
        TEXT role_id FK
    }

    categories {
        TEXT id PK
        TEXT name
        TEXT slug
    }

    products {
        INTEGER id PK
        TEXT public_id
        TEXT name
        TEXT image
        INTEGER price
        INTEGER stock
        INTEGER available
        TEXT category_id FK
        TEXT description
        TEXT care_level
        TEXT light_requirement
        TEXT created_at
    }

    orders {
        INTEGER id PK
        TEXT order_code UK
        TEXT username FK
        TEXT recipient_name
        TEXT create_date
        TEXT address
        TEXT phone
        INTEGER total_amount
        TEXT status
    }

    order_details {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        INTEGER price
        INTEGER quantity
    }

    reviews {
        INTEGER id PK
        INTEGER product_id FK
        TEXT username FK
        INTEGER rating
        TEXT comment
        TEXT created_at
    }

    sessions {
        TEXT token PK
        TEXT username FK
        TEXT csrf_token
        TEXT expires_at
    }

    security_config {
        TEXT key PK
        TEXT mode
    }
```

---

## 3. Luồng Nghiệp vụ Chính (Sequence Diagram)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as Next.js UI
    participant API as API Routes
    participant DB as sql.js + plantshop.db

    Note over U,DB: 1. Luồng Đăng nhập & Điều hướng theo quyền
    U->>UI: Nhập username, password tại /login
    UI->>API: POST /api/auth/login
    API->>DB: Kiểm tra accounts & authorities
    DB-->>API: Trả về user + roles
    API-->>UI: Set Cookie (session + csrf) & trả roles
    alt roles có ADMIN hoặc STAFF
        UI-->>U: Chuyển thẳng vào /admin
    else roles là USER
        UI-->>U: Chuyển về trang chủ /
    end

    Note over U,DB: 2. Luồng Đặt hàng (/checkout)
    U->>UI: Nhập họ tên, địa chỉ, SĐT & xác nhận
    UI->>API: POST /api/orders (items: productId, quantity)
    API->>DB: Lấy giá gốc & tồn kho từ bảng products
    API->>DB: INSERT orders, order_details & trừ stock
    API->>DB: saveDb() ghi xuống data/plantshop.db
    DB-->>API: Thành công (orderCode)
    API-->>UI: 201 Created
    UI-->>U: Xóa giỏ hàng & chuyển tới /orders
```
