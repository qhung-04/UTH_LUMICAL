import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import type { PrismaClient } from "@prisma/client";

const mutableEnv = process.env as Record<string, string | undefined>;
const testDatabaseUrl = mutableEnv.PHASE4_TEST_DATABASE_URL;
const testDatabaseMatch = testDatabaseUrl?.match(/^file:\.\.\/\.phase4-test-db\/([A-Za-z0-9_-]+\.db)$/);
if (!testDatabaseMatch) {
  throw new Error("PHASE4_TEST_DATABASE_URL must target source/.phase4-test-db");
}
const testDatabasePath = resolve(process.cwd(), ".phase4-test-db", testDatabaseMatch[1]);
if (!existsSync(testDatabasePath)) {
  throw new Error("The schema-initialized password-reset test database does not exist");
}
mutableEnv.DATABASE_URL = `file:${testDatabasePath.replace(/\\/g, "/")}`;
mutableEnv.NODE_ENV = "test";
mutableEnv.AUTH_SECRET = "phase4-test-auth-secret-at-least-32-characters";
mutableEnv.AUTH_TRUSTED_IP_HEADER = "x-real-ip";
mutableEnv.RESEND_API_KEY = "re_phase4_test_api_key";
mutableEnv.MAIL_FROM_ADDRESS = "noreply@example.com";
mutableEnv.MAIL_FROM_NAME = "LumiCal";
mutableEnv.NEXT_PUBLIC_SITE_URL = "http://localhost:3200";

const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;
let prisma: PrismaClient;
let forgotPassword: typeof import("../src/app/api/auth/forgot-password/route").POST;
let resetPassword: typeof import("../src/app/api/auth/reset-password/route").POST;
let MAX_AUTH_RATE_LIMIT_ENTRIES: number;
let authRateLimitKey: typeof import("../src/lib/authRateLimit").authRateLimitKey;
let authRateLimitRetryAfter: typeof import("../src/lib/authRateLimit").authRateLimitRetryAfter;
let trustedAuthClientAddress: typeof import("../src/lib/authRateLimit").trustedAuthClientAddress;
let hashResetToken: typeof import("../src/lib/passwordReset").hashResetToken;
let issuePasswordResetToken: typeof import("../src/lib/passwordReset").issuePasswordResetToken;
let assertPasswordResetEmailConfigured: typeof import("../src/lib/resend").assertPasswordResetEmailConfigured;

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  ({ POST: forgotPassword } = await import("../src/app/api/auth/forgot-password/route"));
  ({ POST: resetPassword } = await import("../src/app/api/auth/reset-password/route"));
  ({
    MAX_AUTH_RATE_LIMIT_ENTRIES,
    authRateLimitKey,
    authRateLimitRetryAfter,
    trustedAuthClientAddress,
  } = await import("../src/lib/authRateLimit"));
  ({ hashResetToken, issuePasswordResetToken } = await import("../src/lib/passwordReset"));
  ({ assertPasswordResetEmailConfigured } = await import("../src/lib/resend"));
});

after(async () => {
  globalThis.fetch = originalFetch;
  console.error = originalConsoleError;
  await prisma.$disconnect();
});

function forgotRequest(body: string | Record<string, unknown>, ip: string, contentType = "application/json") {
  return new Request("http://localhost/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": contentType, "X-Real-IP": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function resetRequest(body: string | Record<string, unknown>, ip: string, contentType = "application/json") {
  return new Request("http://localhost/api/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": contentType, "X-Real-IP": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function createUser(email: string, password = "original-password") {
  return prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(password, 10),
      name: "Phase 4 Test",
    },
  });
}

type SentEmail = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html: string;
};

function installSuccessfulResendMock(sent: SentEmail[]) {
  globalThis.fetch = (async (input, init) => {
    assert.equal(String(input), "https://api.resend.com/emails");
    assert.equal(init?.method, "POST");
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer re_phase4_test_api_key");
    assert.match(new Headers(init?.headers).get("Idempotency-Key") ?? "", /^password-reset\//);
    sent.push(JSON.parse(String(init?.body)) as SentEmail);
    return new Response(JSON.stringify({ id: "email-id" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
}

function rawTokenFromEmail(email: SentEmail) {
  const resetLine = email.text.split("\n").find((line) => line.startsWith("http"));
  assert.ok(resetLine);
  const fragment = new URLSearchParams(new URL(resetLine).hash.slice(1));
  const token = fragment.get("token");
  assert.ok(token);
  return token;
}

test("auth limiter hashes identities, validates a trusted single-value IP and fails closed at capacity", () => {
  assert.notEqual(authRateLimitKey("email", "person@example.com"), "person@example.com");
  assert.equal(
    trustedAuthClientAddress(
      new Request("http://localhost", { headers: { "x-real-ip": "198.51.100.10" } }),
      "x-real-ip",
    ),
    "198.51.100.10",
  );
  assert.equal(
    trustedAuthClientAddress(
      new Request("http://localhost", { headers: { "x-forwarded-for": "198.51.100.10" } }),
      "x-forwarded-for",
    ),
    null,
  );

  const fullStore = new Map<string, { count: number; resetAt: number }>();
  const now = 1_000_000;
  for (let index = 0; index < MAX_AUTH_RATE_LIMIT_ENTRIES; index += 1) {
    fullStore.set("key:" + index, { count: 1, resetAt: now + 60_000 });
  }
  assert.equal(authRateLimitRetryAfter(fullStore, "new-key", 1, 60_000, now), 60);
  assert.equal(fullStore.size, MAX_AUTH_RATE_LIMIT_ENTRIES);
  assert.equal(fullStore.has("new-key"), false);
});

test("forgot endpoint validates content type, JSON, email and exact fields before provider use", async () => {
  let providerCalls = 0;
  globalThis.fetch = (async () => {
    providerCalls += 1;
    return new Response(null, { status: 200 });
  }) as typeof fetch;

  assert.equal((await forgotPassword(forgotRequest({}, "198.51.100.1", "text/plain"))).status, 415);
  assert.equal((await forgotPassword(forgotRequest("{", "198.51.100.2"))).status, 400);
  assert.equal((await forgotPassword(forgotRequest({ email: "invalid" }, "198.51.100.3"))).status, 422);
  assert.equal(
    (await forgotPassword(forgotRequest({ email: "a@example.com", extra: true }, "198.51.100.4"))).status,
    422,
  );
  assert.equal(
    (
      await forgotPassword(
        forgotRequest({ email: "a@example.com", padding: "x".repeat(3_000) }, "198.51.100.5"),
      )
    ).status,
    413,
  );
  assert.equal(providerCalls, 0);
});

test("forgot endpoint masks account existence and sends only a hashed one-time token", async () => {
  const user = await createUser("existing@example.com");
  const sent: SentEmail[] = [];
  installSuccessfulResendMock(sent);

  const existing = await forgotPassword(forgotRequest({ email: " Existing@Example.com " }, "198.51.100.11"));
  const missing = await forgotPassword(forgotRequest({ email: "missing@example.com" }, "198.51.100.12"));
  assert.equal(existing.status, 202);
  assert.equal(missing.status, 202);
  assert.deepEqual(await existing.json(), await missing.json());
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].to, [user.email]);
  assert.equal(sent[0].from, "LumiCal <noreply@example.com>");
  assert.equal(sent[0].subject, "Đặt lại mật khẩu LumiCal");
  assert.match(sent[0].text, /30 phút/);
  assert.doesNotMatch(sent[0].html, /tracking|pixel/i);

  const rawToken = rawTokenFromEmail(sent[0]);
  assert.equal(rawToken.length, 43);
  const stored = await prisma.passwordResetToken.findFirstOrThrow({ where: { userId: user.id } });
  assert.equal(stored.tokenHash, hashResetToken(rawToken));
  assert.notEqual(stored.tokenHash, rawToken);
  assert.ok(stored.expiresAt.getTime() - stored.createdAt.getTime() >= 29 * 60 * 1_000);
  assert.ok(stored.expiresAt.getTime() - stored.createdAt.getTime() <= 31 * 60 * 1_000);

  await forgotPassword(forgotRequest({ email: user.email }, "198.51.100.13"));
  const remaining = await prisma.passwordResetToken.findMany({ where: { userId: user.id } });
  assert.equal(remaining.length, 1);
  assert.notEqual(remaining[0].id, stored.id);
});

test("provider failure revokes the new token and logs only a sanitized category", async () => {
  const user = await createUser("provider-failure@example.com");
  let outgoingBody = "";
  globalThis.fetch = (async (_input, init) => {
    outgoingBody = String(init?.body);
    return new Response(JSON.stringify({ private: "provider diagnostic" }), { status: 500 });
  }) as typeof fetch;
  const logged: string[] = [];
  console.error = (...values: unknown[]) => logged.push(values.map(String).join(" "));

  const response = await forgotPassword(forgotRequest({ email: user.email }, "198.51.100.20"));
  console.error = originalConsoleError;
  assert.equal(response.status, 202);
  assert.equal(await prisma.passwordResetToken.count({ where: { userId: user.id } }), 0);
  const sentPayload = JSON.parse(outgoingBody) as SentEmail;
  const rawToken = rawTokenFromEmail(sentPayload);
  assert.equal(logged.some((line) => line.includes(rawToken)), false);
  assert.equal(logged.some((line) => line.includes("provider diagnostic")), false);
  assert.equal(logged.some((line) => line.includes("re_phase4_test_api_key")), false);
});

test("missing Resend configuration fails identically before account-dependent work", async () => {
  const previousKey = mutableEnv.RESEND_API_KEY;
  delete mutableEnv.RESEND_API_KEY;
  console.error = () => undefined;
  try {
    const existing = await forgotPassword(
      forgotRequest({ email: "existing@example.com" }, "198.51.100.21"),
    );
    const missing = await forgotPassword(
      forgotRequest({ email: "config-missing@example.com" }, "198.51.100.22"),
    );
    assert.equal(existing.status, 503);
    assert.equal(missing.status, 503);
    assert.deepEqual(await existing.json(), await missing.json());
  } finally {
    mutableEnv.RESEND_API_KEY = previousKey;
    console.error = originalConsoleError;
  }
});

test("Resend production configuration requires HTTPS", () => {
  const previousNodeEnv = mutableEnv.NODE_ENV;
  const previousSite = mutableEnv.NEXT_PUBLIC_SITE_URL;
  mutableEnv.NODE_ENV = "production";
  mutableEnv.NEXT_PUBLIC_SITE_URL = "http://example.com";
  try {
    assert.throws(() => assertPasswordResetEmailConfigured());
  } finally {
    mutableEnv.NODE_ENV = previousNodeEnv;
    mutableEnv.NEXT_PUBLIC_SITE_URL = previousSite;
  }
});

test("forgot endpoint enforces IP and email limits with Retry-After", async () => {
  installSuccessfulResendMock([]);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await forgotPassword(
      forgotRequest({ email: `ip-limit-${attempt}@example.com` }, "203.0.113.100"),
    );
    assert.equal(response.status, 202);
  }
  const ipLimited = await forgotPassword(
    forgotRequest({ email: "ip-limit-blocked@example.com" }, "203.0.113.100"),
  );
  assert.equal(ipLimited.status, 429);
  assert.ok(Number(ipLimited.headers.get("Retry-After")) > 0);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await forgotPassword(
      forgotRequest({ email: "email-limit@example.com" }, `203.0.113.${110 + attempt}`),
    );
    assert.equal(response.status, 202);
  }
  const emailLimited = await forgotPassword(
    forgotRequest({ email: "email-limit@example.com" }, "203.0.113.120"),
  );
  assert.equal(emailLimited.status, 429);
});

test("reset endpoint rejects malformed input and enforces the shared 8-128 password policy", async () => {
  const token = "a".repeat(43);
  assert.equal((await resetPassword(resetRequest({}, "198.51.100.30", "text/plain"))).status, 415);
  assert.equal((await resetPassword(resetRequest("{", "198.51.100.31"))).status, 400);
  assert.equal(
    (
      await resetPassword(
        resetRequest({ token, password: "short", confirmPassword: "short" }, "198.51.100.32"),
      )
    ).status,
    422,
  );
  assert.equal(
    (
      await resetPassword(
        resetRequest({ token, password: "x".repeat(129), confirmPassword: "x".repeat(129) }, "198.51.100.33"),
      )
    ).status,
    422,
  );
  assert.equal(
    (
      await resetPassword(
        resetRequest({ token, password: "new-password", confirmPassword: "different" }, "198.51.100.34"),
      )
    ).status,
    422,
  );
  assert.equal(
    (
      await resetPassword(
        resetRequest(
          { token, password: "new-password", confirmPassword: "new-password", unexpected: true },
          "198.51.100.35",
        ),
      )
    ).status,
    422,
  );
});

test("valid reset succeeds once, stores bcrypt, increments sessionVersion and masks invalid states", async () => {
  const user = await createUser("reset-success@example.com");
  const issued = await issuePasswordResetToken(user.id);
  const logs: string[] = [];
  console.error = (...values: unknown[]) => logs.push(values.map(String).join(" "));

  const success = await resetPassword(
    resetRequest(
      { token: issued.rawToken, password: "new-secure-password", confirmPassword: "new-secure-password" },
      "198.51.100.40",
    ),
  );
  console.error = originalConsoleError;
  assert.equal(success.status, 200);
  const updated = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  assert.equal(updated.sessionVersion, 1);
  assert.notEqual(updated.password, "new-secure-password");
  assert.equal(await bcrypt.compare("new-secure-password", updated.password), true);
  assert.equal(logs.some((line) => line.includes(issued.rawToken)), false);
  assert.equal(logs.some((line) => line.includes("new-secure-password")), false);

  const replay = await resetPassword(
    resetRequest(
      { token: issued.rawToken, password: "another-password", confirmPassword: "another-password" },
      "198.51.100.41",
    ),
  );

  const expiredRaw = "b".repeat(43);
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashResetToken(expiredRaw),
      expiresAt: new Date(Date.now() - 1_000),
    },
  });
  const expired = await resetPassword(
    resetRequest(
      { token: expiredRaw, password: "another-password", confirmPassword: "another-password" },
      "198.51.100.42",
    ),
  );
  const unknown = await resetPassword(
    resetRequest(
      { token: "c".repeat(43), password: "another-password", confirmPassword: "another-password" },
      "198.51.100.43",
    ),
  );
  assert.equal(replay.status, 400);
  assert.equal(expired.status, 400);
  assert.equal(unknown.status, 400);
  const replayBody = await replay.json();
  const expiredBody = await expired.json();
  const unknownBody = await unknown.json();
  assert.deepEqual(replayBody, expiredBody);
  assert.deepEqual(expiredBody, unknownBody);
});

test("only one concurrent reset replay can succeed", async () => {
  const user = await createUser("reset-concurrent@example.com");
  const issued = await issuePasswordResetToken(user.id);
  const body = {
    token: issued.rawToken,
    password: "concurrent-password",
    confirmPassword: "concurrent-password",
  };
  const responses = await Promise.all([
    resetPassword(resetRequest(body, "198.51.100.50")),
    resetPassword(resetRequest(body, "198.51.100.51")),
  ]);
  assert.equal(responses.filter((response) => response.status === 200).length, 1);
  assert.equal(responses.filter((response) => response.status !== 200).length, 1);
  const updated = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  assert.equal(updated.sessionVersion, 1);
});

test("reset endpoint limits repeated attempts by IP and token digest", async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await resetPassword(
      resetRequest(
        { token: "d".repeat(43), password: "valid-password", confirmPassword: "valid-password" },
        `203.0.113.${130 + attempt}`,
      ),
    );
    assert.equal(response.status, 400);
  }
  const tokenLimited = await resetPassword(
    resetRequest(
      { token: "d".repeat(43), password: "valid-password", confirmPassword: "valid-password" },
      "203.0.113.140",
    ),
  );
  assert.equal(tokenLimited.status, 429);
  assert.ok(Number(tokenLimited.headers.get("Retry-After")) > 0);
});
