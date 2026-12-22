import Link from "next/link";
import { Leaf, MapPin, Phone, Clock, Mail, ArrowRight } from "lucide-react";

const values = [
  {
    title: "Tuyển chọn & Thuần dưỡng",
    desc: "Mỗi chậu cây tại Mộc Nhiên đều được chăm sóc tối thiểu 2 tuần trong điều kiện ánh sáng trong nhà trước khi đến tay bạn.",
  },
  {
    title: "Chậu gốm thủ công",
    desc: "Kết hợp cùng các xưởng gốm địa phương để mang đến những mẫu chậu đất nung và gốm men mộc hài hòa với kiến trúc hiện đại.",
  },
  {
    title: "Đồng hành trọn đời",
    desc: "Đội ngũ kỹ thuật viên luôn sẵn sàng tư vấn miễn phí về ánh sáng, thay đất và xử lý sâu bệnh trong suốt quá trình bạn trồng cây.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Intro */}
      <section className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2EFE9] border border-[#E5DFD3] text-xs font-semibold text-[#4A6B5D]">
            <Leaf className="w-3.5 h-3.5 text-[#C86D51]" />
            Câu chuyện Mộc Nhiên
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1E3A2F] leading-tight">
            Đưa nhịp sống xanh tĩnh lặng vào từng góc nhỏ đô thị.
          </h1>
          <p className="text-base text-[#4A6B5D] leading-relaxed">
            Mộc Nhiên được thành lập với mong muốn biến việc trồng cây nội thất trở thành một trải nghiệm thư thái, dễ tiếp cận và giàu tính thẩm mỹ. Chúng tôi tin rằng một không gian có cây xanh luôn mang lại sự cân bằng và nguồn năng lượng tích cực mỗi ngày.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E3A2F] hover:bg-[#2A4D3E] text-[#FAF8F5] text-sm font-medium transition-colors"
            >
              Khám phá cây cảnh
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/care"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#1E3A2F]/30 hover:border-[#1E3A2F] text-[#1E3A2F] text-sm font-medium transition-colors"
            >
              Đọc cẩm nang chăm sóc
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl overflow-hidden bg-[#EAE5DC] aspect-[3/4] shadow-md">
            <img src="/images/plants/calathea.jpg" alt="Đuôi Công Xanh" className="w-full h-full object-cover" />
          </div>
          <div className="rounded-3xl overflow-hidden bg-[#E6EBE4] aspect-[3/4] translate-y-6 shadow-md">
            <img src="/images/plants/snake-plant.jpg" alt="Lưỡi Hổ Vàng" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="grid md:grid-cols-3 gap-6">
        {values.map((v, idx) => (
          <div key={v.title} className="p-7 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-3">
            <span className="text-xs font-bold tracking-widest text-[#C86D51]">0{idx + 1}</span>
            <h2 className="font-serif text-xl font-bold text-[#1E3A2F]">{v.title}</h2>
            <p className="text-sm text-[#4A6B5D] leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </section>

      {/* Showroom & Contact */}
      <section className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">Ghé thăm cửa hàng</p>
          <h2 className="font-serif text-3xl font-bold text-[#1E3A2F]">Showroom Mộc Nhiên</h2>
          <p className="text-sm text-[#4A6B5D] leading-relaxed">
            Mời bạn ghé thăm không gian trưng bày để trực tiếp lựa chọn cây, phối chậu gốm theo sở thích và nhận tư vấn chăm sóc từ đội ngũ của chúng tôi.
          </p>
        </div>
        <div className="space-y-3.5 text-sm text-[#1E3A2F]">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#C86D51] shrink-0" />
            <span>42 Thảo Điền, Thành phố Thủ Đức, TP. Hồ Chí Minh</span>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-[#C86D51] shrink-0" />
            <span>Thứ 2 – Chủ Nhật: 08:30 – 20:30</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#C86D51] shrink-0" />
            <span>0901 234 567</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#C86D51] shrink-0" />
            <span>hello@mocnhien.vn</span>
          </div>
        </div>
      </section>
    </div>
  );
}
