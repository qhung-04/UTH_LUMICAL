import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { resolveRenamedSlug } from "@/lib/family-catalog";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronRight, RotateCcw, ScanLine, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TemplateCover } from "@/components/TemplateCover";
import { TemplateProductCard } from "@/components/TemplateProductCard";
import { TemplateTabs } from "@/components/TemplateTabs";
import { WOOD_BASES } from "@/lib/constants";
import { formatPrice, parseJsonArray, productLineLabel, seasonLabel, styleLabel } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const template = await prisma.template.findUnique({ where: { slug } });
  if (!template) return { title: "Không tìm thấy mẫu lịch", robots: { index: false } };
  const title = template.name + " – " + productLineLabel(template.productLine) + " in ảnh có video AR";
  const summary =
    template.description.length > 120 ? template.description.slice(0, 117).trimEnd() + "…" : template.description;
  const description = summary + " Giá " + formatPrice(template.basePrice) + ", giao toàn quốc.";
  return {
    title,
    description,
    alternates: { canonical: "/templates/" + template.slug },
    robots: template.isActive ? undefined : { index: false, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: "/templates/" + template.slug,
      images: [{ url: template.coverUrl, alt: template.name }],
    },
  };
}

const INCLUDED = [
  "12 thẻ lịch A6 in hai mặt, giấy C300 cán màng mờ",
  "Đế gỗ tự nhiên xẻ rãnh nghiêng 18 độ",
  "12 video AR và âm thanh riêng cho từng tháng",
  "QR Tarot bìa trước, video recap 12 tháng ở bìa sau",
  "Trang cập nhật nội dung từ xa bằng mã PIN",
  "Mã quét độc bản in sẵn trên từng thẻ",
];

const SERVICE_NOTES = [
  { icon: Truck, text: "Giao toàn quốc 5–7 ngày làm việc" },
  { icon: RotateCcw, text: "Đổi video và lời chúc sau khi đã in" },
  { icon: ShieldCheck, text: "In lại miễn phí nếu lỗi từ xưởng" },
];

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [user, template] = await Promise.all([currentUser(), prisma.template.findUnique({ where: { slug } })]);

  if (!template) {
    const renamed = resolveRenamedSlug(slug);
    if (renamed) redirect("/templates/" + renamed);
    notFound();
  }

  const gallery = parseJsonArray(template.galleryUrls);
  const [usedCount, relatedRaw] = await Promise.all([
    prisma.calendarProject.count({ where: { templateId: template.id } }),
    prisma.template.findMany({
      where: { isActive: true, id: { not: template.id }, style: template.style },
      take: 4,
      include: { _count: { select: { projects: true } } },
    }),
  ]);

  const related =
    relatedRaw.length > 0
      ? relatedRaw
      : await prisma.template.findMany({
          where: { isActive: true, id: { not: template.id } },
          take: 4,
          include: { _count: { select: { projects: true } } },
        });

  const year = new Date().getFullYear() + 1;

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />
      <JsonLd
        data={[
          productJsonLd({
            name: template.name,
            description: template.description,
            slug: template.slug,
            images: [template.coverUrl, ...gallery],
            price: template.basePrice,
            category: productLineLabel(template.productLine),
          }),
          breadcrumbJsonLd([
            { name: "Trang chủ", path: "/" },
            { name: "Danh mục sản phẩm", path: "/tuy-chinh" },
            { name: template.name, path: "/templates/" + template.slug },
          ]),
        ]}
      />

      <main className="bg-white">
        <div className="border-b border-line bg-soft">
          <div className="container-x py-3">
            <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted" aria-label="Đường dẫn">
              <Link href="/" className="hover:text-brand">
                Trang chủ
              </Link>
              <ChevronRight size={13} />
              <Link href="/templates" className="hover:text-brand">
                Thư viện mẫu lịch
              </Link>
              <ChevronRight size={13} />
              <Link href={"/templates?line=" + template.productLine} className="hover:text-brand">
                {productLineLabel(template.productLine)}
              </Link>
              <ChevronRight size={13} />
              <span className="text-ink">{template.name}</span>
            </nav>
          </div>
        </div>

        <section className="container-x grid gap-8 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div>
            <div className="card bg-soft p-6">
              <TemplateCover template={template} year={year} showQr caption="Ảnh của bạn sẽ nằm ở đây" maxWidth="380px" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {gallery.map((url, index) => (
                <img
                  key={url}
                  src={url}
                  alt={template.name + " góc " + (index + 1)}
                  className="aspect-square w-full rounded-md border border-line object-cover"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {template.badge && <span className="badge badge-brand">{template.badge}</span>}
              <span className="badge">{styleLabel(template.style)}</span>
              <span className="badge">{seasonLabel(template.season)}</span>
              <span className="badge">{productLineLabel(template.productLine)}</span>
            </div>

            <h1 className="mt-4">{template.name}</h1>

            <p className="mt-2 text-[13.5px] text-muted">
              Mã mẫu: {template.slug.toUpperCase()}
              {usedCount > 0 && <span> · {usedCount} khách đã dùng mẫu này</span>}
            </p>

            <p className="mt-4 text-[15px] leading-relaxed text-body">{template.description}</p>

            <div className="mt-6 rounded-md border border-line bg-soft p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="price-lg">{formatPrice(template.basePrice)}</span>
                <span className="text-[13.5px] text-muted">một bộ 12 thẻ kèm đế gỗ</span>
              </div>
              <p className="mt-2 text-[13px] text-muted">
                Đặt từ 20 bộ giảm 8%, từ 50 bộ giảm 12%. Phí vận chuyển 30.000 ₫.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={"/custom-calendar?template=" + template.slug} className="btn btn-brand btn-lg">
                  Thiết kế với mẫu này
                  <ArrowRight size={16} />
                </Link>
                <Link href="/artivive" className="btn btn-outline btn-lg">
                  <ScanLine size={16} />
                  Cách quét AR
                </Link>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[14px] font-semibold text-ink">Chọn đế gỗ khi thanh toán</p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {WOOD_BASES.map((wood) => (
                  <div key={wood.value} className="flex items-center gap-3 rounded-md border border-line px-3 py-2.5">
                    <span
                      className="h-8 w-8 shrink-0 rounded border border-line"
                      style={{ backgroundColor: wood.hex }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-medium text-ink">{wood.label}</span>
                      <span className="text-[12.5px] text-muted">
                        {wood.extra === 0
                          ? "Không phụ thu"
                          : (wood.extra > 0 ? "+ " : "− ") + formatPrice(Math.abs(wood.extra))}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
              {INCLUDED.map((item) => (
                <li key={item} className="flex gap-2.5 text-[14px]">
                  <Check size={16} className="mt-0.5 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="divide-line mt-6 rounded-md border border-line">
              {SERVICE_NOTES.map((note) => (
                <p key={note.text} className="flex items-center gap-2.5 px-4 py-3 text-[13.5px] text-body">
                  <note.icon size={16} className="shrink-0 text-brand" />
                  {note.text}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-soft">
          <div className="container-x py-9">
            <TemplateTabs
              template={{
                name: template.name,
                slug: template.slug,
                description: template.description,
                accentColor: template.accentColor,
                paperColor: template.paperColor,
                coverUrl: template.coverUrl,
                layout: template.layout,
                orientation: template.orientation,
                showLunar: template.showLunar,
                sizeLabel: template.sizeLabel,
                paperLabel: template.paperLabel,
                sheetCount: template.sheetCount,
              }}
              year={year}
            />
          </div>
        </section>

        <section className="container-x py-10">
          <div className="section-head">
            <h2>Mẫu tương tự</h2>
            <Link href="/templates" className="link-brand text-[14px]">
              Xem toàn bộ thư viện
              <ArrowRight size={14} className="ml-1 inline" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <TemplateProductCard
                key={item.id}
                template={{
                  id: item.id,
                  slug: item.slug,
                  name: item.name,
                  coverUrl: item.coverUrl,
                  accentColor: item.accentColor,
                  paperColor: item.paperColor,
                  basePrice: item.basePrice,
                  season: item.season,
                  style: item.style,
                  productLine: item.productLine,
                  layout: item.layout,
                  orientation: item.orientation,
                  showLunar: item.showLunar,
                  sizeLabel: item.sizeLabel,
                  sheetCount: item.sheetCount,
                  badge: item.badge,
                  usedCount: item._count.projects,
                }}
              />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
