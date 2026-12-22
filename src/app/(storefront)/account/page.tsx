"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";

export default function AccountPage() {
  const { user, refreshUser, getCsrfToken } = useApp();
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) {
      setFullname(user.fullname);
      setEmail(user.email);
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/account/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": getCsrfToken(),
      },
      body: JSON.stringify({ fullname, email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Cập nhật thất bại");
      return;
    }
    setMsg("Đã lưu thông tin tài khoản!");
    await refreshUser();
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-[#4A6B5D]">
        Vui lòng đăng nhập để xem thông tin tài khoản.
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1E3A2F]">Hồ sơ cá nhân</h1>
          <p className="text-xs text-[#4A6B5D] mt-1">
            Tài khoản: <strong>{user.username}</strong> • Quyền: {user.roles.join(", ")}
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Họ và tên</label>
            <input
              type="text"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm"
            />
          </div>

          {msg && <p className="text-xs font-medium text-[#1E3A2F]">{msg}</p>}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] text-sm font-medium cursor-pointer"
          >
            Lưu thay đổi
          </button>
        </form>
      </div>
    </div>
  );
}
