"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";

interface OrderSummary {
  id: number;
  order_code: string;
  create_date: string;
  address: string;
  total_amount: number;
  status: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [idorMode, setIdorMode] = useState<string>("secure");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Vui lòng đăng nhập");
        } else {
          setOrders(data.orders ?? []);
          setIdorMode(data.idorMode ?? "secure");
        }
      })
      .catch(() => setError("Lỗi tải đơn hàng"));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1E3A2F]">Đơn hàng của tôi</h1>
        </div>
      </div>

      {error ? (
        <div className="p-6 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] text-sm text-[#4A6B5D]">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 rounded-3xl bg-[#F2EFE9] text-center text-[#4A6B5D]">
          Bạn chưa có đơn hàng nào.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const href = idorMode === "vulnerable" ? `/orders/${o.id}` : `/orders/${o.order_code}`;
            return (
              <Link
                key={o.id}
                href={href}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] hover:border-[#1E3A2F] transition-colors"
              >
                <div className="flex items-start gap-3">
                  <Package className="w-5 h-5 text-[#1E3A2F] mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#1E3A2F]">
                      Đơn #{o.id} ({o.order_code})
                    </div>
                    <div className="text-xs text-[#4A6B5D] mt-0.5">{o.address}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 rounded-full bg-[#FAF8F5] text-xs font-semibold text-[#1E3A2F]">
                    {o.status}
                  </span>
                  <span className="font-bold text-[#C86D51]">
                    {o.total_amount.toLocaleString("vi-VN")}₫
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
