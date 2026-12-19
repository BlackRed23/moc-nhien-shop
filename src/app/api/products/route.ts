import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, getSecurityConfig, queryAll, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET(req: NextRequest) {
  const config = await getSecurityConfig();
  const db = await getDb();

  const q = req.nextUrl.searchParams.get("q") ?? "";
  const category = req.nextUrl.searchParams.get("category") ?? "";
  const care = req.nextUrl.searchParams.get("care") ?? "";

  try {
    if (config.sqli === "vulnerable" && q.trim() !== "") {
      // INTENTIONALLY VULNERABLE: Direct SQL string interpolation for SQLi demo
      // Matches 9 columns so UNION SELECT 1, username, password_hash, email, 0, 1, '1', '', '' FROM accounts -- works!
      const unsafeSql = `
        SELECT p.id, p.name, p.description, p.image, p.price, p.stock, p.category_id, p.care_level, p.light_requirement
        FROM products p
        WHERE p.available = 1 AND p.name LIKE '%${q}%'
        ${category ? `AND p.category_id = '${category}'` : ""}
        ${care ? `AND p.care_level = '${care}'` : ""}
        ORDER BY p.id DESC
      `;
      const res = db.exec(unsafeSql);
      const products =
        res.length > 0
          ? res[0].values.map((row) => ({
              id: row[0],
              name: row[1],
              description: row[2],
              image: row[3],
              price: Number(row[4]),
              stock: Number(row[5]),
              category_id: row[6],
              care_level: row[7],
              light_requirement: row[8],
            }))
          : [];
      return withSecurityHeaders(NextResponse.json({ products, mode: "vulnerable" }), config);
    }

    // SECURE MODE: Parameterized Query
    let sql = `
      SELECT p.id, p.public_id, p.name, p.description, p.image, p.price, p.stock,
             p.available, p.category_id, c.name as category_name, p.care_level, p.light_requirement
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.available = 1
    `;
    const params: string[] = [];

    if (q.trim()) {
      sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
      params.push(`%${q.trim()}%`, `%${q.trim()}%`);
    }
    if (category) {
      sql += " AND p.category_id = ?";
      params.push(category);
    }
    if (care) {
      sql += " AND p.care_level = ?";
      params.push(care);
    }
    sql += " ORDER BY p.id DESC";

    const products = queryAll(db, sql, params);
    return withSecurityHeaders(NextResponse.json({ products, mode: "secure" }), config);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          config.sqli === "vulnerable"
            ? `SQL Error: ${(err as Error).message}`
            : "Không thể tải danh sách sản phẩm",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const config = await getSecurityConfig();
  const session = await getSession();
  if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
    return NextResponse.json({ error: "Không có quyền thực hiện" }, { status: 403 });
  }

  const csrf = verifyCsrf(req, session, config);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      price?: number;
      stock?: number;
      category_id?: string;
      image?: string;
      description?: string;
      care_level?: string;
      light_requirement?: string;
    };

    if (!body.name || !body.price || !body.category_id) {
      return NextResponse.json({ error: "Thiếu thông tin sản phẩm bắt buộc" }, { status: 400 });
    }

    const db = await getDb();
    const safeName = config.xss === "secure" ? sanitizePlainText(body.name.trim()) : body.name.trim();
    const safeDesc =
      config.xss === "secure"
        ? sanitizePlainText((body.description ?? "").trim())
        : (body.description ?? "").trim();

    db.run(
      `INSERT INTO products (public_id, name, image, price, stock, available, category_id, description, care_level, light_requirement)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        safeName,
        body.image || "/images/plants/monstera.svg",
        Math.max(0, Math.round(Number(body.price))),
        Math.max(0, Math.round(Number(body.stock ?? 10))),
        body.category_id,
        safeDesc,
        body.care_level || "Dễ chăm sóc",
        body.light_requirement || "Ánh sáng gián tiếp",
      ]
    );
    await saveDb();

    return withSecurityHeaders(NextResponse.json({ ok: true }, { status: 201 }), config);
  } catch {
    return NextResponse.json({ error: "Lỗi tạo sản phẩm" }, { status: 500 });
  }
}
