export type ResendErrorCode = "configuration" | "network" | "rate_limited" | "provider";

if (typeof window !== "undefined") throw new Error("SERVER_ONLY_MODULE");

export class ResendEmailError extends Error {
  constructor(public readonly code: ResendErrorCode) {
    super(code);
    this.name = "ResendEmailError";
  }
}

type PasswordResetEmail = {
  to: string;
  rawToken: string;
  tokenRecordId: string;
};

type ResendConfiguration = {
  apiKey: string;
  from: string;
  siteUrl: URL;
};

const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function configuration(): ResendConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress = process.env.MAIL_FROM_ADDRESS?.trim();
  const fromName = process.env.MAIL_FROM_NAME?.trim();
  const siteValue = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (
    !apiKey ||
    apiKey.length < 10 ||
    !apiKey.startsWith("re_") ||
    !fromAddress ||
    !EMAIL_PATTERN.test(fromAddress) ||
    !fromName ||
    fromName.length > 100 ||
    /[\r\n<>]/.test(fromName) ||
    !siteValue
  ) {
    throw new ResendEmailError("configuration");
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(siteValue);
  } catch {
    throw new ResendEmailError("configuration");
  }

  const allowedProtocol =
    siteUrl.protocol === "https:" ||
    (process.env.NODE_ENV !== "production" && siteUrl.protocol === "http:");
  if (
    !allowedProtocol ||
    siteUrl.username ||
    siteUrl.password ||
    siteUrl.search ||
    siteUrl.hash ||
    (siteUrl.pathname !== "/" && siteUrl.pathname !== "")
  ) {
    throw new ResendEmailError("configuration");
  }

  return { apiKey, from: `${fromName} <${fromAddress}>`, siteUrl };
}

export function assertPasswordResetEmailConfigured() {
  configuration();
}

export async function sendPasswordResetEmail({ to, rawToken, tokenRecordId }: PasswordResetEmail) {
  const { apiKey, from, siteUrl } = configuration();
  if (!EMAIL_PATTERN.test(to)) throw new ResendEmailError("provider");

  const resetUrl = new URL("/dat-lai-mat-khau", siteUrl);
  resetUrl.hash = new URLSearchParams({ token: rawToken }).toString();
  const resetHref = resetUrl.toString();
  const subject = "Đặt lại mật khẩu LumiCal";
  const text = [
    "Bạn vừa yêu cầu đặt lại mật khẩu LumiCal.",
    "",
    "Mở liên kết sau để đặt mật khẩu mới:",
    resetHref,
    "",
    "Liên kết chỉ dùng được một lần và sẽ hết hạn sau 30 phút.",
    "Nếu bạn không yêu cầu thao tác này, bạn có thể bỏ qua email.",
  ].join("\n");
  const html = [
    '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#202020">',
    "<h1>Đặt lại mật khẩu LumiCal</h1>",
    "<p>Bạn vừa yêu cầu đặt lại mật khẩu LumiCal.</p>",
    `<p><a href="${resetHref}">Đặt mật khẩu mới</a></p>`,
    "<p>Liên kết chỉ dùng được một lần và sẽ hết hạn sau 30 phút.</p>",
    "<p>Nếu bạn không yêu cầu thao tác này, bạn có thể bỏ qua email.</p>",
    "</div>",
  ].join("");

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `password-reset/${tokenRecordId}`,
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ResendEmailError("network");
  }

  if (response.ok) return;
  if (response.status === 401 || response.status === 403) {
    throw new ResendEmailError("configuration");
  }
  if (response.status === 429) throw new ResendEmailError("rate_limited");
  throw new ResendEmailError("provider");
}
