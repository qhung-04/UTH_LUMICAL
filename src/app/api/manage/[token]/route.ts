import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, handleError, ok } from "@/lib/api";

const verifySchema = z.object({ pin: z.string().trim().min(4, "Mã PIN phải có ít nhất 4 số") });

const updateSchema = z.object({
  pin: z.string().trim().min(4),
  month: z.coerce.number().int().min(1).max(12),
  videoUrl: z.string().trim().nullable().optional(),
  audioUrl: z.string().trim().nullable().optional(),
  wishText: z.string().trim().nullable().optional(),
  caption: z.string().trim().nullable().optional(),
  spotifyUrl: z.string().trim().nullable().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = verifySchema.parse(await request.json());

    const project = await prisma.calendarProject.findUnique({
      where: { manageToken: token },
      include: { months: { orderBy: { month: "asc" } }, template: true },
    });
    if (!project) return fail("Liên kết quản lý không tồn tại", 404);
    if (project.managePin !== body.pin) return fail("Mã PIN không đúng", 401);

    return ok({
      id: project.id,
      title: project.title,
      year: project.year,
      templateName: project.template.name,
      shareToken: project.shareToken,
      months: project.months.map((month) => ({
        month: month.month,
        imageUrl: month.imageUrl,
        videoUrl: month.videoUrl,
        audioUrl: month.audioUrl,
        caption: month.caption,
        wishText: month.wishText,
        spotifyUrl: month.spotifyUrl,
      })),
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = updateSchema.parse(await request.json());

    const project = await prisma.calendarProject.findUnique({ where: { manageToken: token } });
    if (!project) return fail("Liên kết quản lý không tồn tại", 404);
    if (project.managePin !== body.pin) return fail("Mã PIN không đúng", 401);

    const { pin, month, ...rest } = body;
    const updated = await prisma.monthPage.upsert({
      where: { projectId_month: { projectId: project.id, month } },
      update: rest,
      create: { projectId: project.id, month, ...rest },
    });

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
