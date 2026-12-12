import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { StudioEditor } from "@/components/StudioEditor";

export const metadata: Metadata = { title: "Studio thiết kế" };

export default async function StudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect("/dang-nhap?next=/custom-calendar/" + id);

  const project = await prisma.calendarProject.findUnique({
    where: { id },
    include: {
      template: true,
      months: { orderBy: { month: "asc" } },
      specialDates: true,
    },
  });

  if (!project) notFound();
  if (project.userId !== user.id && user.role !== "ADMIN") notFound();

  const monthMap = new Map(project.months.map((month) => [month.month, month]));
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = monthMap.get(index + 1);
    return {
      month: index + 1,
      imageUrl: month?.imageUrl ?? null,
      imageUrl2: month?.imageUrl2 ?? null,
      imageUrl3: month?.imageUrl3 ?? null,
      imageUrl4: month?.imageUrl4 ?? null,
      videoUrl: month?.videoUrl ?? null,
      videoHasAudio: month?.videoHasAudio ?? false,
      audioUrl: month?.audioUrl ?? null,
      spotifyUrl: month?.spotifyUrl ?? null,
    };
  });

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3200";
  const protocol = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  const origin = protocol + "://" + host;

  return (
    <>
      <SiteHeader user={{ id: user.id, name: user.name, role: user.role }} />
      <main className="pb-24">
        <StudioEditor
          origin={origin}
          project={{
            id: project.id,
            title: project.title,
            year: project.year,
            status: project.status,
            shareToken: project.shareToken,
            templateName: project.template.name,
            accentColor: project.accentColor ?? project.template.accentColor,
            paperColor: project.paperColor ?? project.template.paperColor,
            layout: project.layout ?? project.template.layout,
            orientation: project.template.orientation,
            showLunar: project.showLunar,
            woodBase: project.woodBase,
            fontFamily: project.fontFamily,
            numeralStyle: project.numeralStyle,
            accentColor2: project.accentColor2,
          }}
          months={months}
          specialDates={project.specialDates.map((date) => ({
            id: date.id,
            month: date.month,
            day: date.day,
            title: date.title,
            note: date.note,
            photoUrl: date.photoUrl,
            audioUrl: date.audioUrl,
            unlockAt: date.unlockAt ? date.unlockAt.toISOString() : null,
            icon: date.icon,
          }))}
        />
      </main>
    </>
  );
}
