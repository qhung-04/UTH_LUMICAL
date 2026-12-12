import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { readBoundedAuthJson } from "@/lib/authRequest";
import {
  authRateLimitKey,
  authRateLimitRetryAfter,
  authRateLimits,
  cleanExpiredAuthRateLimits,
  trustedAuthClientAddress,
} from "@/lib/authRateLimit";
import { passwordSchema } from "@/lib/password";
import { consumePasswordResetToken } from "@/lib/passwordReset";

export const runtime = "nodejs";

const FIFTEEN_MINUTES = 15 * 60 * 1_000;
const INVALID_TOKEN_MESSAGE = "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.";
const schema = z
  .object({
    token: z.string().regex(/^[A-Za-z0-9_-]{43}$/, "INVALID_TOKEN"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu mới"),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Mật khẩu xác nhận không khớp",
      });
    }
  });

function json(body: Record<string, unknown>, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) },
  });
}

function invalidToken() {
  return json({ success: false, message: INVALID_TOKEN_MESSAGE }, 400);
}

function limited(retryAfter: number) {
  return json(
    { success: false, message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau." },
    429,
    { "Retry-After": String(retryAfter) },
  );
}

export async function POST(request: Request) {
  const parsedBody = await readBoundedAuthJson(request, 4_096);
  if (!parsedBody.ok) {
    return json({ success: false, message: parsedBody.message }, parsedBody.status);
  }

  const parsed = schema.safeParse(parsedBody.value);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    if (first?.path[0] === "token" || first?.message === "INVALID_TOKEN") return invalidToken();
    return json({ success: false, message: first?.message ?? "Dữ liệu không hợp lệ." }, 422);
  }

  cleanExpiredAuthRateLimits(authRateLimits);
  const trustedHeader = process.env.AUTH_TRUSTED_IP_HEADER?.trim().toLowerCase();
  const address = trustedAuthClientAddress(request, trustedHeader) ?? "anonymous";
  const addressRetry = authRateLimitRetryAfter(
    authRateLimits,
    authRateLimitKey("reset-ip", address),
    10,
    FIFTEEN_MINUTES,
  );
  if (addressRetry !== null) return limited(addressRetry);

  const tokenRetry = authRateLimitRetryAfter(
    authRateLimits,
    authRateLimitKey("reset-token", parsed.data.token),
    5,
    FIFTEEN_MINUTES,
  );
  if (tokenRetry !== null) return limited(tokenRetry);

  const passwordHash = await hashPassword(parsed.data.password);
  const consumed = await consumePasswordResetToken(parsed.data.token, passwordHash);
  if (!consumed) return invalidToken();

  return json(
    { success: true, data: { message: "Đã đặt lại mật khẩu. Vui lòng đăng nhập lại." } },
    200,
  );
}
