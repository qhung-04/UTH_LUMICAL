import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/constants";
import { Logo } from "@/components/Logo";
import { FaqChatWidget } from "@/components/FaqChatWidget";

const COLUMNS = [
  {
    title: "Sản phẩm",
    links: [
      { href: "/tuy-chinh?line=CARD_WOOD", label: "Lịch thẻ đế gỗ" },
      { href: "/tuy-chinh?line=DESK_FLIP", label: "Lịch bàn lật công sở" },
      { href: "/tuy-chinh?line=WALL_POSTER", label: "Lịch treo tường" },
      { href: "/tuy-chinh?line=MINI_STAND", label: "Lịch mini để bàn" },
      { href: "/tuy-chinh?season=SPRING", label: "Mẫu lịch Tết" },
    ],
  },
  {
    title: "Hướng dẫn",
    links: [
      { href: "/huong-dan", label: "Quy trình đặt hàng" },
      { href: "/#quy-cach", label: "Quy cách in ấn" },
      { href: "/artivive", label: "Cách quét AR bằng Artivive" },
      { href: "/#bang-gia", label: "Bảng giá và chiết khấu" },
      { href: "/#cau-hoi", label: "Câu hỏi thường gặp" },
    ],
  },
  {
    title: "Về LumiCal",
    links: [
      { href: "/gioi-thieu", label: "Về chúng tôi" },
      { href: "/blog", label: "Câu chuyện" },
      { href: "/lien-he", label: "Liên hệ" },
      { href: "/chinh-sach", label: "Chính sách" },
    ],
  },
];

export function SiteFooter() {
  return (
    <>
      <footer>
      <div className="h-1.5 w-full bg-pink" />
      <div className="bg-white">
        <div className="container-x grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo href={null} subtitle="Lịch tương tác thực tế tăng cường" />
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted">{SITE.description}</p>

            <div className="mt-5 space-y-2 text-[13.5px] text-body">
              <p className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-muted" />
                <span>
                  <span className="block">{SITE.school}</span>
                  <span className="block">{SITE.address}</span>
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-muted" />
                {SITE.hotline}
              </p>
              <p className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-muted" />
                <a href={"mailto:" + SITE.email} className="hover:text-brand">{SITE.email}</a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock size={15} className="shrink-0 text-muted" />
                {SITE.workingHours}
              </p>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[15px] font-semibold text-ink">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="text-[13.5px] text-muted hover:text-brand">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        <div className="border-t border-line">
          <div className="container-x flex flex-col gap-3 py-5 text-[12.5px] text-muted md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} LumiCal · Nền tảng lịch để bàn tương tác thực tế tăng cường.</p>
            <p>Quét ảnh trên tờ lịch bằng ứng dụng Artivive để mở video và lời chúc.</p>
          </div>
        </div>
      </div>
      </footer>
      <FaqChatWidget />
    </>
  );
}
