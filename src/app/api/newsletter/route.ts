import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { MailchimpSubscriptionError, subscribeToMailchimp } from "@/lib/mailchimp";
import {
  cleanExpiredRateLimits,
  rateLimitRetryAfter,
  trustedProxyAddress,
  type RateLimitEntry,
} from "@/lib/newsletterRateLimit";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 2_048;
const TEN_MINUTES = 10 * 60 * 1_000;
const ONE_HOUR = 60 * 60 * 1_000;

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  website: z.string().max(200).optional().default(""),
});

const globalForNewsletter = globalThis as unknown as {
  newsletterRateLimits?: Map<string, RateLimitEntry>;
};
const rateLimits = globalForNewsletter.newsletterRateLimits ?? new Map<string, RateLimitEntry>();
globalForNewsletter.newsletterRateLimits = rateLimits;
const TRUSTED_IP_HEADER = process.env.NEWSLETTER_TRUSTED_IP_HEADER?.trim().toLowerCase();

function json(body: Record<string, unknown>, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) },
  });
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function clientAddress(request: Request) {
  return trustedProxyAddress(request, TRUSTED_IP_HEADER);
}

async function readLimitedBody(request: Request) {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let raw = "";
  let size = 0;
  let exceeded = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return raw + decoder.decode();

      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        exceeded = true;
        return null;
      }
      raw += decoder.decode(value, { stream: true });
    }
  } finally {
    if (exceeded) {
      try {
        await reader.cancel();
      } catch {
        // The size limit has already been enforced; cancellation is best effort.
      }
    }
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.split(";", 1)[0].trim() !== "application/json") {
    return json({ success: false, message: "Yêu cầu không hợp lệ." }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ success: false, message: "Yêu cầu không hợp lệ." }, 413);
  }

  let raw: string | null;
  try {
    raw = await readLimitedBody(request);
  } catch {
    return json({ success: false, message: "Không thể đọc yêu cầu." }, 400);
  }
  if (raw === null) {
    return json({ success: false, message: "Yêu cầu không hợp lệ." }, 413);
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return json({ success: false, message: "Dữ liệu không hợp lệ." }, 400);
  }

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return json({ success: false, message: "Vui lòng nhập địa chỉ email hợp lệ." }, 422);
  }

  if (parsed.data.website) {
    return json(
      { success: true, data: { message: "Vui lòng kiểm tra hộp thư để xác nhận đăng ký." } },
      202,
    );
  }

  cleanExpiredRateLimits(rateLimits);
  const address = clientAddress(request);
  const addressKey = address ? "ip:" + digest(address) : "ip:anonymous";
  const addressRetryAfter = rateLimitRetryAfter(rateLimits, addressKey, 8, TEN_MINUTES);
  if (addressRetryAfter !== null) {
    return json(
      { success: false, message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau." },
      429,
      { "Retry-After": String(addressRetryAfter) },
    );
  }

  const emailRetryAfter = rateLimitRetryAfter(
    rateLimits,
    "email:" + digest(parsed.data.email),
    3,
    ONE_HOUR,
  );
  if (emailRetryAfter !== null) {
    return json(
      { success: false, message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau." },
      429,
      { "Retry-After": String(emailRetryAfter) },
    );
  }

  try {
    await subscribeToMailchimp(parsed.data.email);
    return json(
      { success: true, data: { message: "Vui lòng kiểm tra hộp thư để xác nhận đăng ký." } },
      202,
    );
  } catch (error) {
    if (!(error instanceof MailchimpSubscriptionError)) {
      console.error("[newsletter] Unexpected subscription failure");
      return json({ success: false, message: "Chưa thể đăng ký lúc này. Vui lòng thử lại sau." }, 503);
    }

    if (error.code === "member_exists") {
      return json(
        { success: true, data: { message: "Vui lòng kiểm tra hộp thư để xác nhận đăng ký." } },
        202,
      );
    }
    if (error.code === "invalid_email") {
      return json({ success: false, message: "Mailchimp không thể xác nhận địa chỉ email này." }, 422);
    }
    if (error.code === "rate_limited") {
      const retryAfter = error.retryAfter && /^\d+$/.test(error.retryAfter) ? error.retryAfter : "60";
      return json(
        { success: false, message: "Dịch vụ đang bận. Vui lòng thử lại sau." },
        429,
        { "Retry-After": retryAfter },
      );
    }
    if (error.code === "configuration") {
      console.error("[newsletter] Mailchimp configuration is missing or invalid");
      return json({ success: false, message: "Bản tin chưa được cấu hình. Vui lòng thử lại sau." }, 503);
    }

    console.error("[newsletter] Mailchimp request failed with category:", error.code);
    return json({ success: false, message: "Chưa thể đăng ký lúc này. Vui lòng thử lại sau." }, 503);
  }
}
