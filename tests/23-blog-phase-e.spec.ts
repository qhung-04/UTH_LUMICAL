import { expect, test, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const DATABASE_URL = process.env.DATABASE_URL ?? "";
const ISOLATED_DATABASE = /phase-e-validation\.db(?:$|[?#])/i.test(DATABASE_URL);
test.skip(!ISOLATED_DATABASE, "Mutating Phase E browser tests require phase-e-validation.db");

const prisma = new PrismaClient();
const password = "PhaseE!comment-validation";
const origin = new URL(process.env.BASE_URL ?? "http://localhost:3200").origin;
const suffix = randomUUID();
const users = {
  author: { email: `phase-e-author-${suffix}@example.test`, name: "Comment Author" },
  second: { email: `phase-e-second-${suffix}@example.test`, name: "Second Author" },
  blocked: { email: `phase-e-blocked-${suffix}@example.test`, name: "Blocked Author" },
  daily: { email: `phase-e-daily-${suffix}@example.test`, name: "Daily Quota Author" },
  ui: { email: `phase-e-ui-${suffix}@example.test`, name: "UI Comment Author" },
  burst: { email: `phase-e-burst-${suffix}@example.test`, name: "Burst Comment Author" },
};

let postId = "";
let publicSlug = "";
let privateSlug = "";
let authorId = "";
let secondId = "";
let blockedId = "";
let dailyId = "";
let uiId = "";
let burstId = "";
let seededApprovedIds: string[] = [];
let seededPendingId = "";
let seededRejectedId = "";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  test.skip(!ISOLATED_DATABASE, "Mutating Phase E browser tests require phase-e-validation.db");
  const hash = await bcrypt.hash(password, 4);
  const createdUsers = await Promise.all(Object.values(users).map((user) => prisma.user.create({
    data: { ...user, email: user.email.toLowerCase(), password: hash },
    select: { id: true },
  })));
  [authorId, secondId, blockedId, dailyId, uiId, burstId] = createdUsers.map((user) => user.id);

  publicSlug = `phase-e-comments-${suffix}`;
  privateSlug = `phase-e-private-${suffix}`;
  const published = await prisma.post.create({
    data: {
      slug: publicSlug,
      title: "Phase E Comment Validation Article",
      excerpt: "A temporary article for validating moderated plain-text comments safely.",
      content: "Temporary article content for validating moderated comments in Phase E.",
      isPublished: true,
    },
    select: { id: true },
  });
  postId = published.id;
  await prisma.post.create({
    data: {
      slug: privateSlug,
      title: "Unpublished Phase E article",
      excerpt: "A temporary article that is not public.",
      content: "Unpublished article content for comment visibility checks.",
      isPublished: false,
    },
  });

  const base = Date.now() - 60_000;
  for (let index = 0; index < 23; index += 1) {
    const createdAt = new Date(base - index * 1_000);
    const comment = await prisma.blogComment.create({
      data: { postId, userId: secondId, body: `Seed approved comment ${index + 1}`, status: "APPROVED", createdAt },
      select: { id: true },
    });
    seededApprovedIds.push(comment.id);
  }
  const pending = await prisma.blogComment.create({
    data: { postId, userId: secondId, body: "Seed pending comment private", status: "PENDING", createdAt: new Date(base - 30_000) },
    select: { id: true },
  });
  const rejected = await prisma.blogComment.create({
    data: { postId, userId: secondId, body: "Seed rejected comment private", status: "REJECTED", createdAt: new Date(base - 31_000) },
    select: { id: true },
  });
  seededPendingId = pending.id;
  seededRejectedId = rejected.id;

  for (let index = 0; index < 10; index += 1) {
    await prisma.blogComment.create({
      data: {
        postId,
        userId: dailyId,
        body: `Daily quota seed ${index}`,
        status: (["PENDING", "APPROVED", "REJECTED"] as const)[index % 3],
        createdAt: new Date(Date.now() - 60_000 - index * 1_000),
      },
    });
  }
});

test.afterAll(async () => {
  if (postId) await prisma.post.deleteMany({ where: { id: postId } });
  if (publicSlug || privateSlug) {
    await prisma.post.deleteMany({ where: { slug: { in: [publicSlug, privateSlug].filter(Boolean) } } });
  }
  const ids = [authorId, secondId, blockedId, dailyId, uiId, burstId].filter(Boolean);
  if (ids.length) await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

async function login(page: Page, email: string) {
  return page.request.post("/api/auth/login", { data: { email, password } });
}

async function submit(page: Page, body: unknown, slug = publicSlug, headers: Record<string, string> = {}) {
  return page.request.post(`/api/blog/posts/${encodeURIComponent(slug)}/comments`, {
    headers: { Origin: origin, ...headers },
    data: body,
  });
}

test("public comments contain only approved rows and tuple pagination survives deletion", async ({ page }) => {
  const first = await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=3`);
  expect(first.status()).toBe(200);
  const firstData = (await first.json()).data;
  expect(firstData.comments).toHaveLength(3);
  expect(firstData.comments[0].body).toBe("Seed approved comment 1");
  expect(JSON.stringify(firstData)).not.toMatch(/email|userId|role|isBlocked|moderationNote|moderatedBy|moderatedAt|postId|sessionVersion/i);
  expect(firstData.comments.some((comment: { body: string }) => /pending|rejected/i.test(comment.body))).toBe(false);

  const next = await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=3&cursor=${encodeURIComponent(firstData.nextCursor)}`);
  expect(next.status()).toBe(200);
  const nextData = (await next.json()).data;
  expect(nextData.comments).toHaveLength(3);
  expect(nextData.comments.some((comment: { id: string }) => firstData.comments.some((item: { id: string }) => item.id === comment.id))).toBe(false);

  await prisma.blogComment.delete({ where: { id: firstData.comments.at(-1).id } });
  const afterDeletedCursor = await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=3&cursor=${encodeURIComponent(firstData.nextCursor)}`);
  expect(afterDeletedCursor.status()).toBe(200);
  expect((await afterDeletedCursor.json()).data.comments.length).toBeGreaterThan(0);
  expect((await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=500`)).status()).toBe(200);
  expect((await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=bad`)).status()).toBe(400);
  expect((await page.request.get(`/api/blog/posts/${publicSlug}/comments?cursor=%%%`)).status()).toBe(400);
  expect((await page.request.get(`/api/blog/posts/missing-${suffix}/comments`)).status()).toBe(404);
  expect((await page.request.get(`/api/blog/posts/${privateSlug}/comments`)).status()).toBe(404);
});

test("comment submission is authenticated, exact-field, bounded, pending-only and durable-rate-limited", async ({ page }) => {
  const anonymous = await submit(page, { body: "Anonymous comment" });
  expect(anonymous.status()).toBe(401);

  expect((await login(page, users.blocked.email)).status()).toBe(200);
  await prisma.user.update({ where: { id: blockedId }, data: { isBlocked: true } });
  try {
    expect((await submit(page, { body: "Blocked comment" })).status()).toBe(401);
  } finally {
    await prisma.user.update({ where: { id: blockedId }, data: { isBlocked: false } });
  }

  await page.request.post("/api/auth/logout");
  expect((await login(page, users.author.email)).status()).toBe(200);
  expect((await submit(page, { body: "x" }, publicSlug, { "Content-Type": "text/plain" })).status()).toBe(415);
  expect((await page.request.post(`/api/blog/posts/${publicSlug}/comments`, {
    headers: { Origin: origin, "Content-Type": "application/json" },
    data: Buffer.from("{"),
  })).status()).toBe(400);
  expect((await submit(page, { body: "  \n\t " })).status()).toBe(422);
  expect((await submit(page, { body: "too long " + "x".repeat(1_000) })).status()).toBe(422);
  expect((await submit(page, { body: "unexpected fields are rejected", status: "APPROVED" })).status()).toBe(422);
  expect((await submit(page, { body: "missing origin" }, publicSlug, { Origin: "https://attacker.example" })).status()).toBe(403);
  expect((await submit(page, { body: "not public" }, privateSlug)).status()).toBe(404);

  const payload = "<script>window.commentXss = true</script>\n<a href=\"https://example.com\">plain text</a> https://example.com";
  const created = await submit(page, { body: payload });
  expect(created.status()).toBe(201);
  const createdBody = await created.json();
  expect(createdBody.data.status).toBe("PENDING");
  expect(createdBody.message).toMatch(/chờ duyệt/i);
  expect(JSON.stringify(createdBody)).not.toMatch(/userId|email|moderationNote|moderatedBy/i);
  const stored = await prisma.blogComment.findUniqueOrThrow({ where: { id: createdBody.data.id } });
  expect(stored.status).toBe("PENDING");
  expect(stored.body).toContain("<script>");

  const publicPage = await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=50`);
  expect(JSON.stringify(await publicPage.json())).not.toContain(createdBody.data.id);
  const own = await page.request.get(`/api/blog/posts/${publicSlug}/comments/mine`);
  expect((await own.json()).data.comments.some((comment: { id: string; status: string }) => comment.id === createdBody.data.id && comment.status === "PENDING")).toBe(true);
  expect((await submit(page, { body: "Second comment during cooldown" })).status()).toBe(429);

  await page.request.post("/api/auth/logout");
  expect((await login(page, users.burst.email)).status()).toBe(200);
  const burstResponses = await Promise.all(Array.from({ length: 5 }, (_, index) => submit(page, { body: `Concurrent burst comment ${index}` })));
  expect(burstResponses.filter((response) => response.status() === 201)).toHaveLength(1);
  expect(burstResponses.every((response) => response.status() === 201 || response.status() === 429)).toBe(true);

  await page.request.post("/api/auth/logout");
  expect((await login(page, users.daily.email)).status()).toBe(200);
  const daily = await submit(page, { body: "Daily quota must count every status" });
  expect(daily.status()).toBe(429);
  expect(daily.headers()["retry-after"]).toBeTruthy();
});

test("authors delete only their own comments; deletion is safe to repeat", async ({ page }) => {
  const ownComments = await Promise.all(["PENDING", "APPROVED", "REJECTED"].map((status) => prisma.blogComment.create({
    data: { postId, userId: authorId, body: `Author ${status} delete test`, status },
    select: { id: true },
  })));
  const other = await prisma.blogComment.create({
    data: { postId, userId: secondId, body: "Other user comment cannot be removed", status: "APPROVED" },
    select: { id: true },
  });
  expect((await login(page, users.author.email)).status()).toBe(200);
  const strangerDelete = await page.request.delete(`/api/blog/comments/${other.id}`, { headers: { Origin: origin } });
  expect(strangerDelete.status()).toBe(200);
  expect((await strangerDelete.json()).data.deleted).toBe(false);
  expect(await prisma.blogComment.count({ where: { id: other.id } })).toBe(1);

  for (const comment of ownComments) {
    const first = await page.request.delete(`/api/blog/comments/${comment.id}`, { headers: { Origin: origin } });
    expect(first.status()).toBe(200);
    expect((await first.json()).data.deleted).toBe(true);
    const repeated = await page.request.delete(`/api/blog/comments/${comment.id}`, { headers: { Origin: origin } });
    expect((await repeated.json()).data.deleted).toBe(false);
  }
  await page.request.post("/api/auth/logout");
  expect((await page.request.delete(`/api/blog/comments/${other.id}`, { headers: { Origin: origin } })).status()).toBe(401);
});

test("user delete dialog cancels safely, restores focus, and fits mobile themes", async ({ page }) => {
  const body = `Dialog cancel ${suffix}`;
  await prisma.blogComment.create({ data: { postId, userId: authorId, body, status: "PENDING" } });
  expect((await login(page, users.author.email)).status()).toBe(200);
  const deleteRequests: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "DELETE" && request.url().includes("/api/blog/comments/")) deleteRequests.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`/blog/${publicSlug}`);
  const item = page.getByRole("list", { name: "Bình luận của bạn" }).getByRole("listitem").filter({ hasText: body });
  const trigger = item.getByRole("button", { name: "Xóa bình luận" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Xóa bình luận?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Bình luận này sẽ bị xóa và không thể khôi phục.");
  await expect(dialog.getByRole("button", { name: "Hủy" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Xóa bình luận" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Hủy" })).toBeFocused();
  expect(deleteRequests).toHaveLength(0);

  for (const theme of ["light", "dark"]) {
    await page.locator("html").evaluate((element, nextTheme) => { element.dataset.theme = nextTheme; }, theme);
    const metrics = await dialog.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      const buttons = [...element.querySelectorAll("button")];
      const luminance = (color: string) => {
        const [red, green, blue] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((value) => {
          const channel = Number(value) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      };
      const contrast = (foreground: string, background: string) => {
        const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
        return (values[0] + 0.05) / (values[1] + 0.05);
      };
      const background = getComputedStyle(element).backgroundColor;
      return {
        fits: bounds.left >= 0 && bounds.right <= window.innerWidth && bounds.top >= 0 && bounds.bottom <= window.innerHeight,
        tappable: buttons.every((button) => button.getBoundingClientRect().height >= 44),
        titleContrast: contrast(getComputedStyle(element.querySelector("h3")!).color, background),
        bodyContrast: contrast(getComputedStyle(element.querySelector("p")!).color, background),
        buttonContrast: buttons.map((button) => contrast(getComputedStyle(button).color, getComputedStyle(button).backgroundColor)),
      };
    });
    expect(metrics.fits, `${theme} dialog fits mobile viewport`).toBe(true);
    expect(metrics.tappable, `${theme} dialog buttons are tappable`).toBe(true);
    expect(metrics.titleContrast, `${theme} title contrast`).toBeGreaterThanOrEqual(4.5);
    expect(metrics.bodyContrast, `${theme} description contrast`).toBeGreaterThanOrEqual(4.5);
    expect(metrics.buttonContrast.every((value) => value >= 4.5), `${theme} button contrast`).toBe(true);
  }
  await dialog.getByRole("button", { name: "Hủy" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(deleteRequests).toHaveLength(0);

  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(deleteRequests).toHaveLength(0);

  await trigger.click();
  await page.mouse.click(2, 2);
  await expect(dialog).toHaveCount(0);
  expect(deleteRequests).toHaveLength(0);

  await page.addInitScript(() => localStorage.setItem("lumical-language", "en"));
  await page.reload();
  const englishItem = page.getByRole("list", { name: "Your comments" }).getByRole("listitem").filter({ hasText: body });
  await englishItem.getByRole("button", { name: "Delete my comment" }).click();
  const englishDialog = page.getByRole("dialog", { name: "Delete comment?" });
  await expect(englishDialog).toContainText("This comment will be permanently deleted and cannot be restored.");
  await expect(englishDialog.getByRole("button", { name: "Cancel" })).toBeVisible();
  await expect(englishDialog.getByRole("button", { name: "Delete comment" })).toBeVisible();
  await englishDialog.getByRole("button", { name: "Cancel" }).click();
  expect(deleteRequests).toHaveLength(0);
});

test("user delete dialog keeps the comment on failure and sends one request per confirmation", async ({ page }) => {
  const body = `Dialog retry ${suffix}`;
  const comment = await prisma.blogComment.create({ data: { postId, userId: authorId, body, status: "PENDING" }, select: { id: true } });
  expect((await login(page, users.author.email)).status()).toBe(200);
  await page.goto(`/blog/${publicSlug}`);
  const item = page.getByRole("list", { name: "Bình luận của bạn" }).getByRole("listitem").filter({ hasText: body });
  await item.getByRole("button", { name: "Xóa bình luận" }).click();
  const dialog = page.getByRole("dialog", { name: "Xóa bình luận?" });
  const endpoint = `/api/blog/comments/${comment.id}`;
  let attempts = 0;
  let releaseSecondRequest: (() => void) | undefined;
  const secondRequestHeld = new Promise<void>((resolve) => { releaseSecondRequest = resolve; });
  await page.route(`**${endpoint}`, async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ success: false }) });
      return;
    }
    await secondRequestHeld;
    await route.continue();
  });
  await dialog.getByRole("button", { name: "Xóa bình luận" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Không thể xóa bình luận. Vui lòng thử lại.");
  await expect(item).toBeVisible();
  expect(attempts).toBe(1);

  await dialog.getByRole("button", { name: "Xóa bình luận" }).click();
  await expect.poll(() => attempts).toBe(2);
  await expect(dialog.getByRole("button", { name: "Đang xóa…" })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Hủy" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  releaseSecondRequest?.();
  await expect(dialog).toHaveCount(0);
  await expect(item).toHaveCount(0);
  await expect(page.locator("#comments-heading")).toBeFocused();
  expect(attempts).toBe(2);
  expect(await prisma.blogComment.count({ where: { id: comment.id } })).toBe(0);
});

test("admin moderation is private, bounded, allowlisted, and controls public visibility", async ({ page }) => {
  const pending = await prisma.blogComment.create({
    data: { postId, userId: authorId, body: "Admin approval browser assertion", status: "PENDING" },
    select: { id: true },
  });
  const rejected = await prisma.blogComment.create({
    data: { postId, userId: authorId, body: "Admin rejection assertion", status: "PENDING" },
    select: { id: true },
  });
  const disposable = await prisma.blogComment.create({
    data: { postId, userId: authorId, body: "Admin delete assertion", status: "PENDING" },
    select: { id: true },
  });
  const apiDisposable = await prisma.blogComment.create({
    data: { postId, userId: authorId, body: "Admin API delete assertion", status: "PENDING" },
    select: { id: true },
  });
  await prisma.blogComment.create({
    data: { postId, userId: authorId, body: "Admin approval UI assertion", status: "PENDING" },
  });

  expect((await page.request.get("/api/admin/blog/comments?status=PENDING")).status()).toBe(403);
  expect((await login(page, users.author.email)).status()).toBe(200);
  expect((await page.request.get("/api/admin/blog/comments?status=PENDING")).status()).toBe(403);
  expect((await page.request.patch(`/api/admin/blog/comments/${pending.id}`, { data: { action: "APPROVED" }, headers: { Origin: origin } })).status()).toBe(403);
  await page.request.post("/api/auth/logout");

  const admin = await page.request.post("/api/auth/login", { data: { email: "admin@postcraft.vn", password: "123456" } });
  expect(admin.status()).toBe(200);
  const adminList = await page.request.get("/api/admin/blog/comments?status=PENDING&limit=50");
  expect(adminList.status()).toBe(200);
  const pendingData = (await adminList.json()).data.comments as Array<{ id: string; authorEmail: string }>;
  expect(pendingData.find((item) => item.id === pending.id)?.authorEmail).toBe(users.author.email);

  const invalid = await page.request.patch(`/api/admin/blog/comments/${pending.id}`, {
    data: { status: "APPROVED" },
    headers: { Origin: origin },
  });
  expect(invalid.status()).toBe(422);
  expect((await page.request.patch(`/api/admin/blog/comments/${pending.id}`, {
    data: { action: "APPROVE", userId: secondId },
    headers: { Origin: origin },
  })).status()).toBe(422);

  expect((await page.request.patch(`/api/admin/blog/comments/${pending.id}`, {
    data: { action: "APPROVE", moderationNote: "Reviewed by test" },
    headers: { Origin: origin },
  })).status()).toBe(200);
  expect((await page.request.patch(`/api/admin/blog/comments/${rejected.id}`, {
    data: { action: "REJECT" },
    headers: { Origin: origin },
  })).status()).toBe(200);
  const publicResponse = await page.request.get(`/api/blog/posts/${publicSlug}/comments?limit=50`);
  const publicData = (await publicResponse.json()).data.comments as Array<{ id: string }>;
  expect(publicData.some((comment) => comment.id === pending.id)).toBe(true);
  expect(publicData.some((comment) => comment.id === rejected.id)).toBe(false);
  expect(JSON.stringify(await publicResponse.json())).not.toMatch(/authorEmail|moderationNote|moderatedBy|moderatedAt/);

  const adminContext = await page.context().browser()!.newContext({ baseURL: process.env.BASE_URL });
  const adminPage = await adminContext.newPage();
  await adminContext.request.post(`${origin}/api/auth/login`, { data: { email: "admin@postcraft.vn", password: "123456" } });
  await adminPage.setViewportSize({ width: 390, height: 844 });
  await adminPage.goto(`${origin}/admin/comments`);
  await expect(adminPage.getByRole("heading", { name: "Bình luận blog" })).toBeVisible();
  await adminPage.getByRole("tab", { name: "Chờ duyệt" }).click();
  const card = adminPage.locator("article").filter({ hasText: "Admin approval UI assertion" });
  await card.getByRole("button", { name: "Duyệt" }).click();
  await expect(card).toHaveCount(0);
  const deleteCard = adminPage.locator("article").filter({ hasText: "Admin delete assertion" });
  adminPage.once("dialog", (dialog) => dialog.accept());
  await deleteCard.getByRole("button", { name: "Xóa" }).click();
  await expect(deleteCard).toHaveCount(0);
  await adminContext.close();

  expect((await page.request.delete(`/api/admin/blog/comments/${apiDisposable.id}`, { headers: { Origin: origin } })).status()).toBe(200);
  expect((await page.request.delete(`/api/admin/blog/comments/${apiDisposable.id}`, { headers: { Origin: origin } })).status()).toBe(404);
  await page.request.post("/api/auth/logout");
});

test("mobile public UI paginates, keeps comments plain text, supports author delete, Like and Share", async ({ page, browser }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || /hydration|server rendered|did not match/i.test(message.text())) errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/blog/${publicSlug}`);
  await expect(page.getByRole("heading", { name: "Bình luận" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Đăng nhập để bình luận" })).toHaveAttribute("href", `/dang-nhap?next=%2Fblog%2F${publicSlug}`);
  const approvedList = page.getByRole("list", { name: "Bình luận đã duyệt" });
  await expect(approvedList.getByRole("listitem")).toHaveCount(20);
  const approvedCount = await prisma.blogComment.count({ where: { postId, status: "APPROVED" } });
  await page.getByRole("button", { name: "Tải thêm bình luận" }).click();
  await expect(approvedList.getByRole("listitem")).toHaveCount(approvedCount);

  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
  expect((await login(page, users.ui.email)).status()).toBe(200);
  await page.reload();
  const likeResponse = page.waitForResponse((response) => response.url().includes(`/api/blog/posts/${publicSlug}/like`) && response.request().method() === "PUT");
  const like = page.getByRole("button", { name: /Thích bài viết, 0 lượt thích/ });
  await like.focus();
  await page.keyboard.press("Enter");
  expect((await likeResponse).status()).toBe(200);

  const textarea = page.getByLabel("Viết bình luận");
  await expect(textarea).toBeVisible();
  const xss = "<script>window.commentXss = true</script>\n<a href=\"https://example.com\">plain text</a> https://example.com";
  await textarea.fill(xss);
  await expect(page.getByText(`${xss.length} / 1000`)).toBeVisible();
  const submitResponse = page.waitForResponse((response) => response.url().includes(`/api/blog/posts/${publicSlug}/comments`) && response.request().method() === "POST");
  await page.getByRole("button", { name: "Gửi bình luận" }).click();
  expect((await submitResponse).status()).toBe(201);
  await expect(page.getByRole("status").filter({ hasText: "Bình luận của bạn đang chờ duyệt." })).toBeVisible();
  const ownList = page.getByRole("list", { name: "Bình luận của bạn" });
  await expect(ownList.getByText(xss, { exact: true })).toBeVisible();
  await expect(page.locator("#comments script")).toHaveCount(0);
  await expect(approvedList.getByText(xss, { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => (window as Window & { commentXss?: boolean }).commentXss)).toBeUndefined();

  const adminContext = await browser.newContext({ baseURL: process.env.BASE_URL });
  const adminPage = await adminContext.newPage();
  await adminContext.request.post(`${origin}/api/auth/login`, { data: { email: "admin@postcraft.vn", password: "123456" } });
  const submitted = await prisma.blogComment.findFirstOrThrow({ where: { postId, userId: uiId, body: xss }, select: { id: true } });
  await adminContext.request.patch(`${origin}/api/admin/blog/comments/${submitted.id}`, {
    data: { action: "APPROVE" },
    headers: { Origin: origin },
  });
  await adminContext.close();

  await page.reload();
  const visible = page.getByRole("list", { name: "Bình luận đã duyệt" }).getByText(xss, { exact: true });
  await expect(visible).toBeVisible();
  await page.getByRole("list", { name: "Bình luận đã duyệt" }).getByRole("button", { name: "Xóa bình luận" }).click();
  const deleteDialog = page.getByRole("dialog", { name: "Xóa bình luận?" });
  await expect(deleteDialog).toBeVisible();
  await deleteDialog.getByRole("button", { name: "Xóa bình luận" }).click();
  await expect(visible).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
