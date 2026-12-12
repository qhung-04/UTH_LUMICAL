import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { passwordSchema } from "@/lib/password";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu mới"),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.newPassword !== value.confirmPassword) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["confirmPassword"], message: "Mật khẩu xác nhận không khớp" });
    }
  });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const valid = await verifyPassword(body.currentPassword, user.password);

    if (!valid) return fail("Mật khẩu hiện tại không đúng", 422);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        password: await hashPassword(body.newPassword),
        sessionVersion: { increment: 1 },
      },
      select: { id: true, email: true, name: true, role: true, sessionVersion: true },
    });

    await createSession(updated);

    return ok({ message: "Đã đổi mật khẩu thành công." });
  } catch (error) {
    return handleError(error);
  }
}
