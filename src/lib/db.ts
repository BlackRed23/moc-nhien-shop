import fs from "fs";
import path from "path";
import initSqlJs, { Database, SqlValue } from "sql.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "plantshop.db");

let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

export interface SecurityConfig {
  sqli: "vulnerable" | "secure";
  xss: "vulnerable" | "secure";
  csrf: "vulnerable" | "secure";
  idor: "vulnerable" | "secure";
}

function persistDb(db: Database) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function seedDatabase(db: Database) {
  const schema = `
    CREATE TABLE IF NOT EXISTS accounts (
      username TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      fullname TEXT NOT NULL,
      email TEXT NOT NULL,
      photo TEXT DEFAULT '/images/avatar-default.svg',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS authorities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      role_id TEXT NOT NULL,
      FOREIGN KEY (username) REFERENCES accounts(username),
      FOREIGN KEY (role_id) REFERENCES roles(id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL,
      name TEXT NOT NULL,
      image TEXT NOT NULL,
      price INTEGER NOT NULL,
      stock INTEGER NOT NULL DEFAULT 20,
      available INTEGER NOT NULL DEFAULT 1,
      category_id TEXT NOT NULL,
      description TEXT NOT NULL,
      care_level TEXT DEFAULT 'Dễ chăm sóc',
      light_requirement TEXT DEFAULT 'Ánh sáng gián tiếp',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL,
      recipient_name TEXT,
      create_date TEXT DEFAULT (datetime('now')),
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      FOREIGN KEY (username) REFERENCES accounts(username)
    );

    CREATE TABLE IF NOT EXISTS order_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (username) REFERENCES accounts(username)
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      csrf_token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (username) REFERENCES accounts(username)
    );

    CREATE TABLE IF NOT EXISTS security_config (
      key TEXT PRIMARY KEY,
      mode TEXT NOT NULL
    );
  `;

  db.run(schema);

  const countRes = db.exec("SELECT COUNT(*) as c FROM accounts");
  const accountCount = Number(countRes[0]?.values[0]?.[0] ?? 0);
  if (accountCount > 0) {
    // Migrate legacy .svg product images and descriptions to realistic .jpg photos
    const upgrades: Array<[string, string, string]> = [
      ["/images/plants/monstera.svg", "/images/plants/monstera.jpg", "Cây nội thất biểu tượng với tán lá xẻ thùy nghệ thuật, xanh mướt và khỏe mạnh. Chiều cao 65–80cm kèm chậu gốm sứ kem cao cấp, giúp thanh lọc không khí và tạo điểm nhấn sang trọng cho phòng khách. Tưới 1–2 lần/tuần khi đất mặt se khô."],
      ["/images/plants/fiddle-leaf.svg", "/images/plants/fiddle-leaf.jpg", "Dáng cây vươn thẳng thanh lịch cùng tán lá to bản xanh bóng, cao 90–110cm kèm chậu đất nung mộc. Rất được ưa chuộng trong không gian kiến trúc tối giản, phòng khách hoặc studio. Tưới 1 lần/tuần, lau lá định kỳ."],
      ["/images/plants/snake-plant.svg", "/images/plants/snake-plant.jpg", "Loài cây lọc khí hàng đầu ban đêm (nhả O2, hấp thụ formaldehyde), cực kỳ bền bỉ. Cao 35–45cm kèm chậu gốm than chì, phù hợp bàn làm việc, phòng ngủ hoặc người mới bắt đầu. Tưới 10–14 ngày/lần."],
      ["/images/plants/calathea.svg", "/images/plants/calathea.jpg", "Lá tròn bản lớn với vân sọc bạc tinh tế, khép nhẹ lá vào ban đêm. Cao 40–50cm kèm chậu gốm men be ấm áp, mang lại vẻ mềm mại và thư thái cho góc đọc sách. Giữ ẩm nhẹ cho đất, tưới 2 lần/tuần."],
      ["/images/plants/succulent.svg", "/images/plants/succulent.jpg", "Hoa thị xếp lớp đều đặn phủ phấn trắng xanh dịu mắt, đường kính tán 10–12cm trồng sẵn trong chậu đất nung phủ sỏi tự nhiên. Thích hợp đặt bệ cửa sổ hoặc bàn học có nắng nhẹ. Tưới 7–10 ngày/lần."],
      ["/images/plants/pothos.svg", "/images/plants/pothos.jpg", "Dây rủ mềm mại với lá loang trắng xanh tự nhiên, đã thuần dưỡng rễ thủy sinh khỏe mạnh trong bình thủy tinh trong suốt. Dễ quan sát mực nước, thay nước sạch 1 lần/tuần."],
      ["/images/plants/zz-plant.svg", "/images/plants/zz-plant.jpg", "Tượng trưng cho tài lộc và thịnh vượng, thân mọng nước cùng lá xanh bóng khỏe mạnh. Cao 45–55cm kèm chậu gốm xanh rêu, chịu hạn và máy lạnh cực tốt. Tưới 10–14 ngày/lần."],
      ["/images/plants/peace-lily.svg", "/images/plants/peace-lily.jpg", "Hoa trắng thanh khiết nổi bật trên nền lá xanh thẫm, trồng trong bình thủy tinh gân sang trọng. Giúp cân bằng độ ẩm phòng điều hòa và lọc bụi mịn hiệu quả. Thay nước sạch 5–7 ngày/lần."],
    ];
    let migrated = false;
    const orderCols = queryAll<{ name: string }>(db, "PRAGMA table_info(orders)");
    if (!orderCols.some((c) => c.name === "recipient_name")) {
      db.run("ALTER TABLE orders ADD COLUMN recipient_name TEXT");
      migrated = true;
    }
    for (const [oldImg, newImg, newDesc] of upgrades) {
      const found = queryOne<{ id: number }>(db, "SELECT id FROM products WHERE image = ?", [oldImg]);
      if (found) {
        db.run("UPDATE products SET image = ?, description = ? WHERE image = ?", [newImg, newDesc, oldImg]);
        migrated = true;
      }
    }
    if (migrated) persistDb(db);
    return;
  }

  // Seed roles
  db.run("INSERT INTO roles (id, name) VALUES ('ADMIN', 'Quản trị viên'), ('STAFF', 'Nhân viên'), ('USER', 'Khách hàng')");

  // Seed accounts
  const adminHash = bcrypt.hashSync("Admin@123", 10);
  const userHash = bcrypt.hashSync("User@123", 10);

  db.run(
    "INSERT INTO accounts (username, password_hash, fullname, email) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)",
    [
      "admin", adminHash, "Nguyễn Quản Trị", "admin@mocnhien.vn",
      "user1", userHash, "Trần Minh Anh", "minhanh@gmail.com",
      "user2", userHash, "Lê Hoàng Nam", "hoangnam@gmail.com",
    ]
  );

  db.run(
    "INSERT INTO authorities (username, role_id) VALUES ('admin', 'ADMIN'), ('user1', 'USER'), ('user2', 'USER')"
  );

  // Seed categories
  db.run(`
    INSERT INTO categories (id, name, slug) VALUES
    ('CAT01', 'Cây Nội Thất', 'cay-noi-that'),
    ('CAT02', 'Cây Để Bàn', 'cay-de-ban'),
    ('CAT03', 'Sen Đá & Xương Rồng', 'sen-da-xuong-rong'),
    ('CAT04', 'Cây Thủy Sinh', 'cay-thuy-sinh')
  `);

  // Seed products
  const products: Array<[string, string, string, number, number, string, string, string, string]> = [
    [
      crypto.randomUUID(),
      "Monstera Deliciosa (Trầu Bà Lá Xẻ)",
      "/images/plants/monstera.jpg",
      450000,
      18,
      "CAT01",
      "Cây nội thất biểu tượng với tán lá xẻ thùy nghệ thuật, xanh mướt và khỏe mạnh. Chiều cao 65–80cm kèm chậu gốm sứ kem cao cấp, giúp thanh lọc không khí và tạo điểm nhấn sang trọng cho phòng khách. Tưới 1–2 lần/tuần khi đất mặt se khô.",
      "Dễ chăm sóc",
      "Ánh sáng gián tiếp",
    ],
    [
      crypto.randomUUID(),
      "Fiddle Leaf Fig (Bàng Singapore)",
      "/images/plants/fiddle-leaf.jpg",
      580000,
      12,
      "CAT01",
      "Dáng cây vươn thẳng thanh lịch cùng tán lá to bản xanh bóng, cao 90–110cm kèm chậu đất nung mộc. Rất được ưa chuộng trong không gian kiến trúc tối giản, phòng khách hoặc studio. Tưới 1 lần/tuần, lau lá định kỳ.",
      "Trung bình",
      "Ánh sáng tán xạ mạnh",
    ],
    [
      crypto.randomUUID(),
      "Sansevieria (Lưỡi Hổ Vàng)",
      "/images/plants/snake-plant.jpg",
      220000,
      30,
      "CAT02",
      "Loài cây lọc khí hàng đầu ban đêm (nhả O2, hấp thụ formaldehyde), cực kỳ bền bỉ. Cao 35–45cm kèm chậu gốm than chì, phù hợp bàn làm việc, phòng ngủ hoặc người mới bắt đầu. Tưới 10–14 ngày/lần.",
      "Rất dễ",
      "Ít đến trung bình",
    ],
    [
      crypto.randomUUID(),
      "Calathea Orbifolia (Đuôi Công Xanh)",
      "/images/plants/calathea.jpg",
      320000,
      15,
      "CAT01",
      "Lá tròn bản lớn với vân sọc bạc tinh tế, khép nhẹ lá vào ban đêm. Cao 40–50cm kèm chậu gốm men be ấm áp, mang lại vẻ mềm mại và thư thái cho góc đọc sách. Giữ ẩm nhẹ cho đất, tưới 2 lần/tuần.",
      "Trung bình",
      "Bóng râm mát",
    ],
    [
      crypto.randomUUID(),
      "Echeveria Elegans (Sen Đá Ngọc Bích)",
      "/images/plants/succulent.jpg",
      110000,
      45,
      "CAT03",
      "Hoa thị xếp lớp đều đặn phủ phấn trắng xanh dịu mắt, đường kính tán 10–12cm trồng sẵn trong chậu đất nung phủ sỏi tự nhiên. Thích hợp đặt bệ cửa sổ hoặc bàn học có nắng nhẹ. Tưới 7–10 ngày/lần.",
      "Rất dễ",
      "Nắng nhẹ 3-4h/ngày",
    ],
    [
      crypto.randomUUID(),
      "Pothos Marble Queen (Trầu Bà Cẩm Thạch)",
      "/images/plants/pothos.jpg",
      165000,
      25,
      "CAT04",
      "Dây rủ mềm mại với lá loang trắng xanh tự nhiên, đã thuần dưỡng rễ thủy sinh khỏe mạnh trong bình thủy tinh trong suốt. Dễ quan sát mực nước, thay nước sạch 1 lần/tuần.",
      "Rất dễ",
      "Ánh sáng yếu - vừa",
    ],
    [
      crypto.randomUUID(),
      "Zamioculcas (Kim Tiền Phong Thủy)",
      "/images/plants/zz-plant.jpg",
      290000,
      22,
      "CAT02",
      "Tượng trưng cho tài lộc và thịnh vượng, thân mọng nước cùng lá xanh bóng khỏe mạnh. Cao 45–55cm kèm chậu gốm xanh rêu, chịu hạn và máy lạnh cực tốt. Tưới 10–14 ngày/lần.",
      "Rất dễ",
      "Ánh sáng văn phòng",
    ],
    [
      crypto.randomUUID(),
      "Peace Lily (Lan Ý Thủy Sinh)",
      "/images/plants/peace-lily.jpg",
      260000,
      14,
      "CAT04",
      "Hoa trắng thanh khiết nổi bật trên nền lá xanh thẫm, trồng trong bình thủy tinh gân sang trọng. Giúp cân bằng độ ẩm phòng điều hòa và lọc bụi mịn hiệu quả. Thay nước sạch 5–7 ngày/lần.",
      "Dễ chăm sóc",
      "Ánh sáng gián tiếp",
    ],
  ];

  for (const p of products) {
    db.run(
      `INSERT INTO products (public_id, name, image, price, stock, available, category_id, description, care_level, light_requirement)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
      p
    );
  }

  // Seed 2 orders (order #1 belongs to user1, order #2 belongs to user2) for IDOR demo
  const order1Code = "ORD-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  const order2Code = "ORD-" + crypto.randomUUID().slice(0, 8).toUpperCase();

  db.run(
    `INSERT INTO orders (order_code, username, address, phone, total_amount, status) VALUES
     (?, 'user1', '123 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM', '0901234567', 670000, 'CONFIRMED'),
     (?, 'user2', '456 Võ Văn Ngân, TP. Thủ Đức, TP.HCM', '0987654321', 320000, 'PENDING')`,
    [order1Code, order2Code]
  );

  db.run(
    `INSERT INTO order_details (order_id, product_id, price, quantity) VALUES
     (1, 1, 450000, 1),
     (1, 3, 220000, 1),
     (2, 4, 320000, 1)`
  );

  // Seed initial reviews
  db.run(
    `INSERT INTO reviews (product_id, username, rating, comment) VALUES
     (1, 'user1', 5, 'Cây Monstera lá rất xanh và khỏe, đóng gói cẩn thận giao trong ngày!'),
     (3, 'user2', 5, 'Đặt trên bàn làm việc nhìn cực kỳ gọn gàng và dễ chịu.')`
  );

  // Default security_config: start in vulnerable mode so demo works immediately, or toggleable in /lab
  db.run(
    `INSERT INTO security_config (key, mode) VALUES
     ('sqli', 'vulnerable'),
     ('xss', 'vulnerable'),
     ('csrf', 'vulnerable'),
     ('idor', 'vulnerable')`
  );

  persistDb(db);
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const wasmPath = path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm");
      const wasmBuffer = fs.readFileSync(wasmPath);
      const wasmBinary = wasmBuffer.buffer.slice(
        wasmBuffer.byteOffset,
        wasmBuffer.byteOffset + wasmBuffer.byteLength
      );
      const SQL = await initSqlJs({ wasmBinary });

      let db: Database;
      if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(fileBuffer);
      } else {
        db = new SQL.Database();
      }
      seedDatabase(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}

export async function saveDb() {
  const db = await getDb();
  persistDb(db);
}

export function queryAll<T = Record<string, SqlValue>>(
  db: Database,
  sql: string,
  params: SqlValue[] = []
): T[] {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export function queryOne<T = Record<string, SqlValue>>(
  db: Database,
  sql: string,
  params: SqlValue[] = []
): T | null {
  const rows = queryAll<T>(db, sql, params);
  return rows[0] ?? null;
}

export async function getSecurityConfig(): Promise<SecurityConfig> {
  const db = await getDb();
  const rows = queryAll<{ key: string; mode: string }>(db, "SELECT key, mode FROM security_config");
  const cfg: SecurityConfig = {
    sqli: "vulnerable",
    xss: "vulnerable",
    csrf: "vulnerable",
    idor: "vulnerable",
  };
  for (const r of rows) {
    if (r.key in cfg && (r.mode === "vulnerable" || r.mode === "secure")) {
      cfg[r.key as keyof SecurityConfig] = r.mode;
    }
  }
  return cfg;
}

export async function updateSecurityConfig(key: keyof SecurityConfig, mode: "vulnerable" | "secure") {
  const db = await getDb();
  db.run("INSERT OR REPLACE INTO security_config (key, mode) VALUES (?, ?)", [key, mode]);
  persistDb(db);
}
