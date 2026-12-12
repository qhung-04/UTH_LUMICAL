import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import {
  ArrowRight,
  Check,
  Film,
  Gift,
  Music,
  ScanLine,
  Sparkles,
  Star,
  Wand2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroViewfinder } from "@/components/HeroViewfinder";
import { Reveal } from "@/components/Reveal";
import { FaqAccordion } from "@/components/FaqAccordion";
import { TemplateCover } from "@/components/TemplateCover";
import { ReviewsSection } from "@/components/ReviewsSection";
import { formatPrice } from "@/lib/utils";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "Lịch AR để bàn in ảnh gia đình, quét ra video kỷ niệm | LumiCal" },
  alternates: { canonical: "/" },
};

const AR_FEATURES = [
  {
    icon: Film,
    title: "Thước phim kỷ niệm liền mạch",
    body: "Tấm ảnh tĩnh bỗng chuyển động mượt mà ngay trên mặt giấy. Dù là khoảnh khắc thổi nến hay một chuyến đi xa, mọi thứ hiện lên sống động như vừa mới hôm qua.",
  },
  {
    icon: Music,
    title: "Âm thanh và giọng nói chân thực",
    body: "Không chỉ phần nhìn, bạn có thể đính kèm bản nhạc yêu thích, một đoạn ghi âm tâm tình hay tiếng cười đùa quen thuộc để cảm xúc thêm trọn vẹn.",
  },
  {
    icon: Gift,
    title: "Thông điệp ẩn ngày đặc biệt",
    body: "Đánh dấu những cột mốc quan trọng (sinh nhật, kỷ niệm ngày cưới). Khi quét AR vào đúng ngày đó, một khung hình hoặc lời nhắn bí mật sẽ tự động xuất hiện.",
  },
  {
    icon: Wand2,
    title: "Thiết kế AR cá nhân hóa",
    body: "Tự do tùy biến giao diện hiển thị khi quét AR. Thêm khung viền, sticker hoặc các hiệu ứng bay bổng xung quanh để tờ lịch mang đậm dấu ấn riêng của bạn.",
  },
];

const PLANS = [
  {
    name: "Gói cá nhân",
    href: "/tuy-chinh",
    price: 120000,
    unit: "một bộ",
    body: "Dành cho khách mua lẻ 1 bộ để tặng người thương, gia đình.",
    features: [
      "12 thẻ in 300 DPI trên giấy C300",
      "12 video kỷ niệm quét bằng Artivive",
      "Ngày kỷ niệm có ghi âm và khóa ngày xem",
      "Đổi nội dung AR trong 1 năm",
    ],
    highlight: false,
  },
  {
    name: "Gói tập thể",
    href: "/tuy-chinh",
    price: 111000,
    unit: "mỗi bộ, đặt từ 20 bộ",
    body: "Áp dụng khi mua từ 20 bộ trở lên, tương ứng mức chiết khấu 8%.",
    features: [
      "Giảm 8% cho đơn từ 20 bộ",
      "In tên lớp hoặc phòng ban lên bìa",
      "Mỗi bộ một nội dung AR riêng",
      "Đổi nội dung AR trong 2 năm",
    ],
    highlight: true,
  },
  {
    name: "Gói doanh nghiệp",
    href: "/tuy-chinh",
    price: 106000,
    unit: "mỗi bộ, đặt từ 50 bộ",
    body: "Áp dụng khi mua từ 50 bộ trở lên, tương ứng mức chiết khấu 12%.",
    features: [
      "Giảm 12% cho đơn từ 50 bộ",
      "Thiết kế riêng theo nhận diện thương hiệu",
      "Video giới thiệu công ty trong lớp AR",
      "Xuất hóa đơn và bàn giao file in",
      "Đổi nội dung AR trong 3 năm",
    ],
    highlight: false,
  },
];

const PRINT_SPECS = [
  ["Dòng sản phẩm", "Lịch thẻ đế gỗ, 12 thẻ rời in hai mặt"],
  ["Kích thước", "A6 (10 × 15 cm) hoặc 13 × 18 cm"],
  ["Giấy in", "Bìa C300 hoặc giấy mỹ thuật 250–300 gsm"],
  ["Độ phân giải", "300 DPI, hệ màu CMYK"],
  ["Gia công", "Cán màng mờ hai mặt, chống phản chiếu đèn"],
  ["Lề tràn", "Bleed 2 mm, có vạch căn xén"],
  ["Đế gỗ", "Gỗ sồi hoặc gỗ thông, xẻ rãnh nghiêng 15°–20°"],
  ["Ảnh nguồn", "Tối thiểu 1500 × 2000 px cho mỗi tháng"],
  ["Quét AR", "Mở ứng dụng Artivive, hướng camera vào tấm ảnh in trên tờ lịch"],
];

const FAQ = [
  {
    question: "Lịch AR là gì?",
    answer:
      "Lịch AR là lịch để bàn in ảnh thật trên giấy, gắn thêm một lớp nội dung số. Khi hướng camera điện thoại vào tấm ảnh in bằng ứng dụng Artivive, video kỷ niệm, âm thanh và ngày đặc biệt bạn cài sẵn sẽ hiện ngay trên mặt giấy.",
  },
  {
    question: "Người nhận cần cài gì để quét lịch?",
    answer:
      "Người nhận tải ứng dụng Artivive miễn phí trên App Store hoặc Google Play, mở ứng dụng và hướng camera vào tấm ảnh in trên tờ lịch. Video kỷ niệm, âm thanh và ngày kỷ niệm đặc biệt sẽ hiện ngay trên mặt giấy.",
  },
  {
    question: "In rồi thì đổi video được không?",
    answer:
      "Được. Mỗi bộ lịch có một trang quản lý riêng mở bằng mã PIN. Bạn thay video, ghi âm hay lời nhắn lúc nào cũng được, nội dung đổi ngay mà không phải in lại thẻ.",
  },
  {
    question: "Chất lượng in có đảm bảo không?",
    answer:
      "Hệ thống tự xuất file 300 DPI hệ màu CMYK, có lề tràn 2 mm và vạch căn xén. Nếu ảnh bạn tải lên nhỏ hơn 1500 × 2000 px, Studio cảnh báo ngay tại bước tải để bạn đổi ảnh khác.",
  },
  {
    question: "Vì sao thẻ lịch phải cán màng mờ?",
    answer:
      "Màng bóng phản chiếu đèn phòng làm camera mất điểm đặc trưng và AR bị giật. Màng mờ triệt tiêu phản chiếu nên ứng dụng nhận diện ổn định ở mọi điều kiện ánh sáng trong nhà.",
  },
  {
    question: "Bao lâu thì nhận được lịch?",
    answer:
      "Sau khi thanh toán, đơn đi qua năm trạng thái: đã đặt, đã xác nhận, đang sản xuất, đang giao, đã giao. Thường mất 5–7 ngày làm việc cho đơn lẻ và 10–14 ngày cho đơn tập thể trên 20 bộ.",
  },
];

export default async function HomePage() {
  const [user, templates, templateTotal, demoProject, reviews, reviewTotal] = await Promise.all([
    currentUser(),
    prisma.template.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 8,
      include: { _count: { select: { projects: true } } },
    }),
    prisma.template.count({ where: { isActive: true } }),
    prisma.calendarProject.findFirst({
      where: { shareToken: "demo2026" },
      include: {
        months: { orderBy: { month: "asc" } },
        template: true,
      },
    }),
    prisma.review.findMany({ where: { isVisible: true }, orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.review.count({ where: { isVisible: true } }),
  ]);

  const sampleMonths = (demoProject?.months ?? []).filter((month) => month.imageUrl).slice(0, 4);

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />
      <JsonLd data={[organizationJsonLd(), websiteJsonLd(), faqJsonLd(FAQ)]} />

      <main>
        <section className="stripe-bg relative overflow-hidden border-b-2 border-ink/10">
          <div className="hero-decor" aria-hidden>
            <span className="hero-orb" style={{ left: "8%", top: "12%", width: 180, height: 180, background: "#f6c9d4" }} />
            <span className="hero-orb" style={{ right: "6%", bottom: "8%", width: 220, height: 220, background: "#f6e2a4", animationDelay: "3s" }} />
            <span className="hero-orb" style={{ left: "42%", top: "60%", width: 150, height: 150, background: "#bfe3f0", animationDelay: "6s" }} />
            <span className="hero-spark" style={{ left: "20%", top: "30%" }} />
            <span className="hero-spark" style={{ left: "70%", top: "22%", animationDelay: "1.2s" }} />
            <span className="hero-spark" style={{ left: "55%", top: "72%", animationDelay: "2.1s" }} />
            <span className="hero-spark" style={{ left: "33%", top: "80%", animationDelay: "0.6s" }} />
          </div>
          <div className="container-x relative z-10 grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-16">
            <div>
              <span className="pill">
                <Sparkles size={13} className="text-brand" />
                Lịch AR để bàn in ảnh gia đình
              </span>
              <h1 className="title-shadow mt-6 text-[34px] leading-[1.08] md:text-[52px]">
                Gói trọn ký ức,
                <br className="hidden sm:block" /> <span className="text-brand">thức giấc kỷ niệm</span>
              </h1>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-body">
                Mỗi tờ lịch là một cánh cửa thời gian. Bạn tự dựng 12 tờ lịch để bàn bằng ảnh gia đình của mình, rồi
                quét bằng ứng dụng Artivive trực tiếp trên tờ giấy để sống lại từng khoảnh khắc qua video và thanh âm.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/tuy-chinh" className="btn btn-brand btn-lg">
                  Bắt đầu thiết kế
                  <ArrowRight size={16} />
                </Link>
                <Link href="/artivive" className="btn btn-outline btn-lg">
                  Cách quét AR
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {["Quét bằng ứng dụng Artivive", "In 300 DPI, giấy C300", "Giao toàn quốc 5–7 ngày"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[13.5px] text-body">
                    <Check size={15} className="shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-chunky p-3">
              <div className="mb-3 flex items-center justify-between px-1.5 pt-1">
                <p className="text-[13px] font-semibold text-ink">Thử ngay: rê chuột lên tờ lịch</p>
                <span className="pill py-1 text-[10px]">Bản demo AR</span>
              </div>
              <div className="overflow-hidden rounded-[18px]">
                <HeroViewfinder />
              </div>
            </div>
          </div>
        </section>

        <section className="border-b-2 border-ink/10 bg-paper">
          <div className="container-x py-9">
            <div className="grid grid-cols-3 items-center gap-4 text-center">
              {[
                { value: "100%", label: "Tối ưu tờ lịch in" },
                { value: "Artivive", label: "Quét AR qua ứng dụng miễn phí" },
                { value: "VietQR", label: "Thanh toán quét mã nhanh gọn" },
              ].map((stat, position) => (
                <div key={stat.label} className={position < 2 ? "border-r-2 border-ink/10" : ""}>
                  <p className="font-display text-[30px] font-bold leading-none text-ink md:text-[44px]">{stat.value}</p>
                  <p className="mt-2 text-[12px] font-medium uppercase tracking-wide text-muted md:text-[13px]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b-2 border-ink/10 bg-soft">
          <div className="container-x py-12 md:py-16">
            <div>
              <div className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12">
                <div>
                  <p className="eyebrow">Kho mẫu tùy chỉnh</p>
                  <h2 className="mt-2">
                    {templateTotal} mẫu lịch, chọn một mẫu rồi <span className="font-script text-brand">tự tay tùy chỉnh</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                    Toàn bộ mẫu lịch nằm trong mục Danh mục sản phẩm. Chọn dòng lịch rồi đưa ảnh, video và ngày kỷ
                    niệm của bạn vào — tất cả trên cùng một trang studio.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {templates.slice(0, 6).map((template) => (
                    <Link
                      key={template.id}
                      href={"/templates/" + template.slug}
                      className="group overflow-hidden rounded-md border border-line bg-white"
                    >
                      <img
                        src={template.coverUrl}
                        alt={template.name}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[3/4] w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="tinh-nang-ar" className="border-b border-line bg-dark text-white">
          <div className="container-x grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <span className="badge badge-brand">Công nghệ WebAR</span>
              <h2 className="mt-4 text-white">Một lần quét camera, sống lại ngàn thước phim</h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/65">
                Người nhận mở ứng dụng Artivive rồi hướng camera vào tấm ảnh in trên tờ lịch đang đặt trên bàn. Không
                cần đăng nhập, không hướng dẫn dài dòng — mọi thứ bạn cất vào đó cứ thế hiện lên trên mặt giấy.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/artivive" className="btn btn-brand">
                  <ScanLine size={16} />
                  Cách quét bằng Artivive
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-dark-line pt-6">
                {[
                  [String(templateTotal), "mẫu lịch dựng sẵn"],
                  ["12", "tháng video kỷ niệm"],
                  ["300", "DPI khi xuất file in"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <p className="text-[26px] font-bold text-white">{value}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-white/50">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {AR_FEATURES.map((feature, index) => (
                <Reveal key={feature.title} delay={index * 0.04}>
                  <div className="h-full rounded-md border border-dark-line bg-dark-2 p-5">
                    <feature.icon size={19} className="text-star" />
                    <h3 className="mt-3.5 text-[15px] font-semibold text-white">{feature.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/55">{feature.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="quy-cach" className="border-b-2 border-ink/10 bg-soft">
          <div className="container-x grid gap-8 py-10 md:py-14 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <div>
              <h2>Quy cách in ấn</h2>
              <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-muted">
                Ứng dụng nhận diện đếm điểm đặc trưng trên mặt giấy. Giấy mỏng cong vênh, màng bóng phản đèn hay ảnh
                dưới 1500 px đều làm số điểm đó tụt xuống, nên bộ thông số dưới đây là bắt buộc.
              </p>

              <div className="card-chunky mt-6 overflow-hidden bg-white">
                <table className="w-full text-left text-[14px]">
                  <tbody className="divide-y divide-line">
                    {PRINT_SPECS.map(([label, value]) => (
                      <tr key={label}>
                        <th scope="row" className="w-[38%] bg-soft-2 px-4 py-3 font-semibold text-ink">
                          {label}
                        </th>
                        <td className="px-4 py-3 text-body">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:pt-[3.6rem]">
              <div className="card-chunky bg-white p-5">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {sampleMonths.map((month) => (
                    <TemplateCover
                      key={month.id}
                      template={{
                        name: demoProject!.template.name,
                        coverUrl: month.imageUrl!,
                        accentColor: demoProject!.accentColor ?? demoProject!.template.accentColor,
                        paperColor: demoProject!.paperColor ?? demoProject!.template.paperColor,
                        layout: demoProject!.layout ?? demoProject!.template.layout,
                        orientation: demoProject!.template.orientation,
                        showLunar: demoProject!.showLunar,
                      }}
                      month={month.month}
                      year={demoProject!.year}
                      compact
                    />
                  ))}
                </div>
                <p className="mt-5 border-t border-line pt-4 text-[13px] text-muted">
                  Bản dựng thử khổ 10 × 15 cm, đã cộng bleed 2 mm và vạch căn xén, xuất CMYK 300 DPI.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="bang-gia" className="stripe-bg border-b-2 border-ink/10">
          <div className="container-x py-10 md:py-14">
            <div className="section-head">
              <div>
                <h2>Bảng giá</h2>
                <p className="mt-1.5 max-w-2xl text-[14px] text-muted">
                  Ba mức giá tham khảo theo số lượng đặt. Giá cuối cùng tính theo dòng lịch bạn chọn và số bộ; hệ
                  thống hiển thị lại đầy đủ ở bước duyệt bản in trước khi thanh toán. Giá đã gồm in 12 thẻ và toàn bộ
                  lớp AR, chưa gồm 30.000 ₫ phí vận chuyển.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={
                    plan.highlight
                      ? "card-chunky relative flex flex-col border-brand bg-white p-6"
                      : "card-chunky flex flex-col bg-white p-6"
                  }
                >
                  {plan.highlight && (
                    <span className="badge badge-brand absolute -top-3 left-6">Được chọn nhiều nhất</span>
                  )}
                  <h3 className="text-[17px] font-bold text-ink">{plan.name}</h3>
                  <p className="mt-1.5 text-[13.5px] text-muted">{plan.body}</p>

                  <p className="mt-5 text-[12.5px] font-medium text-muted">Chỉ từ</p>
                  <p className="price-lg">{formatPrice(plan.price)}</p>
                  <p className="text-[12.5px] text-muted">{plan.unit}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[14px]">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-success" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={plan.href}
                    className={plan.highlight ? "btn btn-brand btn-block mt-6" : "btn btn-outline btn-block mt-6"}
                  >
                    Chọn mẫu cho {plan.name.toLowerCase()}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="danh-gia" className="border-b border-line bg-white">
          <div className="container-x py-10 md:py-14">
            <div className="text-center">
              <span className="pill">
                <Star size={13} className="text-brand" />
                Cảm nhận thật
              </span>
              <h2 className="mt-4 text-[30px] md:text-[38px]">Đánh giá khách hàng</h2>
              <p className="mx-auto mt-2 max-w-xl text-[15px] text-muted">
                Cảm nhận thật của những người đã tặng và đã nhận lịch LumiCal. Bạn cũng có thể gửi đánh giá kèm ảnh.
              </p>
            </div>

            <ReviewsSection
              initialItems={reviews.map((review) => ({ ...review, createdAt: review.createdAt.toISOString() }))}
              initialTotal={reviewTotal}
            />
          </div>
        </section>

        <section id="cau-hoi" className="border-b border-line bg-soft">
          <div className="container-x py-10 md:py-14">
            <div className="mx-auto max-w-3xl text-center">
              <h2>Câu hỏi thường gặp</h2>
              <p className="mx-auto mt-2 max-w-xl text-[14px] leading-relaxed text-muted">
                Chưa thấy câu trả lời bạn cần? Gọi {SITE.hotline} hoặc nhắn về {SITE.email}, xưởng trả lời trong giờ
                hành chính.
              </p>
            </div>
            <div className="card mx-auto mt-7 max-w-3xl px-5">
              <FaqAccordion items={FAQ} />
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="container-x py-12">
            <div className="card flex flex-col items-start justify-between gap-5 border-brand bg-brand-soft p-7 md:flex-row md:items-center">
              <div>
                <h2>Năm nay tặng họ một cuốn lịch biết kể chuyện</h2>
                <p className="mt-2 text-[14px] text-body">
                  Chọn dòng lịch, dựng thử 12 tháng và xem bản 3D hoàn toàn miễn phí.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/tuy-chinh" className="btn btn-brand btn-lg">
                  Thiết kế lịch
                </Link>
                <Link href="/artivive" className="btn btn-outline btn-lg">
                  Cách quét AR
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
