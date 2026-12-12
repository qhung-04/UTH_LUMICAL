import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readBoundedAuthJson } from "@/lib/authRequest";
import {
  authRateLimitKey,
  authRateLimitRetryAfter,
  authRateLimits,
  cleanExpiredAuthRateLimits,
  trustedAuthClientAddress,
} from "@/lib/authRateLimit";
import { issuePasswordResetToken, revokePasswordResetToken } from "@/lib/passwordReset";
import {
  assertPasswordResetEmailConfigured,
  ResendEmailError,
  sendPasswordResetEmail,
} from "@/lib/resend";

export const runtime = "nodejs";

const FIFTEEN_MINUTES = 15 * 60 * 1_000;
const ONE_HOUR = 60 * 60 * 1_000;
const GENERIC_MESSAGE =
  "Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu sẽ được gửi đến email.";
const schema = z
  .object({ email: z.string().trim().toLowerCase().max(254).email("Email không hợp lệ") })
  .strict();

function json(body: Record<string, unknown>, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) },
  });
}

function accepted() {
  return json({ success: true, data: { message: GENERIC_MESSAGE } }, 202);
}

function limited(retryAfter: number) {
  return json(
    { success: false, message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau." },
    429,
    { "Retry-After": String(retryAfter) },
  );
}

export async function POST(request: Request) {
  const parsedBody = await readBoundedAuthJson(request, 2_048);
  if (!parsedBody.ok) {
    return json({ success: false, message: parsedBody.message }, parsedBody.status);
  }

  const parsed = schema.safeParse(parsedBody.value);
  if (!parsed.success) {
    return json({ success: false, message: "Vui lòng nhập địa chỉ email hợp lệ." }, 422);
  }

  cleanExpiredAuthRateLimits(authRateLimits);
  const trustedHeader = process.env.AUTH_TRUSTED_IP_HEADER?.trim().toLowerCase();
  const address = trustedAuthClientAddress(request, trustedHeader) ?? "anonymous";
  const addressRetry = authRateLimitRetryAfter(
    authRateLimits,
    authRateLimitKey("forgot-ip", address),
    5,
    FIFTEEN_MINUTES,
  );
  if (addressRetry !== null) return limited(addressRetry);

  const emailRetry = authRateLimitRetryAfter(
    authRateLimits,
    authRateLimitKey("forgot-email", parsed.data.email),
    3,
    ONE_HOUR,
  );
  if (emailRetry !== null) return limited(emailRetry);

  try {
    assertPasswordResetEmailConfigured();
  } catch {
    console.error("[forgot-password] Transactional email configuration is unavailable");
    return json(
      { success: false, message: "Dịch vụ đặt lại mật khẩu tạm thời chưa sẵn sàng. Vui lòng thử lại sau." },
      503,
    );
  }

  let user: { id: string; email: string } | null;
  try {
    user = await prisma.user.findFirst({
      where: { email: parsed.data.email, isBlocked: false },
      select: { id: true, email: true },
    });
  } catch {
    console.error("[forgot-password] User lookup failed");
    return json(
      { success: false, message: "Dịch vụ đặt lại mật khẩu tạm thời chưa sẵn sàng. Vui lòng thử lại sau." },
      503,
    );
  }

  if (!user) return accepted();

  let tokenRecordId: string | null = null;
  try {
    const issued = await issuePasswordResetToken(user.id);
    tokenRecordId = issued.id;
    await sendPasswordResetEmail({
      to: user.email,
      rawToken: issued.rawToken,
      tokenRecordId: issued.id,
    });
  } catch (error) {
    if (tokenRecordId) {
      try {
        await revokePasswordResetToken(tokenRecordId);
      } catch {
        console.error("[forgot-password] Failed to revoke an undelivered reset token");
      }
    }
    const category = error instanceof ResendEmailError ? error.code : "internal";
    console.error("[forgot-password] Reset email was not accepted; category:", category);
  }

  return accepted();
}
