import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  email: z.string().trim().email("Email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user) return fail("Email hoặc mật khẩu không đúng", 401);
    if (user.isBlocked) return fail("Tài khoản của bạn đã bị khóa", 403);

    const valid = await verifyPassword(body.password, user.password);
    if (!valid) return fail("Email hoặc mật khẩu không đúng", 401);

    await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });
    return ok({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    return handleError(error);
  }
}
