import { expect, test, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const DATABASE_URL = process.env.DATABASE_URL ?? "";
const ISOLATED_DATABASE = /phase-d-validation\.db(?:$|[?#])/i.test(DATABASE_URL);
test.skip(!ISOLATED_DATABASE, "Mutating Phase D browser tests require phase-d-validation.db");

const prisma = new PrismaClient();
const password = "PhaseD!validation-password";
const origin = new URL(process.env.BASE_URL ?? "http://localhost:3200").origin;
const suffix = randomUUID();
const credentials = {
  first: { email: `phase-d-first-${suffix}@example.test`, name: "Phase D First" },
  second: { email: `phase-d-second-${suffix}@example.test`, name: "Phase D Second" },
  blocked: { email: `phase-d-blocked-${suffix}@example.test`, name: "Phase D Blocked" },
  limited: { email: `phase-d-limited-${suffix}@example.test`, name: "Phase D Limited" },
};

let postId = "";
let publishedSlug = "";
let unpublishedSlug = "";
let firstUserId = "";
let secondUserId = "";
let blockedUserId = "";
let limitedUserId = "";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  test.skip(!ISOLATED_DATABASE, "Mutating Phase D browser tests require phase-d-validation.db");
  const passwordHash = await bcrypt.hash(password, 4);
  const [first, second, blocked, limited] = await Promise.all(
    Object.values(credentials).map((user) => prisma.user.create({
      data: { ...user, email: user.email.toLowerCase(), password: passwordHash },
      select: { id: true },
    })),
  );
  firstUserId = first.id;
  secondUserId = second.id;
  blockedUserId = blocked.id;
  limitedUserId = limited.id;

  publishedSlug = `phase-d-like-${suffix}`;
  unpublishedSlug = `phase-d-private-${suffix}`;
  const published = await prisma.post.create({
    data: {
      slug: publishedSlug,
      title: "Phase D Like Validation Article",
      excerpt: "A temporary article for validating authenticated likes in an isolated database.",
      content: "Temporary article content for Phase D tests.",
      isPublished: true,
    },
    select: { id: true },
  });
  postId = published.id;
  await prisma.post.create({
    data: {
      slug: unpublishedSlug,
      title: "Unpublished Phase D article",
      excerpt: "This temporary article is not public.",
      content: "Unpublished test content.",
      isPublished: false,
    },
  });
});

test.afterAll(async () => {
  if (postId) await prisma.post.deleteMany({ where: { id: postId } });
  if (publishedSlug || unpublishedSlug) {
    await prisma.post.deleteMany({ where: { slug: { in: [publishedSlug, unpublishedSlug].filter(Boolean) } } });
  }
  const userIds = [firstUserId, secondUserId, blockedUserId, limitedUserId].filter(Boolean);
  if (userIds.length) await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

test.beforeEach(async () => {
  if (postId) await prisma.postLike.deleteMany({ where: { postId } });
});

async function login(page: Page, user: { email: string }) {
  const response = await page.request.post("/api/auth/login", { data: { email: user.email, password } });
  expect(response.status()).toBe(200);
}

async function likeRequest(page: Page, method: "GET" | "PUT" | "DELETE" | "POST", slug = publishedSlug, headers: Record<string, string> = {}, data?: string) {
  return page.request.fetch(`/api/blog/posts/${encodeURIComponent(slug)}/like`, {
    method,
    headers: { ...(method === "PUT" || method === "DELETE" ? { Origin: origin } : {}), ...headers },
    ...(data === undefined ? {} : { data }),
  });
}

test("public GET exposes only count and viewer state; anonymous and invalid mutations are rejected", async ({ page }) => {
  const publicResponse = await likeRequest(page, "GET");
  expect(publicResponse.status()).toBe(200);
  const publicBody = await publicResponse.json();
  expect(publicBody).toEqual({ success: true, data: { likeCount: 0, liked: false } });
  expect(JSON.stringify(publicBody)).not.toMatch(/userId|email|name|createdAt|postId/i);

  expect((await likeRequest(page, "PUT")).status()).toBe(401);
  expect((await likeRequest(page, "POST")).status()).toBe(405);
  expect((await likeRequest(page, "GET", `missing-${suffix}`)).status()).toBe(404);
  expect((await likeRequest(page, "GET", unpublishedSlug)).status()).toBe(404);

  await login(page, credentials.first);
  expect((await likeRequest(page, "PUT", unpublishedSlug)).status()).toBe(404);
  expect((await likeRequest(page, "PUT", `missing-${suffix}`)).status()).toBe(404);
  expect((await likeRequest(page, "PUT", publishedSlug, { Origin: "https://attacker.example" })).status()).toBe(403);
  expect((await likeRequest(page, "PUT", publishedSlug, {}, JSON.stringify({ userId: secondUserId }))).status()).toBe(413);
});

test("authenticated like is idempotent, concurrent requests create one row, and unlike is self-only", async ({ page, browser }) => {
  await login(page, credentials.first);
  const one = await likeRequest(page, "PUT");
  expect(one.status()).toBe(200);
  expect(await one.json()).toEqual({ success: true, data: { likeCount: 1, liked: true } });

  const repeated = await likeRequest(page, "PUT");
  expect((await repeated.json()).data).toEqual({ likeCount: 1, liked: true });
  const concurrent = await Promise.all(Array.from({ length: 6 }, () => likeRequest(page, "PUT")));
  expect(concurrent.every((response) => response.status() === 200)).toBe(true);
  expect(await prisma.postLike.count({ where: { postId } })).toBe(1);

  await prisma.postLike.create({ data: { postId, userId: secondUserId } });
  const unlike = await likeRequest(page, "DELETE");
  expect((await unlike.json()).data).toEqual({ likeCount: 1, liked: false });
  const repeatedUnlike = await likeRequest(page, "DELETE");
  expect((await repeatedUnlike.json()).data).toEqual({ likeCount: 1, liked: false });
  expect(await prisma.postLike.count({ where: { postId } })).toBe(1);

  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();
  await login(secondPage, credentials.second);
  expect((await (await likeRequest(secondPage, "GET")).json()).data).toEqual({ likeCount: 1, liked: true });
  await secondContext.close();
});

test("blocked accounts cannot mutate; limits are per account and ignore spoofed X-Forwarded-For", async ({ page }) => {
  await login(page, credentials.blocked);
  await prisma.user.update({ where: { id: blockedUserId }, data: { isBlocked: true } });
  try {
    expect((await likeRequest(page, "PUT")).status()).toBe(401);
    expect(await prisma.postLike.count({ where: { postId, userId: blockedUserId } })).toBe(0);
  } finally {
    await prisma.user.update({ where: { id: blockedUserId }, data: { isBlocked: false } });
  }

  await login(page, credentials.limited);
  for (let index = 0; index < 20; index += 1) {
    const response = await likeRequest(page, index % 2 ? "DELETE" : "PUT", publishedSlug, {
      "X-Forwarded-For": `198.51.100.${index + 1}`,
    });
    expect(response.status()).toBe(200);
  }
  const limited = await likeRequest(page, "PUT", publishedSlug, { "X-Forwarded-For": "203.0.113.250" });
  expect(limited.status()).toBe(429);
  expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0);
});

test("SSR and mobile UI show localized accessible state, login return path, and rollback safely", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || /hydration|server rendered|did not match/i.test(message.text())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/blog/${publishedSlug}`);

  const like = page.getByRole("button", { name: /Thích bài viết, 0 lượt thích/ });
  await expect(like).toBeVisible();
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await like.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/dang-nhap\\?next=%2Fblog%2F${publishedSlug}$`));

  await login(page, credentials.first);
  await page.goto(`/blog/${publishedSlug}`);
  const authedLike = page.getByRole("button", { name: /Thích bài viết, 0 lượt thích/ });
  await expect(authedLike).toHaveAttribute("aria-pressed", "false");
  await page.route(`**/api/blog/posts/${publishedSlug}/like`, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ success: true, data: { likeCount: -1, liked: true } }),
  }));
  await authedLike.click();
  await expect(authedLike).toHaveAttribute("aria-pressed", "false");
  await expect(authedLike).toContainText("0");
  await expect(page.getByRole("status").filter({ hasText: /Chưa thể cập nhật lượt thích/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test("successful authenticated interaction reconciles to DB truth and keeps Share available", async ({ page }) => {
  await login(page, credentials.first);
  await page.goto(`/blog/${publishedSlug}`);
  const like = page.getByRole("button", { name: /Thích bài viết, 0 lượt thích/ });
  const mutationResponse = page.waitForResponse((response) =>
    response.url().includes(`/api/blog/posts/${publishedSlug}/like`) && response.request().method() === "PUT",
  );
  await like.click();
  const response = await mutationResponse;
  expect(response.status()).toBe(200);
  expect((await response.json()).data).toEqual({ likeCount: 1, liked: true });
  const liked = page.getByRole("button", { name: /Bỏ thích bài viết, 1 lượt thích/ });
  await expect(liked).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
  expect(await prisma.postLike.count({ where: { postId, userId: firstUserId } })).toBe(1);
});
