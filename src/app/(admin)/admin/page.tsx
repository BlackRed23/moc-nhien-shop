"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Users,
  ListTree,
  Package,
  ShoppingCart,
  ShieldCheck,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface AccountRow {
  username: string;
  fullname: string;
  email: string;
  is_active: number;
  created_at: string;
  roles: string;
}

interface OrderRow {
  id: number;
  order_code: string;
  username: string;
  fullname: string;
  recipient_name?: string;
  total_amount: number;
  status: string;
  create_date: string;
}

interface ProductRow {
  id: number;
  name: string;
  image: string;
  price: number;
  stock: number;
  available: number;
  category_id: string;
  category_name: string;
  description: string;
  care_level: string;
  light_requirement: string;
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

interface AdminData {
  accounts: AccountRow[];
  orders: OrderRow[];
  products: ProductRow[];
  categories: CategoryRow[];
}

type Section = "overview" | "accounts" | "categories" | "products" | "orders" | "permissions";
type SubTab = "detail" | "list";

const emptyAccountForm = {
  username: "",
  password: "",
  fullname: "",
  email: "",
  roles: ["USER"] as string[],
  isEditing: false,
};

const emptyCategoryForm = {
  id: "",
  name: "",
  slug: "",
  isEditing: false,
};

const emptyProductForm = {
  id: 0,
  name: "",
  price: "250000",
  stock: "15",
  category_id: "CAT01",
  image: "/images/plants/monstera.jpg",
  care_level: "Dễ chăm sóc",
  light_requirement: "Ánh sáng gián tiếp",
  description: "",
  available: 1,
  isEditing: false,
};

export default function AdminPage() {
  const { user, getCsrfToken, logout } = useApp();
  const [section, setSection] = useState<Section>("accounts");
  const [subTab, setSubTab] = useState<SubTab>("detail");
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [accForm, setAccForm] = useState(emptyAccountForm);
  const [catForm, setCatForm] = useState(emptyCategoryForm);
  const [prodForm, setProdForm] = useState(emptyProductForm);

  const loadAdmin = useCallback(async () => {
    setError("");
    const res = await fetch("/api/admin", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Không có quyền truy cập Admin");
    } else {
      setData(json);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const callAdminApi = async (payload: Record<string, unknown>, successMsg: string) => {
    setError("");
    setNotice("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": getCsrfToken() },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Thao tác thất bại");
      return false;
    }
    setNotice(successMsg);
    await loadAdmin();
    return true;
  };

  // --- Account handlers ---
  const toggleAccFormRole = (role: string) => {
    setAccForm((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  };

  const handleAccountSubmit = async (mode: "create" | "update") => {
    const ok = await callAdminApi(
      {
        action: mode === "create" ? "create_account" : "update_account",
        username: accForm.username,
        password: accForm.password,
        fullname: accForm.fullname,
        email: accForm.email,
        roles: accForm.roles,
      },
      mode === "create" ? "Đã tạo tài khoản mới!" : "Đã cập nhật tài khoản!"
    );
    if (ok && mode === "create") setAccForm(emptyAccountForm);
  };

  const handleAccountDelete = async (username: string) => {
    if (!username) return;
    const ok = await callAdminApi({ action: "delete_account", username }, `Đã xóa tài khoản ${username}`);
    if (ok) setAccForm(emptyAccountForm);
  };

  // --- Category handlers ---
  const handleCategorySubmit = async (mode: "create" | "update") => {
    const ok = await callAdminApi(
      {
        action: mode === "create" ? "create_category" : "update_category",
        id: catForm.id,
        name: catForm.name,
        slug: catForm.slug,
      },
      mode === "create" ? "Đã thêm danh mục!" : "Đã cập nhật danh mục!"
    );
    if (ok && mode === "create") setCatForm(emptyCategoryForm);
  };

  const handleCategoryDelete = async (id: string) => {
    if (!id) return;
    const ok = await callAdminApi({ action: "delete_category", id }, `Đã xóa danh mục ${id}`);
    if (ok) setCatForm(emptyCategoryForm);
  };

  // --- Product handlers ---
  const handleProductSubmit = async (mode: "create" | "update") => {
    const ok = await callAdminApi(
      {
        action: mode === "create" ? "create_product" : "update_product",
        id: prodForm.id,
        name: prodForm.name,
        price: Number(prodForm.price),
        stock: Number(prodForm.stock),
        category_id: prodForm.category_id,
        image: prodForm.image,
        care_level: prodForm.care_level,
        light_requirement: prodForm.light_requirement,
        description: prodForm.description,
        available: prodForm.available,
      },
      mode === "create" ? "Đã thêm sản phẩm mới!" : "Đã cập nhật sản phẩm!"
    );
    if (ok && mode === "create") setProdForm(emptyProductForm);
  };

  const handleProductHide = async (id: number) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": getCsrfToken() },
    });
    if (res.ok) {
      setNotice("Đã ẩn sản phẩm khỏi cửa hàng!");
      await loadAdmin();
    }
  };

  if (!user || (!user.roles.includes("ADMIN") && !user.roles.includes("STAFF"))) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-serif text-3xl font-bold text-[#1E3A2F]">Trang Quản Trị</h1>
        <p className="text-sm text-[#C86D51]">
          {error || "Bạn cần đăng nhập bằng tài khoản ADMIN hoặc STAFF để truy cập."}
        </p>
      </div>
    );
  }

  const switchSection = (s: Section) => {
    setSection(s);
    setSubTab("detail");
    setNotice("");
    setError("");
  };

  const totalRevenue = (data?.orders ?? [])
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.total_amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] p-5 space-y-6">
          <div className="pb-4 border-b border-[#E5DFD3]">
            <div className="font-serif text-xl font-bold text-[#1E3A2F] tracking-wider">MỘC NHIÊN</div>
            <div className="text-xs text-[#4A6B5D] mt-0.5">Bảng điều khiển quản trị</div>
          </div>

          <button
            onClick={() => switchSection("overview")}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
              section === "overview"
                ? "bg-[#1E3A2F] text-[#FAF8F5]"
                : "text-[#4A6B5D] hover:bg-[#EAE5DC] hover:text-[#1E3A2F]"
            }`}
          >
            <Home className="w-4 h-4" />
            Tổng quan
          </button>

          <div className="space-y-1.5">
            <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-[#4A6B5D]">
              Quản lý
            </p>
            {[
              { key: "accounts" as const, label: "Quản lý tài khoản", icon: Users },
              { key: "categories" as const, label: "Quản lý danh mục", icon: ListTree },
              { key: "products" as const, label: "Quản lý sản phẩm", icon: Package },
              { key: "orders" as const, label: "Quản lý đơn hàng", icon: ShoppingCart },
              { key: "permissions" as const, label: "Quản lý phân quyền", icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => switchSection(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    section === item.key
                      ? "bg-[#1E3A2F] text-[#FAF8F5]"
                      : "text-[#4A6B5D] hover:bg-[#EAE5DC] hover:text-[#1E3A2F]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E5DFD3] space-y-1.5">
            <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-[#4A6B5D]">
              Điều khiển
            </p>
            <Link
              href="/"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium text-[#4A6B5D] hover:bg-[#EAE5DC] hover:text-[#1E3A2F]"
            >
              <Home className="w-4 h-4" />
              Về trang chủ
            </Link>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium text-[#C86D51] hover:bg-[#C86D51]/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}
          {notice && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              {notice}
            </div>
          )}

          {!data ? (
            <div className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] text-sm text-[#4A6B5D]">
              Đang tải dữ liệu quản trị...
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {section === "overview" && (
                <div className="space-y-6">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: "Đơn hàng", value: data.orders.length },
                      { label: "Doanh thu", value: `${totalRevenue.toLocaleString("vi-VN")}₫` },
                      { label: "Sản phẩm", value: data.products.length },
                      { label: "Tài khoản", value: data.accounts.length },
                    ].map((stat) => (
                      <div key={stat.label} className="p-5 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3]">
                        <div className="text-xs text-[#4A6B5D]">{stat.label}</div>
                        <div className="font-serif text-2xl font-bold text-[#1E3A2F] mt-1">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                  <div className="p-6 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3]">
                    <h2 className="font-serif text-xl font-bold text-[#1E3A2F] mb-2">
                      Xin chào, {user.fullname}
                    </h2>
                    <p className="text-sm text-[#4A6B5D]">
                      Sử dụng thanh menu bên trái để thêm, sửa, xóa tài khoản, danh mục, sản phẩm, xử lý đơn hàng và phân quyền người dùng.
                    </p>
                  </div>
                </div>
              )}

              {/* ACCOUNTS */}
              {section === "accounts" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSubTab("detail")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "detail"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Chi tiết tài khoản
                    </button>
                    <button
                      onClick={() => setSubTab("list")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "list"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Danh sách tài khoản ({data.accounts.length})
                    </button>
                  </div>

                  {subTab === "detail" ? (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
                      <h2 className="font-serif text-2xl font-bold text-[#1E3A2F]">CHI TIẾT TÀI KHOẢN</h2>
                      <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Tên tài khoản</label>
                          <input
                            type="text"
                            disabled={accForm.isEditing}
                            value={accForm.username}
                            onChange={(e) => setAccForm({ ...accForm, username: e.target.value })}
                            placeholder="vd: nhanvien1"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] disabled:opacity-60"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">
                            Mật khẩu {accForm.isEditing && "(để trống nếu không đổi)"}
                          </label>
                          <input
                            type="password"
                            value={accForm.password}
                            onChange={(e) => setAccForm({ ...accForm, password: e.target.value })}
                            placeholder="••••••"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold mb-1.5">Vai trò</label>
                          <div className="flex flex-wrap gap-5 px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]">
                            {["USER", "STAFF", "ADMIN"].map((r) => (
                              <label key={r} className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={accForm.roles.includes(r)}
                                  onChange={() => toggleAccFormRole(r)}
                                  className="accent-[#1E3A2F]"
                                />
                                {r}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Họ và tên</label>
                          <input
                            type="text"
                            value={accForm.fullname}
                            onChange={(e) => setAccForm({ ...accForm, fullname: e.target.value })}
                            placeholder="Nguyễn Văn A"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Email</label>
                          <input
                            type="email"
                            value={accForm.email}
                            onChange={(e) => setAccForm({ ...accForm, email: e.target.value })}
                            placeholder="email@mocnhien.vn"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => handleAccountSubmit("create")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Create
                        </button>
                        <button
                          type="button"
                          disabled={!accForm.isEditing}
                          onClick={() => handleAccountSubmit("update")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4A6B5D] hover:bg-[#3A564A] text-[#FAF8F5] text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Pencil className="w-4 h-4" /> Update
                        </button>
                        <button
                          type="button"
                          disabled={!accForm.isEditing}
                          onClick={() => handleAccountDelete(accForm.username)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C86D51] hover:bg-[#b55e43] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setAccForm(emptyAccountForm)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-[#1E3A2F] text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Reset
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#EAE5DC] text-xs uppercase text-[#4A6B5D]">
                          <tr>
                            <th className="p-4">Tài khoản</th>
                            <th className="p-4">Họ tên</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Vai trò</th>
                            <th className="p-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {data.accounts.map((a) => (
                            <tr key={a.username}>
                              <td className="p-4 font-semibold">{a.username}</td>
                              <td className="p-4">{a.fullname}</td>
                              <td className="p-4 text-[#4A6B5D]">{a.email}</td>
                              <td className="p-4 text-xs font-semibold">{a.roles || "USER"}</td>
                              <td className="p-4 text-right space-x-2">
                                <button
                                  onClick={() => {
                                    setAccForm({
                                      username: a.username,
                                      password: "",
                                      fullname: a.fullname,
                                      email: a.email,
                                      roles: (a.roles || "USER").split(","),
                                      isEditing: true,
                                    });
                                    setSubTab("detail");
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-medium hover:border-[#1E3A2F] cursor-pointer"
                                >
                                  Sửa
                                </button>
                                <button
                                  onClick={() => handleAccountDelete(a.username)}
                                  className="px-3 py-1 rounded-full bg-[#C86D51]/15 text-[#C86D51] text-xs font-medium cursor-pointer"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* CATEGORIES */}
              {section === "categories" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSubTab("detail")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "detail"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Chi tiết danh mục
                    </button>
                    <button
                      onClick={() => setSubTab("list")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "list"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Danh sách danh mục ({data.categories.length})
                    </button>
                  </div>

                  {subTab === "detail" ? (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
                      <h2 className="font-serif text-2xl font-bold text-[#1E3A2F]">CHI TIẾT DANH MỤC</h2>
                      <div className="grid sm:grid-cols-3 gap-4 text-sm">
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Mã danh mục</label>
                          <input
                            type="text"
                            disabled={catForm.isEditing}
                            value={catForm.id}
                            onChange={(e) => setCatForm({ ...catForm, id: e.target.value })}
                            placeholder="CAT05"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] disabled:opacity-60"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Tên danh mục</label>
                          <input
                            type="text"
                            value={catForm.name}
                            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                            placeholder="Cây Ban Công"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Slug (tự tạo nếu trống)</label>
                          <input
                            type="text"
                            value={catForm.slug}
                            onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                            placeholder="cay-ban-cong"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleCategorySubmit("create")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Create
                        </button>
                        <button
                          type="button"
                          disabled={!catForm.isEditing}
                          onClick={() => handleCategorySubmit("update")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4A6B5D] text-[#FAF8F5] text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Pencil className="w-4 h-4" /> Update
                        </button>
                        <button
                          type="button"
                          disabled={!catForm.isEditing}
                          onClick={() => handleCategoryDelete(catForm.id)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C86D51] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setCatForm(emptyCategoryForm)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-[#1E3A2F] text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Reset
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#EAE5DC] text-xs uppercase text-[#4A6B5D]">
                          <tr>
                            <th className="p-4">Mã</th>
                            <th className="p-4">Tên danh mục</th>
                            <th className="p-4">Slug</th>
                            <th className="p-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {data.categories.map((c) => (
                            <tr key={c.id}>
                              <td className="p-4 font-mono text-xs">{c.id}</td>
                              <td className="p-4 font-semibold">{c.name}</td>
                              <td className="p-4 text-[#4A6B5D]">{c.slug}</td>
                              <td className="p-4 text-right space-x-2">
                                <button
                                  onClick={() => {
                                    setCatForm({ id: c.id, name: c.name, slug: c.slug, isEditing: true });
                                    setSubTab("detail");
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-medium cursor-pointer"
                                >
                                  Sửa
                                </button>
                                <button
                                  onClick={() => handleCategoryDelete(c.id)}
                                  className="px-3 py-1 rounded-full bg-[#C86D51]/15 text-[#C86D51] text-xs font-medium cursor-pointer"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* PRODUCTS */}
              {section === "products" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSubTab("detail")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "detail"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Chi tiết sản phẩm
                    </button>
                    <button
                      onClick={() => setSubTab("list")}
                      className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                        subTab === "list"
                          ? "bg-[#1E3A2F] text-[#FAF8F5]"
                          : "bg-[#F2EFE9] text-[#4A6B5D] border border-[#E5DFD3]"
                      }`}
                    >
                      Danh sách sản phẩm ({data.products.length})
                    </button>
                  </div>

                  {subTab === "detail" ? (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
                      <h2 className="font-serif text-2xl font-bold text-[#1E3A2F]">CHI TIẾT SẢN PHẨM</h2>
                      <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Tên sản phẩm</label>
                          <input
                            type="text"
                            value={prodForm.name}
                            onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                            placeholder="Monstera Deliciosa"
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Danh mục</label>
                          <select
                            value={prodForm.category_id}
                            onChange={(e) => setProdForm({ ...prodForm, category_id: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          >
                            {data.categories.map((c) => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Giá (VNĐ)</label>
                          <input
                            type="number"
                            value={prodForm.price}
                            onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Tồn kho</label>
                          <input
                            type="number"
                            value={prodForm.stock}
                            onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Hình ảnh (URL)</label>
                          <input
                            type="text"
                            value={prodForm.image}
                            onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Ánh sáng</label>
                          <input
                            type="text"
                            value={prodForm.light_requirement}
                            onChange={(e) => setProdForm({ ...prodForm, light_requirement: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Độ khó chăm sóc</label>
                          <input
                            type="text"
                            value={prodForm.care_level}
                            onChange={(e) => setProdForm({ ...prodForm, care_level: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">Trạng thái</label>
                          <select
                            value={prodForm.available}
                            onChange={(e) => setProdForm({ ...prodForm, available: Number(e.target.value) })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          >
                            <option value={1}>Đang bán</option>
                            <option value={0}>Đã ẩn</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold mb-1.5">Mô tả chi tiết</label>
                          <textarea
                            rows={3}
                            value={prodForm.description}
                            onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleProductSubmit("create")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Create
                        </button>
                        <button
                          type="button"
                          disabled={!prodForm.isEditing}
                          onClick={() => handleProductSubmit("update")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4A6B5D] text-[#FAF8F5] text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Pencil className="w-4 h-4" /> Update
                        </button>
                        <button
                          type="button"
                          disabled={!prodForm.isEditing}
                          onClick={() => handleProductHide(prodForm.id)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C86D51] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" /> Ẩn SP
                        </button>
                        <button
                          type="button"
                          onClick={() => setProdForm(emptyProductForm)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-[#1E3A2F] text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Reset
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#EAE5DC] text-xs uppercase text-[#4A6B5D]">
                          <tr>
                            <th className="p-4">Sản phẩm</th>
                            <th className="p-4">Danh mục</th>
                            <th className="p-4">Giá</th>
                            <th className="p-4">Kho</th>
                            <th className="p-4 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {data.products.map((p) => (
                            <tr key={p.id}>
                              <td className="p-4 font-semibold">
                                {p.name}
                                {p.available === 0 && (
                                  <span className="ml-2 text-xs text-red-600">[Đã ẩn]</span>
                                )}
                              </td>
                              <td className="p-4 text-[#4A6B5D]">{p.category_name}</td>
                              <td className="p-4 text-[#C86D51] font-semibold">
                                {p.price.toLocaleString("vi-VN")}₫
                              </td>
                              <td className="p-4">{p.stock}</td>
                              <td className="p-4 text-right space-x-2">
                                <button
                                  onClick={() => {
                                    setProdForm({
                                      id: p.id,
                                      name: p.name,
                                      price: String(p.price),
                                      stock: String(p.stock),
                                      category_id: p.category_id,
                                      image: p.image,
                                      care_level: p.care_level || "Dễ chăm sóc",
                                      light_requirement: p.light_requirement || "Ánh sáng gián tiếp",
                                      description: p.description,
                                      available: p.available,
                                      isEditing: true,
                                    });
                                    setSubTab("detail");
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-medium cursor-pointer"
                                >
                                  Sửa
                                </button>
                                {p.available === 1 && (
                                  <button
                                    onClick={() => handleProductHide(p.id)}
                                    className="px-3 py-1 rounded-full bg-[#C86D51]/15 text-[#C86D51] text-xs font-medium cursor-pointer"
                                  >
                                    Ẩn
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ORDERS */}
              {section === "orders" && (
                <div className="rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EAE5DC] text-xs uppercase text-[#4A6B5D]">
                      <tr>
                        <th className="p-4">Mã đơn</th>
                        <th className="p-4">Khách hàng</th>
                        <th className="p-4">Tổng tiền</th>
                        <th className="p-4">Trạng thái</th>
                        <th className="p-4 text-right">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {data.orders.map((o) => (
                        <tr key={o.id}>
                          <td className="p-4 font-mono text-xs">{o.order_code}</td>
                          <td className="p-4">{o.recipient_name || o.fullname || o.username}</td>
                          <td className="p-4 font-semibold text-[#C86D51]">
                            {o.total_amount.toLocaleString("vi-VN")}₫
                          </td>
                          <td className="p-4">
                            <select
                              value={o.status}
                              onChange={(e) =>
                                callAdminApi(
                                  { action: "update_order_status", orderId: o.id, status: e.target.value },
                                  "Đã cập nhật trạng thái đơn hàng!"
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-medium"
                            >
                              {["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED"].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <Link
                              href={`/orders/${o.order_code}`}
                              className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-medium hover:border-[#1E3A2F]"
                            >
                              Xem
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PERMISSIONS */}
              {section === "permissions" && (
                <div className="rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] overflow-hidden">
                  <div className="p-6 border-b border-[#E5DFD3]">
                    <h2 className="font-serif text-2xl font-bold text-[#1E3A2F]">PHÂN QUYỀN TÀI KHOẢN</h2>
                    <p className="text-xs text-[#4A6B5D] mt-1">
                      Bật/tắt vai trò cho từng tài khoản (chỉ tài khoản ADMIN mới có thể thay đổi).
                    </p>
                  </div>
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EAE5DC] text-xs uppercase text-[#4A6B5D]">
                      <tr>
                        <th className="p-4">Tài khoản</th>
                        <th className="p-4">Họ tên</th>
                        <th className="p-4 text-center">USER</th>
                        <th className="p-4 text-center">STAFF</th>
                        <th className="p-4 text-center">ADMIN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {data.accounts.map((a) => {
                        const roles = (a.roles || "").split(",");
                        return (
                          <tr key={a.username}>
                            <td className="p-4 font-semibold">{a.username}</td>
                            <td className="p-4">{a.fullname}</td>
                            {["USER", "STAFF", "ADMIN"].map((r) => (
                              <td key={r} className="p-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={roles.includes(r)}
                                  onChange={() =>
                                    callAdminApi(
                                      { action: "toggle_role", username: a.username, roleId: r },
                                      `Đã cập nhật quyền ${r} cho ${a.username}`
                                    )
                                  }
                                  className="w-4 h-4 accent-[#1E3A2F] cursor-pointer"
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
