import Link from "next/link";
import { ArrowRight, Sparkles, Sprout } from "lucide-react";
import { getDb, queryAll } from "@/lib/db";
import { Product, ProductCard } from "@/components/shop/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await getDb();
  const featured = queryAll<Product>(
    db,
    "SELECT * FROM products WHERE available = 1 ORDER BY id ASC LIMIT 4"
  );

  const spaces = [
    { title: "Phòng Khách", desc: "Tán lá lớn tạo điểm nhấn kiến trúc", cat: "CAT01" },
    { title: "Bàn Làm Việc", desc: "Nhỏ gọn, thanh lọc không khí", cat: "CAT02" },
    { title: "Ban Công Nắng", desc: "Sen đá & xương rồng bền bỉ", cat: "CAT03" },
    { title: "Góc Thủy Sinh", desc: "Trong trẻo, dễ quan sát rễ", cat: "CAT04" },
  ];

  return (
    <div>
      {/* Split Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2EFE9] border border-[#E5DFD3] text-xs font-semibold text-[#4A6B5D]">
            <Sparkles className="w-3.5 h-3.5 text-[#C86D51]" />
            Bộ sưu tập cây cảnh 2026
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-[#1E3A2F]">
            Mang thiên nhiên <span className="italic font-normal text-[#C86D51]">tĩnh lặng</span> vào không gian sống.
          </h1>
          <p className="text-base sm:text-lg text-[#4A6B5D] max-w-xl leading-relaxed">
            Mộc Nhiên tuyển chọn những chậu cây nội thất khỏe mạnh nhất, đi kèm hướng dẫn chăm sóc chi tiết cho từng góc nhà của bạn.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] font-medium transition-colors"
            >
              Khám phá bộ sưu tập
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/care"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#1E3A2F]/30 hover:border-[#1E3A2F] text-[#1E3A2F] font-medium transition-colors"
            >
              Cẩm nang chăm sóc
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl overflow-hidden bg-[#EAE5DC] aspect-[3/4] translate-y-4 shadow-md">
            <img src="/images/plants/monstera.jpg" alt="Monstera Deliciosa" className="w-full h-full object-cover" />
          </div>
          <div className="rounded-3xl overflow-hidden bg-[#E6EBE4] aspect-[3/4] -translate-y-4 shadow-md">
            <img src="/images/plants/fiddle-leaf.jpg" alt="Bàng Singapore" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Living Space Quick Filter */}
      <section className="bg-[#F2EFE9] border-y border-[#E5DFD3] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">Không gian sống</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E3A2F] mt-1">
                Chọn cây theo góc nhà của bạn
              </h2>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {spaces.map((s) => (
              <Link
                key={s.cat}
                href={`/products?category=${s.cat}`}
                className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] hover:border-[#1E3A2F] transition-all group"
              >
                <Sprout className="w-5 h-5 text-[#4A6B5D] group-hover:text-[#C86D51] mb-3 transition-colors" />
                <h3 className="font-serif text-lg font-semibold text-[#1E3A2F]">{s.title}</h3>
                <p className="text-xs text-[#4A6B5D] mt-1">{s.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Plants */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">Nổi bật tuần này</p>
            <h2 className="font-serif text-3xl font-bold text-[#1E3A2F] mt-1">Cây được yêu thích</h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-[#1E3A2F] hover:text-[#C86D51] flex items-center gap-1"
          >
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
