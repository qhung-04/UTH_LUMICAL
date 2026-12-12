"use client";

import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CreditCard,
  Download,
  Heart,
  Image as ImageIcon,
  Palette,
  ScanLine,
  Sparkles,
  Wand2,
} from "lucide-react";
import { ARTIVIVE } from "@/lib/constants";
import { useLanguage } from "@/components/LanguageProvider";

const COPY = {
  vi: {
    eyebrow: "Hướng dẫn",
    title: "LumiCal hoạt động thế nào?",
    intro:
      "Ba bước rất nhanh để hiểu sản phẩm, sáu bước chi tiết bạn sẽ đi qua khi tự tay dựng một bộ lịch, và cách quét ảnh bằng ứng dụng Artivive.",
    scanTitle: "Quét ảnh trên lịch bằng Artivive",
    scanIntro: "Mọi trải nghiệm AR của LumiCal đều chạy qua ứng dụng Artivive miễn phí.",
    scanSteps: [
      "Tải ứng dụng Artivive miễn phí trên App Store hoặc Google Play.",
      "Mở ứng dụng Artivive, hướng camera điện thoại thẳng vào tấm ảnh in trên tờ lịch.",
      "Thước phim kỷ niệm, âm thanh và các ngày kỷ niệm đặc biệt sẽ tự động bừng tỉnh trên mặt giấy!",
    ],
    appStore: "Tải trên App Store",
    googlePlay: "Tải trên Google Play",
    quickTitle: "Ba bước nhanh",
    quick: [
      "Tự tay chọn dòng sản phẩm và tải ảnh, video cho đủ 12 tháng.",
      "Tùy chỉnh trang bìa (QR Tarot & Video recap 12 tháng), cài đặt ngày kỷ niệm có ghi âm 30s và khóa ngày xem.",
      "Xem trước 3D xoay 360 độ và quét camera điện thoại thẳng lên tờ lịch giấy để mở khóa kỷ niệm.",
    ],
    flowTitle: "Sáu bước tạo bộ lịch",
    steps: [
      {
        title: "Chọn dòng sản phẩm và đặt tên",
        body: "Chọn dòng sản phẩm (Lịch thẻ đế gỗ, Lịch bàn lật lò xo…) rồi đặt tên bộ lịch và năm lịch.",
      },
      {
        title: "Thiết kế trang bìa",
        body: "Bìa trước có mã QR Tarot rút quẻ ngẫu nhiên mỗi ngày; bìa sau chia lưới 12 ô ảnh recap kèm video tổng hợp.",
      },
      {
        title: "Studio ghép ảnh, video AR và âm thanh",
        body: "Với từng tháng: tải ảnh in, video AR và gắn link Spotify hoặc ghi âm cá nhân cho 12 tháng.",
      },
      {
        title: "Cài đặt nâng cao",
        body: "Đánh dấu ngày kỷ niệm, thêm nhật ký, ghi âm 30s và cài đặt khóa ngày xem (mã PIN hoặc đếm ngược đến ngày mở khóa).",
      },
      {
        title: "Xem trước 3D",
        body: "Xoay lật mô hình 12 tấm và bìa, thử nghiệm quét AR trực tiếp trên giao diện tương tác.",
      },
      {
        title: "Thanh toán và chia sẻ",
        body: "Thanh toán qua VietQR (đối soát tự động chuyển trang tiến độ) và chia sẻ link AR cho người nhận trước khi lịch đến tay.",
      },
    ],
    stepLabel: "Bước",
    ctaTitle: "Sẵn sàng dựng bộ lịch của bạn?",
    ctaBody: "Chọn dòng lịch và dựng thử 12 tháng hoàn toàn miễn phí, chỉ trả tiền khi đặt in.",
    ctaPrimary: "Thiết kế lịch",
    ctaSecondary: "Cách quét AR",
  },
  en: {
    eyebrow: "Guide",
    title: "How does LumiCal work?",
    intro:
      "Three quick steps to understand the product, the six detailed steps you go through when building a calendar, and how to scan the photos with the Artivive app.",
    scanTitle: "Scan the calendar photos with Artivive",
    scanIntro: "Every LumiCal AR experience runs through the free Artivive app.",
    scanSteps: [
      "Download the free Artivive app from the App Store or Google Play.",
      "Open Artivive and point your phone camera straight at the printed photo on the calendar.",
      "The memory film, sound and special dates automatically wake up on the paper!",
    ],
    appStore: "Get it on the App Store",
    googlePlay: "Get it on Google Play",
    quickTitle: "Three quick steps",
    quick: [
      "Pick a product line and upload photos and videos for all 12 months.",
      "Customise the covers (Tarot QR & 12-month recap video), set special dates with a 30s voice note and an unlock date.",
      "Preview the 3D model in 360° and point your phone camera at the printed calendar to unlock the memories.",
    ],
    flowTitle: "Six steps to build your calendar",
    steps: [
      {
        title: "Pick a product line and name it",
        body: "Choose a product line (wooden-base card calendar, spiral flip calendar…) then name the calendar and pick the year.",
      },
      {
        title: "Design the covers",
        body: "The front cover carries a Tarot QR that draws a random card every day; the back cover is a 12-photo recap grid with a recap video.",
      },
      {
        title: "Studio for photos, AR video and sound",
        body: "For each month: upload the print photo, the AR video and attach a Spotify link or a personal voice note.",
      },
      {
        title: "Advanced settings",
        body: "Mark special dates, add a short diary, record a 30s voice note and set an unlock date (PIN or countdown).",
      },
      {
        title: "3D preview",
        body: "Rotate and flip the 12-card model with its covers and test the AR scan right in the interactive preview.",
      },
      {
        title: "Checkout and share",
        body: "Pay with VietQR (automatic reconciliation moves you to the order-progress page) and share the AR link with the recipient before the calendar arrives.",
      },
    ],
    stepLabel: "Step",
    ctaTitle: "Ready to build your calendar?",
    ctaBody: "Pick a product line and try all 12 months for free. You only pay when you order the print.",
    ctaPrimary: "Design a calendar",
    ctaSecondary: "How to scan AR",
  },
};

const STEP_ICONS = [Palette, ImageIcon, Camera, Heart, Sparkles, CreditCard];
const SCAN_ICONS = [Download, ScanLine, Wand2];

export function GuideContent() {
  const { language } = useLanguage();
  const t = COPY[language];

  return (
    <main className="bg-paper">
      <section className="stripe-bg border-b-2 border-ink/10">
        <div className="container-x py-10 md:py-14">
          <span className="pill">
            <Sparkles size={13} className="text-brand" />
            {t.eyebrow}
          </span>
          <h1 className="mt-4 max-w-2xl text-[30px] leading-[1.15] md:text-[42px]">{t.title}</h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-body">{t.intro}</p>
        </div>
      </section>

      <section className="border-b border-line bg-dark text-white">
        <div className="container-x grid gap-8 py-10 md:py-14 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <span className="badge badge-brand">Artivive</span>
            <h2 className="mt-4 text-[24px] text-white md:text-[30px]">{t.scanTitle}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">{t.scanIntro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={ARTIVIVE.appStore} target="_blank" rel="noreferrer" className="btn btn-gold">
                <Download size={15} />
                {t.appStore}
              </a>
              <a href={ARTIVIVE.googlePlay} target="_blank" rel="noreferrer" className="btn btn-outline-light">
                <Download size={15} />
                {t.googlePlay}
              </a>
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3">
            {t.scanSteps.map((step, index) => {
              const Icon = SCAN_ICONS[index] ?? ScanLine;
              return (
                <li key={step} className="rounded-md border border-dark-line bg-dark-2 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-[12px] font-bold text-white">
                      {index + 1}
                    </span>
                    <Icon size={17} className="text-star" />
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-white/80">{step}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-x py-10 md:py-14">
          <h2 className="text-[24px] md:text-[30px]">{t.quickTitle}</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {t.quick.map((item, index) => {
              const blobs = ["#f6c9d4", "#f6e2a4", "#bfe3f0"];
              return (
                <div key={item} className="card-chunky overflow-hidden p-6">
                  <span
                    className="blob -right-5 -top-5 h-16 w-16"
                    style={{ backgroundColor: blobs[index] }}
                    aria-hidden
                  />
                  <div className="relative">
                    <span className="num-circle">{index + 1}</span>
                    <p className="mt-4 text-[15px] leading-relaxed text-body">{item}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-soft">
        <div className="container-x py-10 md:py-14">
          <h2 className="text-[24px] md:text-[30px]">{t.flowTitle}</h2>
          <ol className="mt-7 space-y-4">
            {t.steps.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? Palette;
              return (
                <li key={step.title} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">
                      {t.stepLabel} {index + 1}
                    </p>
                    <h3 className="mt-1 text-[18px] text-ink">{step.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-body">{step.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-dark text-white">
        <div className="container-x py-12 text-center md:py-16">
          <h2 className="text-white">{t.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-white/70">{t.ctaBody}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/tuy-chinh" className="btn btn-gold btn-lg">
              {t.ctaPrimary}
              <ArrowRight size={16} />
            </Link>
            <Link href="/artivive" className="btn btn-outline-light btn-lg">
              {t.ctaSecondary}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
