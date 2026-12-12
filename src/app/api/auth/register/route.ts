import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { passwordSchema } from "@/lib/password";

const DISPOSABLE_DOMAINS = [
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "trashmail.com",
  "fakeinbox.com",
  "sharklasers.com",
  "getnada.com",
];

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Họ tên phải có ít nhất 2 ký tự")
    .regex(/[\p{L}]/u, "Họ tên phải có chữ, không được toàn số")
    .refine((value) => !/^\d+$/.test(value.replace(/\s/g, "")), "Họ tên không hợp lệ"),
  email: z
    .string()
    .trim()
    .email("Email không hợp lệ")
    .refine(
      (value) => !DISPOSABLE_DOMAINS.includes(value.toLowerCase().split("@")[1] ?? ""),
      "Vui lòng dùng email thật, không dùng email tạm.",
    ),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 số và bắt đầu bằng 0")
    .refine((value) => !/^(\d)\1{9}$/.test(value), "Số điện thoại không hợp lệ")
    .optional()
    .or(z.literal("")),
  password: passwordSchema,
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) return fail("Email này đã được đăng ký", 409);

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        phone: body.phone || null,
        password: await hashPassword(body.password),
        avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=" + encodeURIComponent(body.email),
      },
    });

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
