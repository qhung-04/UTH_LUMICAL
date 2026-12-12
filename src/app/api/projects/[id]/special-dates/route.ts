import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  day: z.coerce.number().int().min(1).max(31),
  title: z.string().trim().min(1, "Vui lòng nhập tên ngày kỷ niệm"),
  note: z.string().trim().nullable().optional(),
  photoUrl: z.string().trim().nullable().optional(),
  audioUrl: z.string().trim().nullable().optional(),
  unlockAt: z.string().trim().nullable().optional(),
  icon: z.enum(["heart", "cake", "star", "sparkles"]).optional(),
});

async function assertOwner(projectId: string, userId: string, role: string) {
  const project = await prisma.calendarProject.findUnique({ where: { id: projectId } });
  if (!project) return { error: fail("Không tìm thấy bộ lịch này", 404) };
  if (project.userId !== userId && role !== "ADMIN") return { error: fail("Bạn không có quyền sửa bộ lịch này", 403) };
  return { project };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const guard = await assertOwner(id, user.id, user.role);
    if (guard.error) return guard.error;

    const body = schema.parse(await request.json());
    const created = await prisma.specialDate.create({
      data: {
        projectId: id,
        month: body.month,
        day: body.day,
        title: body.title,
        note: body.note || null,
        photoUrl: body.photoUrl || null,
        audioUrl: body.audioUrl || null,
        unlockAt: body.unlockAt ? new Date(body.unlockAt) : null,
        icon: body.icon || "heart",
      },
    });
    return ok(created);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const guard = await assertOwner(id, user.id, user.role);
    if (guard.error) return guard.error;

    const url = new URL(request.url);
    const dateId = url.searchParams.get("dateId");
    if (!dateId) return fail("Thiếu mã ngày kỷ niệm cần xóa", 422);

    await prisma.specialDate.deleteMany({ where: { id: dateId, projectId: id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
