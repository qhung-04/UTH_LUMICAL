import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ArViewer } from "@/components/ar/ArViewer";
import type { ArView } from "@/components/ar/ArTypes";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const project = await prisma.calendarProject.findUnique({ where: { shareToken: token } });
  if (!project) return { title: "Không tìm thấy bộ lịch" };
  return {
    title: "Quét AR · " + project.title,
    description: "Khung ảnh kỹ thuật số của bộ lịch: video kỷ niệm, ngày đặc biệt, quẻ Tarot mỗi ngày và video recap 12 tháng.",
  };
}

export default async function ScanPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ view?: string; m?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);

  const project = await prisma.calendarProject.findUnique({
    where: { shareToken: token },
    include: {
      template: true,
      months: { orderBy: { month: "asc" } },
      specialDates: true,
    },
  });

  if (!project) notFound();

  const monthMap = new Map(project.months.map((month) => [month.month, month]));
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = monthMap.get(index + 1);
    return {
      month: index + 1,
      imageUrl: month?.imageUrl ?? null,
      videoUrl: month?.videoUrl ?? null,
      audioUrl: month?.audioUrl ?? null,
      caption: month?.caption ?? null,
      wishText: month?.wishText ?? null,
      spotifyUrl: month?.spotifyUrl ?? null,
    };
  });

  const initialView: ArView = query.view === "tarot" || query.view === "recap" ? query.view : "month";
  const requestedMonth = Number(query.m);
  const initialMonth = requestedMonth >= 1 && requestedMonth <= 12 ? requestedMonth : null;

  return (
    <ArViewer
      project={{
        title: project.title,
        year: project.year,
        recipientName: project.recipientName,
        coverMessage: project.coverMessage,
        shareToken: project.shareToken,
        templateName: project.template.name,
        accentColor: project.accentColor ?? project.template.accentColor,
        paperColor: project.paperColor ?? project.template.paperColor,
        recapMusicUrl: project.recapMusicUrl,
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
      initialView={initialView}
      initialMonth={initialMonth}
    />
  );
}
