"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart } = useApp();
  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1E3A2F]/40 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col border-l border-[#E5DFD3]">
        <div className="p-5 border-b border-[#E5DFD3] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#1E3A2F]">Giỏ hàng của bạn</h2>
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#F2EFE9] text-[#4A6B5D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-[#4A6B5D]">
              <p className="mb-4">Giỏ hàng đang trống.</p>
              <Link
                href="/products"
                onClick={() => setCartOpen(false)}
                className="inline-block px-5 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-sm font-medium"
              >
                Khám phá cây cảnh
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 p-3 rounded-2xl bg-[#F2EFE9] border border-[#E5DFD3]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-24 object-cover rounded-xl bg-white"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-medium text-sm text-[#1E3A2F] line-clamp-1">{item.name}</h3>
                    <p className="text-sm font-semibold text-[#C86D51] mt-0.5">
                      {item.price.toLocaleString("vi-VN")}₫
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center rounded-full bg-[#FAF8F5] border border-[#E5DFD3]">
                      <button
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="p-1.5 text-[#1E3A2F] hover:text-[#C86D51] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="p-1.5 text-[#1E3A2F] hover:text-[#C86D51] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1.5 text-[#4A6B5D] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E5DFD3] bg-[#F2EFE9] space-y-4">
            <div className="flex items-center justify-between text-base font-semibold text-[#1E3A2F]">
              <span>Tạm tính</span>
              <span>{subtotal.toLocaleString("vi-VN")}₫</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium flex items-center justify-center gap-2 transition-colors"
            >
              Thanh toán ngay
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
