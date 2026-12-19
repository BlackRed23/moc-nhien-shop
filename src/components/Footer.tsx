"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-[#E5DFD3] bg-[#F2EFE9] pt-14 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm text-[#4A6B5D]">
          <div className="space-y-3">
            <div className="font-serif text-xl font-bold text-[#1E3A2F] tracking-wider">
              MỘC NHIÊN
            </div>
            <p className="leading-relaxed">
              Không gian xanh cho ngôi nhà hiện đại. Tuyển chọn cây nội thất khỏe mạnh, chậu gốm thủ công và đồng hành chăm sóc trọn đời.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F]">
              Khám phá
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="hover:text-[#1E3A2F] transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#1E3A2F] transition-colors">
                  Bộ sưu tập cây
                </Link>
              </li>
              <li>
                <Link href="/care" className="hover:text-[#1E3A2F] transition-colors">
                  Cẩm nang chăm sóc
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#1E3A2F] transition-colors">
                  Về Mộc Nhiên
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F]">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/orders" className="hover:text-[#1E3A2F] transition-colors">
                  Theo dõi đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-[#1E3A2F] transition-colors">
                  Thanh toán &amp; Giao nhận
                </Link>
              </li>
              <li>Bảo hành cây tươi 7 ngày</li>
              <li>Đóng gói chống sốc chuyên dụng</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1E3A2F]">
              Showroom &amp; Liên hệ
            </h3>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C86D51] shrink-0 mt-0.5" />
                <span>42 Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C86D51] shrink-0" />
                <span>08:30 – 20:30 (Thứ 2 – Chủ Nhật)</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C86D51] shrink-0" />
                <span>0901 234 567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C86D51] shrink-0" />
                <span>hello@mocnhien.vn</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E5DFD3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4A6B5D]">
          <span>© 2026 Mộc Nhiên — Cây Cảnh Nghệ Thuật</span>
          <span>Thuần dưỡng tự nhiên • Giao hàng tận tâm</span>
        </div>
      </div>
    </footer>
  );
}
