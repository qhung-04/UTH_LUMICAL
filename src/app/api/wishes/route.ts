import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { avatarFallback } from "@/lib/utils";

const createSchema = z.object({
  token: z.string().min(1),
  name: z.string().trim().min(2, "Vui lòng nhập tên của bạn"),
  relation: z.string().trim().optional().or(z.literal("")),
  avatarUrl: z.string().trim().optional().or(z.literal("")),
  message: z.string().trim().min(5, "Lời chúc cần ít nhất 5 ký tự").max(600, "Lời chúc tối đa 600 ký tự"),
  mediaUrl: z.string().trim().optional().or(z.literal("")),
  mediaType: z.enum(["NONE", "AUDIO", "VIDEO"]).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["APPROVED", "PENDING", "REJECTED"]),
});

export async function POST(request: Request) {
  try {
    const body = createSchema.parse(await request.json());
    const project = await prisma.calendarProject.findUnique({ where: { contributeToken: body.token } });
    if (!project) return fail("Liên kết đóng góp không tồn tại", 404);
    if (!project.contributeOpen) return fail("Chủ bộ lịch đã đóng cổng nhận lời chúc", 403);

    const count = await prisma.wish.count({ where: { projectId: project.id } });
    if (count >= 50) return fail("Bộ lịch này đã nhận đủ 50 lời chúc", 409);

    const wish = await prisma.wish.create({
      data: {
        projectId: project.id,
        name: body.name,
        relation: body.relation || null,
        avatarUrl: body.avatarUrl || avatarFallback(body.name),
        message: body.message,
        mediaUrl: body.mediaUrl || null,
        mediaType: body.mediaType || "NONE",
        month: body.month ?? null,
        status: "PENDING",
      },
    });

    return ok({ id: wish.id, name: wish.name, avatarUrl: wish.avatarUrl });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = updateSchema.parse(await request.json());

    const wish = await prisma.wish.findUnique({ where: { id: body.id }, include: { project: true } });
    if (!wish) return fail("Không tìm thấy lời chúc", 404);
    if (wish.project.userId !== user.id && user.role !== "ADMIN") return fail("Bạn không có quyền duyệt lời chúc này", 403);

    const updated = await prisma.wish.update({ where: { id: body.id }, data: { status: body.status } });

    if (user.role === "ADMIN" && wish.project.userId !== user.id) {
      const action = body.status === "APPROVED" ? "cho hiển thị lại" : body.status === "REJECTED" ? "ẩn" : "chuyển về chờ hiển thị";
      await prisma.notification.create({
        data: {
          userId: wish.project.userId,
          projectId: wish.projectId,
          title: "Quản trị viên vừa " + action + " một lời chúc",
          body:
            "Lời chúc của " +
            wish.name +
            " trong bộ lịch “" +
            wish.project.title +
            "” đã được quản trị viên " +
            action +
            ". Bạn xem lại trong tab Lời chúc của Studio.",
        },
      });
    }

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return fail("Thiếu mã lời chúc", 422);

    const wish = await prisma.wish.findUnique({ where: { id }, include: { project: true } });
    if (!wish) return fail("Không tìm thấy lời chúc", 404);
    if (wish.project.userId !== user.id && user.role !== "ADMIN") return fail("Bạn không có quyền xóa lời chúc này", 403);

    await prisma.wish.delete({ where: { id } });

    if (user.role === "ADMIN" && wish.project.userId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: wish.project.userId,
          projectId: wish.projectId,
          title: "Quản trị viên vừa xóa một lời chúc",
          body:
            "Lời chúc của " +
            wish.name +
            " trong bộ lịch “" +
            wish.project.title +
            "” đã bị quản trị viên gỡ vì vi phạm quy định nội dung. Bạn có thể mời người đó gửi lại lời chúc khác.",
        },
      });
    }

    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
