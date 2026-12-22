"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [form, setForm] = useState({ username: "", password: "", fullname: "", email: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại");
        return;
      }
      await refreshUser();
      router.push("/");
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3]">
        <h1 className="font-serif text-3xl font-bold text-[#1E3A2F] text-center">Tạo tài khoản</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {[
            { key: "username", label: "Tên đăng nhập", type: "text", ph: "vd: minhthu" },
            { key: "fullname", label: "Họ và tên", type: "text", ph: "Nguyễn Minh Thư" },
            { key: "email", label: "Email", type: "email", ph: "minhthu@gmail.com" },
            { key: "password", label: "Mật khẩu", type: "password", ph: "Tối thiểu 6 ký tự" },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-semibold text-[#1E3A2F] mb-1.5">{f.label}</label>
              <input
                type={f.type}
                required
                placeholder={f.ph}
                value={form[f.key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm focus:outline-none focus:border-[#1E3A2F]"
              />
            </div>
          ))}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium text-sm cursor-pointer"
          >
            {loading ? "Đang tạo..." : "Đăng ký"}
          </button>
        </form>
        <p className="text-center text-xs text-[#4A6B5D] mt-6">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-semibold text-[#1E3A2F] underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
