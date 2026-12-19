"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface OrderDetailData {
  order: {
    id: number;
    order_code: string;
    username: string;
    recipient_name?: string;
    create_date: string;
    address: string;
    phone: string;
    total_amount: number;
    status: string;
  };
  items: Array<{
    id: number;
    product_id: number;
    product_name: string;
    product_image: string;
    price: number;
    quantity: number;
  }>;
  idorMode: string;
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { getCsrfToken } = useApp();
  const [data, setData] = useState<OrderDetailData | null>(null);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    setError("");
    const res = await fetch(`/api/orders/${params.id}`, { cache: "no-store" });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Không thể truy cập đơn hàng");
      setData(null);
    } else {
      setData(json);
    }
  }, [params.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    const res = await fetch(`/api/orders/${params.id}`, {
      method: "POST",
      headers: { "X-CSRF-Token": getCsrfToken() },
    });
    if (res.ok) {
      await loadOrder();
    } else {
      const json = await res.json();
      setError(json.error || "Không thể hủy đơn");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-[#4A6B5D] mb-6">
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách đơn hàng
      </Link>

      {error ? (
        <div className="p-6 rounded-3xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      ) : !data ? (
        <div className="text-[#4A6B5D]">Đang tải chi tiết đơn hàng...</div>
      ) : (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD3] pb-4">
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#1E3A2F]">
                Đơn hàng #{data.order.id} — {data.order.order_code}
              </h1>
              <p className="text-xs text-[#4A6B5D] mt-1">
                Người nhận: <strong>{data.order.recipient_name || data.order.username}</strong> • Ngày đặt: {data.order.create_date}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-xs font-semibold">
                {data.order.status}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-[#4A6B5D]">Địa chỉ giao hàng</span>
              <p className="font-medium text-[#1E3A2F] mt-0.5">{data.order.address}</p>
            </div>
            <div>
              <span className="text-xs text-[#4A6B5D]">Số điện thoại</span>
              <p className="font-medium text-[#1E3A2F] mt-0.5">{data.order.phone}</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {data.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3]"
              >
                <div className="flex items-center gap-3">
                  <img src={item.product_image} alt={item.product_name} className="w-12 h-14 rounded-lg object-cover" />
                  <div>
                    <div className="font-medium text-sm text-[#1E3A2F]">{item.product_name}</div>
                    <div className="text-xs text-[#4A6B5D]">
                      {item.price.toLocaleString("vi-VN")}₫ × {item.quantity}
                    </div>
                  </div>
                </div>
                <div className="font-semibold text-sm text-[#1E3A2F]">
                  {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#E5DFD3]">
            <div className="text-lg font-bold text-[#1E3A2F]">
              Tổng tiền: <span className="text-[#C86D51]">{data.order.total_amount.toLocaleString("vi-VN")}₫</span>
            </div>
            {data.order.status !== "CANCELLED" && (
              <button
                onClick={handleCancel}
                className="px-5 py-2 rounded-full border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
              >
                Hủy đơn hàng
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
