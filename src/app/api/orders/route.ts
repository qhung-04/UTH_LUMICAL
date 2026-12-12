import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { SHIPPING_FEE } from "@/lib/constants";
import { VN_PHONE, orderCode, woodExtra } from "@/lib/utils";

const schema = z.object({
  projectId: z.string().min(1),
  quantity: z.coerce.number().int().min(1, "Số lượng tối thiểu là 1").max(500),
  woodBase: z.enum(["OAK", "PINE", "WALNUT", "NONE"]),
  receiverName: z.string().trim().min(2, "Vui lòng nhập tên người nhận"),
  receiverPhone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .refine((value) => VN_PHONE.test(value), "Số điện thoại phải đủ 10 số và đúng đầu số nhà mạng Việt Nam"),
  address: z.string().trim().min(8, "Địa chỉ quá ngắn"),
  note: z.string().trim().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());

    const project = await prisma.calendarProject.findUnique({
      where: { id: body.projectId },
      include: { template: true, months: true },
    });
    if (!project) return fail("Không tìm thấy bộ lịch này", 404);
    if (project.userId !== user.id) return fail("Bạn không có quyền đặt bộ lịch này", 403);

    const filledMonths = project.months.filter((month) => month.imageUrl).length;
    if (filledMonths === 0) return fail("Hãy tải lên ít nhất một ảnh trước khi đặt in", 422);

    const unitPrice = project.template.basePrice + woodExtra(body.woodBase);
    const discount = body.quantity >= 50 ? unitPrice * body.quantity * 0.12 : body.quantity >= 20 ? unitPrice * body.quantity * 0.08 : 0;
    const total = Math.round(unitPrice * body.quantity + SHIPPING_FEE - discount);

    const order = await prisma.order.create({
      data: {
        code: orderCode(),
        userId: user.id,
        projectId: project.id,
        templateId: project.templateId,
        quantity: body.quantity,
        woodBase: body.woodBase,
        unitPrice,
        shippingFee: SHIPPING_FEE,
        discount: Math.round(discount),
        total,
        receiverName: body.receiverName,
        receiverPhone: body.receiverPhone,
        address: body.address,
        note: body.note || null,
        events: { create: { status: "PLACED", note: "Đơn hàng được tạo từ trang thanh toán." } },
      },
    });

    await prisma.calendarProject.update({
      where: { id: project.id },
      data: { status: "ORDERED", woodBase: body.woodBase },
    });

    return ok({ id: order.id, code: order.code, total: order.total });
  } catch (error) {
    return handleError(error);
  }
}
