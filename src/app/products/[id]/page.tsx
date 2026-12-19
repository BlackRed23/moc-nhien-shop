"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Star, Sun, Droplets, CheckCircle2, Truck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { Product } from "@/components/ProductCard";

interface Review {
  id: number;
  username: string;
  fullname: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, addToCart, getCsrfToken } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [xssMode, setXssMode] = useState<"vulnerable" | "secure">("secure");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = useCallback(async () => {
    const [prodRes, labRes] = await Promise.all([
      fetch(`/api/products/${params.id}`, { cache: "no-store" }),
      fetch("/api/lab/config", { cache: "no-store" }),
    ]);
    if (prodRes.ok) {
      const data = await prodRes.json();
      setProduct(data.product);
      setReviews(data.reviews ?? []);
    }
    if (labRes.ok) {
      const lab = await labRes.json();
      setXssMode(lab.config?.xss ?? "secure");
    }
  }, [params.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(`/api/products/${params.id}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": getCsrfToken(),
      },
      body: JSON.stringify({ rating, comment }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Không thể gửi đánh giá");
      return;
    }
    setComment("");
    setMsg("Đã gửi đánh giá thành công!");
    await loadData();
  };

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-[#4A6B5D]">
        Đang tải thông tin cây cảnh...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm text-[#4A6B5D] hover:text-[#1E3A2F] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách
      </Link>

      <div className="grid md:grid-cols-12 gap-10 items-start">
        <div className="md:col-span-5 rounded-3xl overflow-hidden bg-[#EAE5DC] border border-[#E5DFD3] aspect-[4/5]">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div className="md:col-span-7 space-y-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">
              {product.category_name || "Cây cảnh"}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E3A2F] mt-1">
              {product.name}
            </h1>
            <p className="text-2xl font-semibold text-[#C86D51] mt-3">
              {product.price.toLocaleString("vi-VN")}₫
            </p>
          </div>

          <p className="text-[#4A6B5D] leading-relaxed">{product.description}</p>

          <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F2EFE9] border border-[#E5DFD3] text-sm">
            <div className="flex items-center gap-2.5">
              <Sun className="w-4 h-4 text-[#C86D51]" />
              <div>
                <div className="text-xs text-[#4A6B5D]">Ánh sáng</div>
                <div className="font-medium">{product.light_requirement}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4 text-[#4A6B5D]" />
              <div>
                <div className="text-xs text-[#4A6B5D]">Độ khó</div>
                <div className="font-medium">{product.care_level}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() =>
                addToCart({
                  productId: product.id,
                  name: product.name,
                  image: product.image,
                  price: product.price,
                })
              }
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Thêm vào giỏ hàng
            </button>
            <span className="text-sm text-[#4A6B5D]">Còn {product.stock} chậu</span>
          </div>

          <div className="pt-4 border-t border-[#E5DFD3] space-y-2 text-xs text-[#4A6B5D]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1E3A2F] shrink-0" />
              <span>Đã thuần dưỡng khỏe mạnh, bao gồm chậu như hình & giá thể trồng sẵn.</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#1E3A2F] shrink-0" />
              <span>Đóng gói chống sốc chuyên dụng, bảo hành cây tươi 7 ngày sau khi nhận.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-[#E5DFD3]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl font-bold text-[#1E3A2F]">
            Đánh giá từ khách hàng ({reviews.length})
          </h2>
        </div>

        {user ? (
          <form onSubmit={handleReviewSubmit} className="p-5 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] mb-8 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Số sao:</span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className={`p-1 cursor-pointer ${s <= rating ? "text-[#C86D51]" : "text-[#D6C7B2]"}`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Nhập nhận xét của bạn về cây..."
              className="w-full p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] text-sm focus:outline-none focus:border-[#1E3A2F]"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#4A6B5D]">{msg}</span>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#1E3A2F] text-[#FAF8F5] text-sm font-medium hover:bg-[#2A4D3E] cursor-pointer"
              >
                Gửi đánh giá
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-2xl bg-[#F2EFE9] text-sm text-[#4A6B5D] mb-8">
            Vui lòng <Link href="/login" className="underline font-semibold text-[#1E3A2F]">đăng nhập</Link> để viết đánh giá.
          </div>
        )}

        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="p-5 rounded-2xl bg-[#F2EFE9]/60 border border-[#E5DFD3]">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-sm text-[#1E3A2F]">
                  {r.fullname || r.username}
                </div>
                <div className="text-xs text-[#C86D51]">{"★".repeat(r.rating)}</div>
              </div>
              {xssMode === "vulnerable" ? (
                <div
                  className="text-sm text-[#4A6B5D]"
                  dangerouslySetInnerHTML={{ __html: r.comment }}
                />
              ) : (
                <p className="text-sm text-[#4A6B5D]">{r.comment}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
