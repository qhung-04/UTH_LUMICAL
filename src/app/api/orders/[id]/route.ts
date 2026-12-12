import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  status: z.enum(["PLACED", "CONFIRMED", "IN_PRODUCTION", "SHIPPING", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]).optional(),
  note: z.string().trim().optional().or(z.literal("")),
  markPaid: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return fail("Không tìm thấy đơn hàng", 404);

    const body = schema.parse(await request.json());
    const isOwner = order.userId === user.id;
    const isAdmin = user.role === "ADMIN";
    if (!isOwner && !isAdmin) return fail("Bạn không có quyền sửa đơn hàng này", 403);

    if (body.markPaid) {
      if (order.paymentStatus === "PAID") return ok(order);
      const updated = await prisma.order.update({
        where: { id },
        data: {
          paymentStatus: "PAID",
          paidAt: new Date(),
          status: order.status === "PLACED" ? "CONFIRMED" : order.status,
          events: { create: { status: "CONFIRMED", note: "Đã nhận thanh toán chuyển khoản VietQR." } },
        },
      });
      return ok(updated);
    }

    if (!isAdmin) return fail("Chỉ quản trị viên mới đổi được trạng thái đơn", 403);

    if (order.paymentStatus === "PAID" && body.paymentStatus === "UNPAID") {
      return fail("Đơn đã thanh toán, không thể chuyển về chưa thanh toán. Dùng Hoàn tiền nếu cần.", 409);
    }

    if (order.paymentStatus === "REFUNDED" && body.paymentStatus && body.paymentStatus !== "REFUNDED") {
      return fail("Đơn đã hoàn tiền nên không đổi lại được tình trạng thanh toán.", 409);
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
        ...(body.paymentStatus === "PAID" && !order.paidAt ? { paidAt: new Date() } : {}),
        ...(body.status
          ? { events: { create: { status: body.status, note: body.note || null } } }
          : {}),
      },
    });

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
