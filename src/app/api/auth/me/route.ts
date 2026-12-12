import { currentUser, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fail, handleError, ok } from "@/lib/api";
import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Họ tên phải có ít nhất 2 ký tự")
  .max(80, "Họ tên quá dài")
  .regex(/[\p{L}]/u, "Họ tên phải có chữ, không được toàn số")
  .refine((value) => !/^\d+$/.test(value.replace(/\s/g, "")), "Họ tên không hợp lệ");

const phoneSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z
    .union([
      z.literal(""),
      z
        .string()
        .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 số và bắt đầu bằng 0")
        .refine((value) => !/^(\d)\1{9}$/.test(value), "Số điện thoại không hợp lệ"),
    ])
    .optional(),
);

const profileSchema = z
  .object({
    name: nameSchema.optional(),
    phone: phoneSchema,
  })
  .strict()
  .refine((value) => value.name !== undefined || value.phone !== undefined, {
    message: "Không có thông tin cần cập nhật",
  });

export async function GET() {
  const user = await currentUser();
  if (!user) return ok(null);
  return ok({ id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl });
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = profileSchema.parse(await request.json());
    const data = {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.phone !== undefined ? { phone: body.phone || null } : {}),
    };
    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true, avatarUrl: true },
    });

    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
