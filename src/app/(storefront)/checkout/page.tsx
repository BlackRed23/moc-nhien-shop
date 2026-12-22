"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, clearCart, getCsrfToken } = useApp();
  const [recipientName, setRecipientName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.fullname) {
      setRecipientName((prev) => prev || user.fullname);
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // Only send productId and quantity — never send price from client!
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": getCsrfToken(),
        },
        body: JSON.stringify({
          recipientName,
          address,
          phone,
          items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đặt hàng thất bại");
        return;
      }
      clearCart();
      router.push("/orders");
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#1E3A2F]">Thanh toán</h1>
        <p className="text-sm text-[#4A6B5D]">Vui lòng đăng nhập để hoàn tất đơn hàng.</p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-sm font-medium"
        >
          Đến trang Đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-serif text-3xl font-bold text-[#1E3A2F] mb-8">Thanh toán đơn hàng</h1>

      {cart.length === 0 ? (
        <div className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] text-center">
          <p className="text-[#4A6B5D] mb-4">Giỏ hàng của bạn đang trống.</p>
          <Link href="/products" className="px-6 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-sm">
            Chọn cây ngay
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-8">
          <form
            onSubmit={handleCheckout}
            className="md:col-span-7 p-6 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1E3A2F]">Thông tin giao hàng</h2>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Họ và tên người nhận</label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Địa chỉ nhận cây</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Số điện thoại</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="090xxxxxxx"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium text-sm cursor-pointer"
            >
              {loading ? "Đang xử lý..." : `Xác nhận đặt hàng (${subtotal.toLocaleString("vi-VN")}₫)`}
            </button>
          </form>

          <div className="md:col-span-5 p-6 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-4 h-fit">
            <h2 className="font-serif text-xl font-semibold text-[#1E3A2F]">Tóm tắt giỏ hàng</h2>
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-[#4A6B5D]">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[#E5DFD3] flex justify-between font-bold text-base text-[#1E3A2F]">
              <span>Tổng cộng</span>
              <span className="text-[#C86D51]">{subtotal.toLocaleString("vi-VN")}₫</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
