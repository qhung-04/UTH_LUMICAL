import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Gift,
  Heart,
  Leaf,
  Package,
  PackageCheck,
  Palette,
  Printer,
  ScanLine,
  Sparkles,
  Truck,
} from "lucide-react";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Về LumiCal – lịch để bàn tương tác AR lưu giữ kỷ niệm",
  alternates: { canonical: "/gioi-thieu" },
  description:
    "LumiCal biến cuốn lịch để bàn thông thường thành sản phẩm Phygital: giấy in thật kết hợp nội dung số thực tế tăng cường, lưu giữ giọng nói và video kỷ niệm của bạn.",
};

const CORE_VALUES = [
  {
    icon: Sparkles,
    title: "Cá nhân hoá đến từng tờ",
    body: "Mỗi tháng là một câu chuyện riêng của bạn: ảnh của bạn, giọng nói của bạn, ngày kỷ niệm của bạn. Không có hai bộ lịch nào giống nhau.",
  },
  {
    icon: ScanLine,
    title: "Quét AR bằng ứng dụng Artivive",
    body: "Người nhận mở ứng dụng Artivive miễn phí và hướng camera vào tấm ảnh in. Video, giọng nói và ngày kỷ niệm hiện ngay trên mặt giấy.",
  },
  {
    icon: Printer,
    title: "In thật chuẩn 300 DPI",
    body: "Xưởng in giấy C300 cán màng mờ, hệ màu CMYK, bleed 2mm kèm vạch căn xén. Chất giấy thật để cầm, để tặng, để giữ lâu năm.",
  },
  {
    icon: Gift,
    title: "Quà tặng vượt thời gian",
    body: "Món quà vật lý kết hợp công nghệ số, giúp những khoảnh khắc quý giá không bị trôi tuột đi trong điện thoại mà luôn hiện diện và sống động trên bàn làm việc của người thương.",
  },
];

const PROCESS_STEPS = [
  {
    icon: Palette,
    title: "Thiết kế trong Studio",
    body: "Chọn mẫu, tải ảnh, ghi âm lời chúc và đánh dấu ngày kỷ niệm cho từng tháng.",
  },
  {
    icon: Camera,
    title: "Gắn nội dung AR",
    body: "Mỗi tờ lịch nhận một mã quét riêng, liên kết video và lời nhắn của bạn.",
  },
  {
    icon: Package,
    title: "In và gia công tại xưởng",
    body: "Xuất file 300 DPI, in thẻ, cán màng mờ và lắp đế gỗ theo lựa chọn của bạn.",
  },
  {
    icon: PackageCheck,
    title: "Giao tận tay và quét",
    body: "Giao toàn quốc, người nhận hướng camera vào tờ lịch là mọi kỷ niệm hiện lên.",
  },
];

const STATS = [
  { value: "180", label: "mẫu lịch dựng sẵn" },
  { value: "7", label: "dòng sản phẩm" },
  { value: "5–7 ngày", label: "giao toàn quốc" },
  { value: "300 DPI", label: "chuẩn in ấn" },
];

export default async function GioiThieuPage() {
  const user = await currentUser();

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />

      <main className="bg-paper">
        <section className="stripe-bg border-b-2 border-ink/10">
          <div className="container-x grid items-center gap-8 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-16">
            <div>
              <span className="eyebrow">Về LumiCal</span>
              <h1 className="mt-4 text-[30px] leading-[1.15] md:text-[42px]">
                Cuốn lịch thường ngày,
                <br className="hidden sm:block" /> hoá thành nơi cất giữ kỷ niệm
              </h1>
              <p className="font-script mt-3 text-[24px] leading-tight text-brand md:text-[30px]">
                Quét một tờ giấy, mở cả một năm thương nhớ
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-body">
                Bạn tự thiết kế bộ lịch để bàn, lưu giữ lại giọng nói và video kỷ niệm, rồi biến từng tờ giấy
                thành cánh cửa mở ra ký ức bằng công nghệ thực tế tăng cường.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/tuy-chinh" className="btn btn-brand btn-lg">
                  Bắt đầu thiết kế
                  <ArrowRight size={16} />
                </Link>
                <Link href="/tuy-chinh" className="btn btn-outline btn-lg">
                  Xem mẫu lịch
                </Link>
              </div>
            </div>

            <div className="card-chunky overflow-hidden bg-white p-2">
              <img
                src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&h=600&fit=crop&q=60&auto=format"
                alt="Không gian làm việc với lịch để bàn và ảnh kỷ niệm"
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-md object-cover"
              />
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-white">
          <div className="container-x grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <div>
              <span className="eyebrow">Câu chuyện thương hiệu</span>
              <h2 className="mt-3">Vì sao chúng tôi làm LumiCal</h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-body">
                <p>
                  LumiCal ra đời từ một điều rất giản dị: những tấm ảnh đẹp nhất của chúng ta thường nằm im
                  trong điện thoại, còn những cuốn lịch treo trên tường thì vô hồn với các con số. Chúng tôi
                  muốn kéo hai thế giới ấy lại gần nhau.
                </p>
                <p>
                  Chúng tôi gọi đó là <span className="font-semibold text-ink">Phygital media</span> — sự
                  giao thoa giữa <span className="font-semibold text-ink">physical</span> (tờ giấy thật cầm
                  trên tay) và <span className="font-semibold text-ink">digital</span> (lớp nội dung số ẩn sau
                  mặt giấy). Một tờ lịch LumiCal vẫn là lịch thật, in trên giấy thật, tính đủ âm lịch và can
                  chi; nhưng khi đưa camera lên, nó kể chuyện bằng hình ảnh và âm thanh.
                </p>
                <p>
                  Từ món quà tặng người thân đến kỷ niệm ngày cưới, chúng tôi mong mỗi bộ lịch là một hộp ký ức
                  mở ra mỗi ngày trong năm – nơi lời chúc không bao giờ cũ đi.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 self-start">
              <img
                src="https://images.unsplash.com/photo-1481277542470-605612bd2d61?w=800&h=600&fit=crop&q=60&auto=format"
                alt="Bàn làm việc gọn gàng với lịch và sổ tay"
                loading="lazy"
                decoding="async"
                className="col-span-2 aspect-[16/10] w-full rounded-md border border-line object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&h=600&fit=crop&q=60&auto=format"
                alt="Nhóm bạn cùng nhau chia sẻ khoảnh khắc"
                loading="lazy"
                decoding="async"
                className="aspect-square w-full rounded-md border border-line object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=600&fit=crop&q=60&auto=format"
                alt="Những người bạn lưu giữ kỷ niệm chung"
                loading="lazy"
                decoding="async"
                className="aspect-square w-full rounded-md border border-line object-cover"
              />
            </div>
          </div>
        </section>

        <section className="border-b-2 border-ink/10 bg-soft">
          <div className="container-x py-12 md:py-16">
            <div className="max-w-2xl">
              <span className="eyebrow">Giá trị cốt lõi</span>
              <h2 className="mt-3">Bốn điều chúng tôi luôn giữ</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Mỗi bộ lịch đến tay bạn đều đi qua bốn cam kết này, từ khâu thiết kế đến khi giao hàng.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((value) => (
                <div key={value.title} className="card-chunky h-full bg-white p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-md bg-brand-soft text-brand">
                    <value.icon size={22} />
                  </span>
                  <h3 className="mt-4 text-[16px] font-semibold text-ink">{value.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{value.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-white">
          <div className="container-x py-12 md:py-16">
            <div className="max-w-2xl">
              <span className="eyebrow">Từ ý tưởng đến tận tay</span>
              <h2 className="mt-3">Quy trình bốn bước tại xưởng</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Bạn giữ trọn phần sáng tạo, chúng tôi lo phần in ấn, gia công và giao hàng.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step, index) => (
                <div key={step.title} className="card-chunky h-full bg-white p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-[13px] font-bold text-white">
                      {index + 1}
                    </span>
                    <step.icon size={18} className="text-muted" />
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="stripe-bg border-b-2 border-ink/10">
          <div className="container-x py-12 md:py-14">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STATS.map((stat, index) => {
                const blobs = ["#f6c9d4", "#f6e2a4", "#bfe3f0", "#c7e6c2"];
                return (
                  <div key={stat.label} className="card-chunky relative overflow-hidden bg-white p-6 text-center">
                    <span
                      className="blob -right-5 -top-5 h-16 w-16"
                      style={{ backgroundColor: blobs[index % blobs.length] }}
                      aria-hidden
                    />
                    <div className="relative">
                      <p className="text-[32px] font-bold leading-none text-brand md:text-[40px]">{stat.value}</p>
                      <p className="mt-2 text-[14px] font-medium text-ink">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[14px] text-body">
              <span className="inline-flex items-center gap-2">
                <Leaf size={16} className="text-success" />
                Giấy C300 cán màng mờ
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck size={16} className="text-success" />
                Giao toàn quốc
              </span>
              <span className="inline-flex items-center gap-2">
                <Gift size={16} className="text-gold" />
                Đóng gói quà tặng
              </span>
              <span className="inline-flex items-center gap-2">
                <Heart size={16} className="text-brand" />
                Đổi nội dung AR sau khi in
              </span>
            </div>
          </div>
        </section>

        <section className="bg-dark text-white">
          <div className="container-x py-14 md:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow text-star">Sẵn sàng bắt đầu</span>
              <h2 className="mt-4 text-white">Tặng người thương một cuốn lịch biết kể chuyện</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-white/70">
                Dựng thử 12 tháng, ghi âm lời chúc và xem bản 3D hoàn toàn miễn phí. Bạn chỉ trả tiền khi quyết
                định đặt in.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/tuy-chinh" className="btn btn-gold btn-lg">
                  Bắt đầu thiết kế ngay
                  <ArrowRight size={16} />
                </Link>
                <Link href="/tuy-chinh" className="btn btn-outline-light btn-lg">
                  Khám phá mẫu lịch
                </Link>
              </div>

              <p className="mt-8 text-[13.5px] text-white/55">
                Cần tư vấn thêm? Gọi{" "}
                <span className="font-semibold text-white">{SITE.hotline}</span> hoặc gửi email về{" "}
                <span className="font-semibold text-white">{SITE.email}</span>.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
