"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Product, ProductCard } from "@/components/shop/ProductCard";

interface Category {
  id: string;
  name: string;
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") ?? "";

  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCat);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async (searchText: string, catId: string) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (searchText) params.set("q", searchText);
      if (catId) params.set("category", catId);
      const res = await fetch(`/api/products?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Lỗi tải sản phẩm");
        setProducts([]);
      } else {
        setProducts(data.products ?? []);
      }
    } catch {
      setError("Không thể kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(q, category);
  }, [category, fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(q, category);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">Bộ sưu tập</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E3A2F] mt-1">
            Tất cả cây cảnh
          </h1>
        </div>
      </div>

      {/* Search & Filter bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4A6B5D] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm kiếm cây cảnh..."
            className="w-full pl-11 pr-4 py-3 rounded-full bg-[#F2EFE9] border border-[#E5DFD3] focus:outline-none focus:border-[#1E3A2F] text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-5 py-3 rounded-full bg-[#F2EFE9] border border-[#E5DFD3] text-sm focus:outline-none focus:border-[#1E3A2F]"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-7 py-3 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] text-sm font-medium cursor-pointer"
        >
          Tìm kiếm
        </button>
      </form>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-mono">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-3xl bg-[#F2EFE9] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-[#4A6B5D] bg-[#F2EFE9]/50 rounded-3xl border border-[#E5DFD3]">
          Không tìm thấy cây phù hợp.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p, idx) => (
            <ProductCard key={`${p.id}-${idx}`} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-10">Đang tải...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
