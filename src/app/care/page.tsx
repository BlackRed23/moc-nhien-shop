import Link from "next/link";
import { Sun, Droplets, Sprout, Wind, ArrowRight, Sparkles } from "lucide-react";

const careGuides = [
  {
    icon: Sun,
    title: "Ánh sáng phù hợp",
    subtitle: "Hiểu đúng nhu cầu nắng của từng dòng cây",
    tips: [
      "Cây nội thất lá lớn (Monstera, Bàng Singapore): ưa sáng tán xạ gần cửa sổ, tránh nắng gắt buổi trưa.",
      "Cây bàn làm việc (Lưỡi Hổ, Trầu Bà): sống tốt dưới ánh đèn văn phòng hoặc nơi ánh sáng yếu.",
      "Sen đá & Xương rồng: cần 4–6 giờ nắng nhẹ mỗi ngày để giữ form cây chắc khỏe.",
    ],
  },
  {
    icon: Droplets,
    title: "Tưới nước đúng cách",
    subtitle: "Nguyên tắc 'kiểm tra đất trước khi tưới'",
    tips: [
      "Dùng ngón tay kiểm tra 2–3cm lớp đất mặt; chỉ tưới khi đất đã se khô.",
      "Tưới đẫm đều quanh gốc cho đến khi nước thoát nhẹ xuống đáy chậu, tránh đọng nước.",
      "Mùa mưa hoặc phòng máy lạnh nên giảm tần suất tưới xuống 1–2 lần/tuần.",
    ],
  },
  {
    icon: Sprout,
    title: "Đất trồng & Dinh dưỡng",
    subtitle: "Giá thể tơi xốp giúp rễ thở khỏe",
    tips: [
      "Phối trộn đất sạch cùng đá Perlite, vỏ thông hoặc xơ dừa để tăng độ thoáng khí.",
      "Bón phân hữu cơ tan chậm định kỳ 1–2 tháng/lần vào mùa sinh trưởng (xuân – hè).",
      "Thay chậu lớn hơn 2–3cm khi thấy rễ mọc xuyên qua lỗ thoát nước.",
    ],
  },
  {
    icon: Wind,
    title: "Độ ẩm & Vệ sinh lá",
    subtitle: "Giữ bề mặt lá xanh bóng, quang hợp tốt",
    tips: [
      "Lau bụi trên mặt lá bằng khăn ẩm mềm mỗi 1–2 tuần để cây hấp thụ ánh sáng tối đa.",
      "Phun sương nhẹ vào buổi sáng cho các dòng cây nhiệt đới như Monstera hoặc Dương xỉ.",
      "Đặt cây ở nơi thoáng gió tự nhiên, tránh luồng gió phả trực tiếp từ điều hòa.",
    ],
  },
];

const quickChecklist = [
  { symptom: "Lá vàng từ gốc", cause: "Thường do thừa nước hoặc thoát nước kém", action: "Ngưng tưới 4–5 ngày, kiểm tra lỗ thoát nước đáy chậu." },
  { symptom: "Đầu lá bị khô nâu", cause: "Không khí quá khô hoặc thiếu ẩm", action: "Đặt khay sỏi ẩm dưới chậu hoặc di chuyển xa luồng máy lạnh." },
  { symptom: "Thân cây vươn dài, lá thưa", cause: "Thiếu ánh sáng kéo dài", action: "Đưa cây ra gần cửa sổ có rèm che hoặc ban công râm mát." },
];

export default function CarePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Header */}
      <section className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2EFE9] border border-[#E5DFD3] text-xs font-semibold text-[#4A6B5D]">
          <Sparkles className="w-3.5 h-3.5 text-[#C86D51]" />
          Cẩm nang Mộc Nhiên
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1E3A2F] leading-tight">
          Nghệ thuật chăm sóc cây xanh trong nhà
        </h1>
        <p className="text-base text-[#4A6B5D] leading-relaxed">
          Mỗi chậu cây đều có nhịp sinh trưởng riêng. Chỉ cần nắm vững bốn yếu tố cốt lõi dưới đây, bạn sẽ dễ dàng giữ cho góc xanh của mình luôn tươi tốt quanh năm.
        </p>
      </section>

      {/* 4 Core Pillars */}
      <section className="grid md:grid-cols-2 gap-6">
        {careGuides.map((guide) => {
          const Icon = guide.icon;
          return (
            <div
              key={guide.title}
              className="p-7 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-[#1E3A2F] text-[#FAF8F5] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1E3A2F]">{guide.title}</h2>
                  <p className="text-xs text-[#C86D51] font-medium">{guide.subtitle}</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-[#4A6B5D]">
                {guide.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C86D51] mt-2 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Troubleshooting Table */}
      <section className="p-8 rounded-3xl bg-[#F2EFE9] border border-[#E5DFD3] space-y-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C86D51] font-semibold">Chẩn đoán nhanh</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E3A2F] mt-1">
            Nhận biết dấu hiệu của cây
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {quickChecklist.map((item) => (
            <div
              key={item.symptom}
              className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] space-y-2"
            >
              <h3 className="font-semibold text-[#1E3A2F]">{item.symptom}</h3>
              <p className="text-xs text-[#C86D51] font-medium">Nguyên nhân: {item.cause}</p>
              <p className="text-sm text-[#4A6B5D] leading-relaxed">{item.action}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6 p-8 rounded-3xl bg-[#1E3A2F] text-[#FAF8F5]">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl font-bold">Sẵn sàng chọn chậu cây đầu tiên?</h2>
          <p className="text-sm text-[#FAF8F5]/80">
            Khám phá bộ sưu tập cây nội thất được tuyển chọn và thuần dưỡng kỹ lưỡng tại Mộc Nhiên.
          </p>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF8F5] text-[#1E3A2F] font-semibold text-sm hover:bg-[#F2EFE9] transition-colors shrink-0"
        >
          Xem bộ sưu tập
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
