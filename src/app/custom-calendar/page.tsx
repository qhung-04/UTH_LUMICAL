import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NewProjectForm } from "@/components/NewProjectForm";
import { resolveRenamedSlug } from "@/lib/family-catalog";

export const metadata: Metadata = {
  title: "Đặt tên bộ lịch",
  description: "Đặt tên bộ lịch và chọn năm rồi vào thẳng Studio dựng 12 tháng.",
};

export default async function CustomCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const params = await searchParams;
  if (!params.template) redirect("/tuy-chinh");

  const [user, template] = await Promise.all([
    currentUser(),
    prisma.template.findFirst({ where: { slug: params.template, isActive: true } }),
  ]);
  if (!template) {
    const renamed = resolveRenamedSlug(params.template);
    redirect(renamed ? "/custom-calendar?template=" + renamed : "/tuy-chinh");
  }

  const nextPath = "/custom-calendar?template=" + template.slug;

  return (
    <>
      <SiteHeader user={user ? { id: user.id, name: user.name, role: user.role } : null} />

      <main className="bg-paper pb-24">
        <section className="border-b border-line bg-soft">
          <div className="container-x py-8 md:py-10">
            <p className="eyebrow">Studio thiết kế</p>
            <h1 className="mt-2 max-w-3xl text-xl md:text-2xl">Đặt tên bộ lịch rồi vào Studio</h1>
            <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted">
              Mẫu <span className="font-semibold text-ink">{template.name}</span> đã được chọn. Bạn chỉ cần đặt tên,
              chọn năm và bắt đầu tải ảnh, video cho 12 tháng.
            </p>
          </div>
        </section>

        <div className="container-x py-12">
          {!user ? (
            <div className="mx-auto max-w-lg rounded-md border border-line bg-white p-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-md border border-line">
                <LogIn size={20} className="text-brand" />
              </span>
              <h2 className="mt-6 text-2xl">Đăng nhập để mở Studio</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Studio cần một tài khoản để lưu 12 tờ lịch và các tệp bạn tải lên.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link href={"/dang-nhap?next=" + encodeURIComponent(nextPath)} className="btn btn-brand">
                  Đăng nhập
                </Link>
                <Link href="/dang-ky" className="btn btn-outline">
                  Tạo tài khoản mới
                </Link>
              </div>
            </div>
          ) : (
            <NewProjectForm
              template={{
                id: template.id,
                slug: template.slug,
                name: template.name,
                coverUrl: template.coverUrl,
                basePrice: template.basePrice,
                productLine: template.productLine,
                season: template.season,
                style: template.style,
                badge: template.badge,
                accentColor: template.accentColor,
                paperColor: template.paperColor,
                layout: template.layout,
                orientation: template.orientation,
                showLunar: template.showLunar,
              }}
            />
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
