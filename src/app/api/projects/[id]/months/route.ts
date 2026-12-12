import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  imageUrl: z.string().trim().nullable().optional(),
  imageUrl2: z.string().trim().nullable().optional(),
  imageUrl3: z.string().trim().nullable().optional(),
  imageUrl4: z.string().trim().nullable().optional(),
  videoUrl: z.string().trim().nullable().optional(),
  audioUrl: z.string().trim().nullable().optional(),
  targetUrl: z.string().trim().nullable().optional(),
  caption: z.string().trim().nullable().optional(),
  wishText: z.string().trim().nullable().optional(),
  spotifyUrl: z.string().trim().nullable().optional(),
  unlockAt: z.string().trim().nullable().optional(),
  videoHasAudio: z.boolean().optional(),
});

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const project = await prisma.calendarProject.findUnique({ where: { id } });
    if (!project) return fail("Không tìm thấy bộ lịch này", 404);
    if (project.userId !== user.id && user.role !== "ADMIN") return fail("Bạn không có quyền sửa bộ lịch này", 403);

    const { month, unlockAt, ...rest } = schema.parse(await request.json());

    const data = {
      ...rest,
      unlockAt: unlockAt ? new Date(unlockAt) : unlockAt === null ? null : undefined,
    };

    const updated = await prisma.monthPage.upsert({
      where: { projectId_month: { projectId: id, month } },
      update: data,
      create: { projectId: id, month, ...data },
    });

    await prisma.calendarProject.update({ where: { id }, data: { updatedAt: new Date() } });

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
