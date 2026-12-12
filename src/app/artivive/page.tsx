import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, Download, ScanLine, Smartphone, Sparkles, Sun } from "lucide-react";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ARTIVIVE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Cách quét lịch AR bằng ứng dụng Artivive",
  alternates: { canonical: "/artivive" },
  description:
    "Tải ứng dụng Artivive miễn phí trên App Store hoặc Google Play, hướng camera vào tấm ảnh in trên tờ lịch LumiCal để xem video kỷ niệm, nghe âm thanh và mở ngày kỷ niệm đặc biệt.",
};

const STEPS = [
  {
    icon: Download,
    title: "Tải ứng dụng Artivive",
    body: "Ứng dụng miễn phí trên App Store (iPhone) và Google Play (Android). Cài một lần, dùng cho mọi tờ lịch LumiCal.",
  },
  {
    icon: Camera,
    title: "Mở Artivive và hướng camera vào ảnh",
    body: "Mở ứng dụng, cấp quyền camera rồi hướng điện thoại thẳng vào tấm ảnh in trên tờ lịch, giữ cách khoảng 20–30 cm.",
  },
  {
    icon: Sparkles,
    title: "Kỷ niệm bừng tỉnh trên mặt giấy",
    body: "Thước phim kỷ niệm, âm thanh và các ngày kỷ niệm đặc biệt tự động hiện lên ngay trên tấm ảnh bạn đang quét.",
  },
];

const TIPS = [
  { icon: Sun, text: "Quét ở nơi đủ sáng, tránh đèn chiếu thẳng gây lóa trên mặt giấy." },
  { icon: Smartphone, text: "Giữ điện thoại yên khoảng một giây để ứng dụng nhận diện ảnh." },
  { icon: ScanLine, text: "Đưa cả tấm ảnh vào khung hình, không cần quét mã QR khi dùng Artivive." },
];

export default async function ArtivivePage() {
  const user = await currentUser();

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />

      <main className="bg-paper">
        <section className="stripe-bg border-b-2 border-ink/10">
          <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
            <div>
              <span className="pill">
                <ScanLine size={13} className="text-brand" />
                Hướng dẫn quét AR
              </span>
              <h1 className="mt-5 text-[32px] leading-[1.12] md:text-[44px]">
                Quét tờ lịch bằng <span className="text-brand">ứng dụng Artivive</span>
              </h1>
              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-body">
                Mọi trải nghiệm thực tế tăng cường của LumiCal đều chạy qua ứng dụng Artivive. Tải ứng dụng miễn phí,
                hướng camera vào tấm ảnh in trên tờ lịch là video kỷ niệm, giọng nói và ngày đặc biệt hiện lên ngay
                trên mặt giấy.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a href={ARTIVIVE.appStore} target="_blank" rel="noreferrer" className="btn btn-brand btn-lg">
                  <Download size={16} />
                  Tải trên App Store
                </a>
                <a href={ARTIVIVE.googlePlay} target="_blank" rel="noreferrer" className="btn btn-outline btn-lg">
                  <Download size={16} />
                  Tải trên Google Play
                </a>
              </div>

              <ul className="mt-7 space-y-2.5">
                {TIPS.map((tip) => (
                  <li key={tip.text} className="flex items-start gap-2.5 text-[14px] text-body">
                    <tip.icon size={16} className="mt-0.5 shrink-0 text-success" />
                    {tip.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-chunky bg-white p-6">
              <p className="eyebrow">Ba bước là xem được</p>
              <ol className="mt-4 space-y-4">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="num-circle shrink-0">{index + 1}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <step.icon size={17} className="text-brand" />
                        <h3 className="text-[16px] font-semibold text-ink">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-[14px] leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="container-x py-12">
            <div className="card flex flex-col items-start justify-between gap-5 border-brand bg-brand-soft p-7 md:flex-row md:items-center">
              <div>
                <h2>Chưa có bộ lịch để quét?</h2>
                <p className="mt-2 text-[14px] text-body">
                  Chọn dòng lịch, tải ảnh và video của bạn cho 12 tháng rồi xem trước bản 3D miễn phí.
                </p>
              </div>
              <Link href="/tuy-chinh" className="btn btn-brand btn-lg">
                Thiết kế lịch
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
