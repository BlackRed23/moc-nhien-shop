"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, User as UserIcon } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
        return;
      }
      await refreshUser();
      const roles: string[] = data.user?.roles ?? [];
      if (roles.includes("ADMIN") || roles.includes("STAFF")) {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] shadow-sm">
        <h1 className="font-serif text-3xl font-bold text-[#1E3A2F] text-center">Đăng nhập</h1>
        <p className="text-xs text-center text-[#4A6B5D] mt-2">
          Chào mừng trở lại khu vườn Mộc Nhiên
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1E3A2F] mb-1.5">
              Tên đăng nhập
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#4A6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm focus:outline-none focus:border-[#1E3A2F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E3A2F] mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4A6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm focus:outline-none focus:border-[#1E3A2F]"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-mono">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium text-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? "Đang xử lý..." : "Đăng nhập"}
          </button>
        </form>

        <p className="text-center text-xs text-[#4A6B5D] mt-6">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-semibold text-[#1E3A2F] underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
