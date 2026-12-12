import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_RATE_LIMIT_ENTRIES,
  cleanExpiredRateLimits,
  rateLimitRetryAfter,
  trustedProxyAddress,
  type RateLimitEntry,
} from "../src/lib/newsletterRateLimit";
import { handleError } from "../src/lib/api";

function requestWithHeaders(headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/newsletter", { headers });
}

test("client IP accepts only a configured single-value header and validates it", () => {
  assert.equal(
    trustedProxyAddress(requestWithHeaders({ "x-forwarded-for": "198.51.100.10" })),
    null,
  );
  assert.equal(
    trustedProxyAddress(requestWithHeaders({ "x-forwarded-for": "198.51.100.10" }), "x-forwarded-for"),
    null,
  );
  assert.equal(
    trustedProxyAddress(
      requestWithHeaders({ "x-real-ip": "198.51.100.10, 198.51.100.11" }),
      "x-real-ip",
    ),
    null,
  );
  assert.equal(trustedProxyAddress(requestWithHeaders({ "x-real-ip": "not-an-ip" }), "x-real-ip"), null);
  assert.equal(trustedProxyAddress(requestWithHeaders(), "x-real-ip"), null);
  assert.equal(
    trustedProxyAddress(requestWithHeaders({ "x-real-ip": "2001:db8::10" }), "x-real-ip"),
    "2001:db8::10",
  );
});

test("rate limiter enforces the configured IP/email thresholds and retry time", () => {
  const store = new Map<string, RateLimitEntry>();
  const startedAt = 1_000_000;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    assert.equal(rateLimitRetryAfter(store, "ip:test", 8, 600_000, startedAt), null);
  }
  assert.equal(rateLimitRetryAfter(store, "ip:test", 8, 600_000, startedAt + 1_000), 599);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    assert.equal(rateLimitRetryAfter(store, "email:test", 3, 3_600_000, startedAt), null);
  }
  assert.equal(rateLimitRetryAfter(store, "email:test", 3, 3_600_000, startedAt + 1_000), 3_599);
});

test("expired entries are pruned while active entries survive", () => {
  const store = new Map<string, RateLimitEntry>([
    ["expired", { count: 1, resetAt: 100 }],
    ["active", { count: 2, resetAt: 2_000 }],
  ]);

  assert.equal(cleanExpiredRateLimits(store, 1_000), 0);
  assert.equal(store.has("expired"), true);

  for (let index = 0; index < 1_000; index += 1) {
    store.set("entry:" + index, { count: 1, resetAt: 2_000 });
  }
  assert.equal(cleanExpiredRateLimits(store, 1_000), 1);
  assert.equal(store.has("expired"), false);
  assert.equal(store.get("active")?.count, 2);
});

test("a full limiter fails closed without clearing active state", () => {
  const store = new Map<string, RateLimitEntry>();
  const now = 1_000_000;
  for (let index = 0; index < MAX_RATE_LIMIT_ENTRIES; index += 1) {
    store.set("active:" + index, { count: 1, resetAt: now + 600_000 });
  }
  const protectedEntry = store.get("active:0");

  const retryAfter = rateLimitRetryAfter(store, "new-key", 1, 600_000, now);
  assert.equal(store.size, MAX_RATE_LIMIT_ENTRIES);
  assert.equal(store.has("new-key"), false);
  assert.equal(store.get("active:0"), protectedEntry);
  assert.equal(retryAfter, 600);
});

test("generic API errors do not expose internal messages", async () => {
  const response = handleError(new Error("database password or provider detail"));
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Đã xảy ra lỗi. Vui lòng thử lại sau.",
  });
});

test("production sessions fail closed without a strong AUTH_SECRET", async () => {
  const mutableEnv = process.env as Record<string, string | undefined>;
  const previousNodeEnv = mutableEnv.NODE_ENV;
  const previousAuthSecret = mutableEnv.AUTH_SECRET;
  mutableEnv.NODE_ENV = "production";
  delete mutableEnv.AUTH_SECRET;

  try {
    const { createSession } = await import("../src/lib/auth");
    // Importing Prisma can reload .env; clear the key again before testing the fail-closed branch.
    delete mutableEnv.AUTH_SECRET;
    await assert.rejects(
      () =>
        createSession({
          id: "user",
          email: "user@example.com",
          name: "User",
          role: "CUSTOMER",
          sessionVersion: 0,
        }),
      (error: unknown) => error instanceof Error && error.message === "AUTH_SECRET_MISSING",
    );
  } finally {
    if (previousNodeEnv === undefined) delete mutableEnv.NODE_ENV;
    else mutableEnv.NODE_ENV = previousNodeEnv;
    if (previousAuthSecret === undefined) delete mutableEnv.AUTH_SECRET;
    else mutableEnv.AUTH_SECRET = previousAuthSecret;
  }
});

let postPromise: Promise<(request: Request) => Promise<Response>> | undefined;

async function newsletterPost() {
  if (!postPromise) {
    process.env.NEWSLETTER_TRUSTED_IP_HEADER = "x-real-ip";
    process.env.MAILCHIMP_API_KEY = "test-api-key";
    process.env.MAILCHIMP_AUDIENCE_ID = "test-audience";
    process.env.MAILCHIMP_SERVER_PREFIX = "us1";
    postPromise = import("../src/app/api/newsletter/route").then((module) => module.POST);
  }
  return postPromise;
}

function newsletterRequest(body: string | Record<string, unknown>, ip = "198.51.100.50", extraHeaders = {}) {
  return new Request("http://localhost/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Real-IP": ip, ...extraHeaders },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function withFetch<T>(handler: typeof fetch, callback: () => Promise<T>) {
  const previous = globalThis.fetch;
  globalThis.fetch = handler;
  try {
    return await callback();
  } finally {
    globalThis.fetch = previous;
  }
}

test("newsletter rejects invalid content type, malformed JSON, oversized body and honeypot without Mailchimp", async () => {
  const POST = await newsletterPost();
  let calls = 0;
  const fetchStub = (async () => {
    calls += 1;
    return new Response(null, { status: 200 });
  }) as typeof fetch;

  await withFetch(fetchStub, async () => {
    const contentType = await POST(
      newsletterRequest("{}", "198.51.100.51", { "Content-Type": "text/plain" }),
    );
    assert.equal(contentType.status, 415);

    const malformed = await POST(newsletterRequest("{", "198.51.100.52"));
    assert.equal(malformed.status, 400);

    const oversized = await POST(
      newsletterRequest({ email: "valid@example.com", website: "x".repeat(2_048) }, "198.51.100.53"),
    );
    assert.equal(oversized.status, 413);

    const honeypot = await POST(
      newsletterRequest({ email: "valid@example.com", website: "bot-filled" }, "198.51.100.54"),
    );
    assert.equal(honeypot.status, 202);
  });
  assert.equal(calls, 0);
});

test("newsletter masks member existence and provider failures", async () => {
  const POST = await newsletterPost();
  const memberExists = await withFetch(
    (async () =>
      new Response(JSON.stringify({ title: "Member Exists", detail: "sensitive" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch,
    async () => POST(newsletterRequest({ email: "exists@example.com" }, "198.51.100.55")),
  );
  assert.equal(memberExists.status, 202);
  assert.deepEqual(await memberExists.json(), {
    success: true,
    data: { message: "Vui lòng kiểm tra hộp thư để xác nhận đăng ký." },
  });

  const providerFailure = await withFetch(
    (async () =>
      new Response(JSON.stringify({ detail: "database password" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch,
    async () => POST(newsletterRequest({ email: "failure@example.com" }, "198.51.100.56")),
  );
  assert.equal(providerFailure.status, 503);
  assert.equal((await providerFailure.json()).message, "Chưa thể đăng ký lúc này. Vui lòng thử lại sau.");
});

test("newsletter preserves provider retry-after and does not leak network or timeout errors", async () => {
  const POST = await newsletterPost();
  const limited = await withFetch(
    (async () => new Response("", { status: 429, headers: { "Retry-After": "42" } })) as typeof fetch,
    async () => POST(newsletterRequest({ email: "limited@example.com" }, "198.51.100.57")),
  );
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "42");

  const networkFailure = await withFetch(
    (async () => {
      throw new Error("private socket detail");
    }) as typeof fetch,
    async () => POST(newsletterRequest({ email: "network@example.com" }, "198.51.100.58")),
  );
  assert.equal(networkFailure.status, 503);
  assert.equal((await networkFailure.json()).message, "Chưa thể đăng ký lúc này. Vui lòng thử lại sau.");

  const timeoutFailure = await withFetch(
    (async () => {
      throw new DOMException("The operation timed out", "TimeoutError");
    }) as typeof fetch,
    async () => POST(newsletterRequest({ email: "timeout@example.com" }, "198.51.100.59")),
  );
  assert.equal(timeoutFailure.status, 503);
  assert.equal((await timeoutFailure.json()).message, "Chưa thể đăng ký lúc này. Vui lòng thử lại sau.");
});

test("newsletter admits a valid address and blocks repeated requests before Mailchimp", async () => {
  const POST = await newsletterPost();
  let calls = 0;
  const fetchStub = (async () => {
    calls += 1;
    return new Response("{}", { status: 200 });
  }) as typeof fetch;

  await withFetch(fetchStub, async () => {
    const accepted = await POST(newsletterRequest({ email: "new@example.com" }, "203.0.113.200"));
    assert.equal(accepted.status, 202);

    for (let index = 0; index < 8; index += 1) {
      const response = await POST(
        newsletterRequest({ email: "unique-" + index + "@example.com" }, "203.0.113.201"),
      );
      assert.equal(response.status, 202);
    }

    const before = calls;
    const blocked = await POST(
      newsletterRequest({ email: "blocked@example.com" }, "203.0.113.201"),
    );
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get("Retry-After"), "600");
    assert.equal(calls, before);
  });
});
