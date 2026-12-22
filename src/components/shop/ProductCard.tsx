"use client";

import Link from "next/link";
import { ShoppingBag, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export interface Product {
  id: number;
  public_id?: string;
  name: string;
  description: string;
  image: string;
  price: number;
  stock: number;
  category_id: string;
  category_name?: string;
  care_level: string;
  light_requirement: string;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp();

  return (
    <div className="group flex flex-col bg-[#F2EFE9]/60 rounded-3xl p-3 border border-[#E5DFD3]/80 hover:border-[#4A6B5D]/40 transition-all hover:shadow-lg">
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#EAE5DC]"
      >
        <img
          src={product.image || "/images/plants/monstera.jpg"}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FAF8F5]/90 backdrop-blur-xs text-[11px] font-medium text-[#1E3A2F]">
          {product.care_level || "Dễ chăm sóc"}
        </span>
      </Link>

      <div className="pt-3.5 px-1.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#4A6B5D] mb-1">
            <Sun className="w-3 h-3" />
            <span>{product.light_requirement || "Ánh sáng gián tiếp"}</span>
          </div>
          <Link href={`/products/${product.id}`}>
            <h3 className="font-serif text-base font-semibold text-[#1E3A2F] group-hover:text-[#C86D51] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#4A6B5D] line-clamp-2 mt-1">{product.description}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#E5DFD3]/70">
          <span className="font-semibold text-base text-[#1E3A2F]">
            {Number(product.price || 0).toLocaleString("vi-VN")}₫
          </span>
          <button
            onClick={() =>
              addToCart({
                productId: product.id,
                name: product.name,
                image: product.image || "/images/plants/monstera.jpg",
                price: Number(product.price || 0),
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E3A2F] hover:bg-[#C86D51] text-[#FAF8F5] text-xs font-medium transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
