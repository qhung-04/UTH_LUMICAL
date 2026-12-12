export type MailchimpErrorCode =
  | "configuration"
  | "invalid_email"
  | "member_exists"
  | "network"
  | "rate_limited"
  | "upstream";

export class MailchimpSubscriptionError extends Error {
  constructor(
    public readonly code: MailchimpErrorCode,
    public readonly retryAfter?: string,
  ) {
    super(code);
    this.name = "MailchimpSubscriptionError";
  }
}

type MailchimpProblem = {
  title?: string;
};

function configuration() {
  const apiKey = process.env.MAILCHIMP_API_KEY?.trim();
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID?.trim();
  const serverPrefix = process.env.MAILCHIMP_SERVER_PREFIX?.trim().toLowerCase();

  if (!apiKey || !audienceId || !serverPrefix) {
    throw new MailchimpSubscriptionError("configuration");
  }
  if (!/^[a-z]{2}\d+$/i.test(serverPrefix) || !/^[a-z0-9_-]+$/i.test(audienceId)) {
    throw new MailchimpSubscriptionError("configuration");
  }

  return { apiKey, audienceId, serverPrefix };
}

async function problemDetails(response: Response): Promise<MailchimpProblem> {
  try {
    const value: unknown = await response.json();
    if (value && typeof value === "object") return value as MailchimpProblem;
  } catch {
    return {};
  }
  return {};
}

export async function subscribeToMailchimp(email: string) {
  const { apiKey, audienceId, serverPrefix } = configuration();
  const endpoint =
    "https://" +
    serverPrefix +
    ".api.mailchimp.com/3.0/lists/" +
    encodeURIComponent(audienceId) +
    "/members";

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: "Basic " + Buffer.from("lumical:" + apiKey).toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email, status: "pending" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new MailchimpSubscriptionError("network");
  }

  if (response.ok) return { status: "pending" as const };

  const problem = await problemDetails(response);
  if (response.status === 400 && problem.title === "Member Exists") {
    throw new MailchimpSubscriptionError("member_exists");
  }
  if (response.status === 400) {
    throw new MailchimpSubscriptionError("invalid_email");
  }
  if (response.status === 429) {
    throw new MailchimpSubscriptionError("rate_limited", response.headers.get("retry-after") ?? undefined);
  }
  if (response.status === 401 || response.status === 403 || response.status === 404) {
    throw new MailchimpSubscriptionError("configuration");
  }
  throw new MailchimpSubscriptionError("upstream");
}
