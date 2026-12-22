"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, ShoppingBag, User, LogOut, Settings } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export function Navbar() {
  const pathname = usePathname();
  const { user, cart, setCartOpen, logout } = useApp();

  if (pathname?.startsWith("/admin")) {
    return null;
  }
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdminOrStaff = user?.roles.includes("ADMIN") || user?.roles.includes("STAFF");

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD3] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-full bg-[#1E3A2F] text-[#FAF8F5] flex items-center justify-center transition-transform group-hover:scale-105">
            <Leaf className="w-4 h-4" />
          </span>
          <span className="font-serif text-xl font-bold tracking-wider text-[#1E3A2F]">
            MỘC NHIÊN
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A6B5D]">
          <Link href="/" className="hover:text-[#1E3A2F] transition-colors">
            Trang chủ
          </Link>
          <Link href="/products" className="hover:text-[#1E3A2F] transition-colors">
            Bộ sưu tập cây
          </Link>
          <Link href="/care" className="hover:text-[#1E3A2F] transition-colors">
            Cẩm nang chăm sóc
          </Link>
          <Link href="/about" className="hover:text-[#1E3A2F] transition-colors">
            Về Mộc Nhiên
          </Link>
          {user && (
            <Link href="/orders" className="hover:text-[#1E3A2F] transition-colors">
              Đơn hàng
            </Link>
          )}
          {isAdminOrStaff && (
            <Link href="/admin" className="hover:text-[#1E3A2F] transition-colors flex items-center gap-1">
              <Settings className="w-3.5 h-3.5" />
              Quản trị
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 rounded-full hover:bg-[#F2EFE9] text-[#1E3A2F] transition-colors cursor-pointer"
            aria-label="Giỏ hàng"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#C86D51] text-white text-[11px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/account"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F2EFE9] hover:bg-[#E5DFD3] text-sm font-medium text-[#1E3A2F] transition-colors"
              >
                <User className="w-4 h-4 text-[#4A6B5D]" />
                <span className="hidden sm:inline">{user.fullname}</span>
              </Link>
              <button
                onClick={logout}
                title="Đăng xuất"
                className="p-2 rounded-full hover:bg-[#F2EFE9] text-[#4A6B5D] hover:text-[#C86D51] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-sm font-medium hover:bg-[#2A4D3E] transition-colors"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
