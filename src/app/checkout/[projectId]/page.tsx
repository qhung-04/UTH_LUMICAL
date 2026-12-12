import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CheckoutFlow } from "@/components/CheckoutFlow";
import { DesignSteps } from "@/components/DesignSteps";
import { productLineLabel } from "@/lib/utils";
import { getBankConfig } from "@/lib/payment";

export const metadata: Metadata = { title: "Xem trước 3D và thanh toán" };

export default async function CheckoutPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=/checkout/" + projectId);

  const project = await prisma.calendarProject.findUnique({
    where: { id: projectId },
    include: { template: true, months: { orderBy: { month: "asc" } }, specialDates: true },
  });

  if (!project) notFound();
  if (project.userId !== user.id && user.role !== "ADMIN") notFound();

  const monthMap = new Map(project.months.map((month) => [month.month, month]));
  const monthSheets = Array.from({ length: 12 }, (_, index) => {
    const month = monthMap.get(index + 1);
    return {
      month: index + 1,
      imageUrl: month?.imageUrl ?? null,
      caption: month?.caption ?? null,
      kind: "month" as const,
    };
  });
  const months = [
    { month: 0, imageUrl: null, caption: project.title, kind: "front" as const, title: project.shareToken },
    ...monthSheets,
    {
      month: 13,
      imageUrl: null,
      caption: project.title,
      kind: "back" as const,
      title: project.shareToken,
      images: monthSheets.map((sheet) => sheet.imageUrl),
    },
  ];

  const highlightMap: Record<number, number[]> = {};
  project.specialDates.forEach((date) => {
    highlightMap[date.month] = [...(highlightMap[date.month] ?? []), date.day];
  });

  return (
    <>
      <SiteHeader user={{ id: user.id, name: user.name, role: user.role }} />

      <main className="pb-24">
        <div className="container-x pt-8">
          <Link
            href={ "/custom-calendar/" + project.id}
            className="inline-flex items-center gap-2 spec text-muted hover:text-ink"
          >
            <ArrowLeft size={13} />
            Quay lại Studio
          </Link>
        </div>

        <section className="container-x pt-6">
          <DesignSteps current={5} />
        </section>

        <section className="container-x py-8">
          <p className="eyebrow">Duyệt bản in và thanh toán</p>
          <h1 className="mt-4 text-xl md:text-2xl">{project.title}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">
            Xoay lật 360 độ bìa trước, 12 tháng và bìa sau để xem bố cục thật của{" "}
            {productLineLabel(project.template.productLine).toLowerCase()}. Duyệt xong thì nhập địa chỉ và quét mã
            VietQR để thanh toán.
          </p>
        </section>

        <section className="container-x pb-10">
          <CheckoutFlow
            project={{
              id: project.id,
              title: project.title,
              year: project.year,
              templateName: project.template.name,
              accentColor: project.accentColor ?? project.template.accentColor,
              paperColor: project.paperColor ?? project.template.paperColor,
              showLunar: project.showLunar,
              fontFamily: project.fontFamily,
              numeralStyle: project.numeralStyle,
              accentColor2: project.accentColor2,
              shareToken: project.shareToken,
              productLine: project.template.productLine,
              basePrice: project.template.basePrice,
              woodBase: project.woodBase,
            }}
            months={months}
            highlightMap={highlightMap}
            buyer={{ name: user.name, phone: user.phone }}
            bank={getBankConfig()}
          />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
