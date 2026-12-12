import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/constants";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Liên hệ đặt lịch để bàn in ảnh có video",
  alternates: { canonical: "/lien-he" },
  description:
    "Liên hệ LumiCal để được tư vấn thiết kế bộ lịch để bàn tương tác thực tế tăng cường, đặt in và hỗ trợ đơn hàng.",
};

const INFO_BLOCKS = [
  {
    icon: Phone,
    title: "Hotline",
    value: SITE.hotline,
    note: "Gọi trực tiếp để được tư vấn nhanh",
  },
  {
    icon: Mail,
    title: "Email",
    value: SITE.email,
    href: "mailto:" + SITE.email,
    note: "Gửi yêu cầu báo giá và mẫu thiết kế",
  },
  {
    icon: MapPin,
    title: "Đơn vị thực hiện",
    value: SITE.school,
    note: SITE.address,
  },
  {
    icon: Clock,
    title: "Giờ làm việc",
    value: SITE.workingHours,
    note: "Hỗ trợ cả cuối tuần và ngày lễ",
  },
];

export default async function LienHePage() {
  const user = await currentUser();

  return (
    <>
      <SiteHeader
        user={user ? { id: user.id, name: user.name, role: user.role } : null}
      />

      <main className="bg-paper">
        <section className="section border-b border-line">
          <div className="container-x py-14">
            <span className="eyebrow">Liên hệ</span>
            <h1 className="mt-3 max-w-2xl text-[32px] font-bold leading-tight text-ink md:text-[40px]">
              Kết nối cùng LumiCal
            </h1>
            <p className="mt-3 max-w-xl text-[15px] text-body">
              Cần tư vấn thiết kế lịch AR? Nhắn cho LumiCal.
            </p>
          </div>
        </section>

        <section className="section border-b border-line">
          <div className="container-x grid gap-8 py-12 lg:grid-cols-[1fr_1.2fr]">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {INFO_BLOCKS.map((item) => (
                <div key={item.title} className="card p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-muted">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[15px] font-semibold text-ink">
                        {item.href ? <a href={item.href} className="hover:text-brand">{item.value}</a> : item.value}
                      </p>
                      <p className="mt-1 text-[13px] text-body">{item.note}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card p-6 md:p-7">
              <h2 className="text-[22px] font-bold text-ink">Gửi lời nhắn</h2>
              <p className="mt-1 mb-5 text-[14px] text-body">
                Điền thông tin bên dưới, đội ngũ LumiCal sẽ phản hồi trong thời
                gian sớm nhất.
              </p>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
