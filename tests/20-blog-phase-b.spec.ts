import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jzL8AAAAASUVORK5CYII=", "base64");
const TEXT = "This article paragraph contains more than fifty characters so that the rich article remains valid when it is saved.";

test("Phase B inserts, captions, SSR-renders and removes a placement without deleting its asset", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(`${message.text()} ${message.location().url}`); });
  page.on("pageerror", (error) => errors.push(error.stack ?? error.message));
  await page.route("https://phase-b.invalid/**", (route) => route.fulfill({ status: 200, contentType: "image/png", body: PNG }));
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "admin@postcraft.vn");
  const slug = `phase-b-inline-image-${Date.now()}`;
  const cover = "https://phase-b.invalid/cover.png";
  const inline = "https://phase-b.invalid/inline.png";
  const createdResponse = await page.request.post("/api/admin/posts", {
    data: {
      slug,
      title: "Phase B Inline Image Validation",
      excerpt: "A sufficiently long summary for testing inline image placement and cover metadata separately.",
      category: "Tin LumiCal",
      coverUrl: cover,
      images: [{ url: inline, alt: "Canonical inline alt", sortOrder: 0 }],
      content: JSON.stringify({ version: 2, blocks: [{ type: "paragraph", children: [{ text: TEXT }], typography: { size: "body", font: "sans" } }] }),
      isPublished: true,
    },
  });
  expect(createdResponse.status()).toBe(201);
  const post = (await createdResponse.json()).data;
  try {
    await page.goto("/admin/posts");
    const row = page.locator("tr").filter({ hasText: slug });
    await row.getByRole("button").nth(1).click();
    const editor = page.locator('[contenteditable="true"]').first();
    await expect(editor).toBeVisible({ timeout: 45000 });
    await editor.click();
    await editor.press("End");
    await page.getByRole("button", { name: "Chèn ảnh" }).click();
    await page.getByRole("option", { name: /Canonical inline alt/ }).click();
    const inlineFigure = editor.locator('figure[data-article-image]');
    await expect(inlineFigure).toHaveCount(1);
    await inlineFigure.click();
    await page.getByLabel("Chú thích ảnh đang chọn").fill("An inline caption");
    await page.getByRole("button", { name: "Lưu bài viết" }).click();
    await expect(page.locator("form")).toHaveCount(0);

    await page.goto(`/blog/${slug}`);
    const html = await page.content();
    expect(html).toContain('alt="Canonical inline alt"');
    expect(html).toContain("An inline caption");
    await expect(page.locator(`article img[src="${inline}"]`)).toHaveCount(1);
    expect(html).toContain(`property="og:image" content="${cover}"`);
    expect(html).toContain(`"image":["${cover}"]`);

    await page.goto("/admin/posts");
    await page.locator("tr").filter({ hasText: slug }).getByRole("button").nth(1).click();
    const editorAfterReload = page.locator('[contenteditable="true"]').first();
    await expect(editorAfterReload.locator('figure[data-article-image]')).toHaveCount(1);
    await editorAfterReload.locator('figure[data-article-image]').click();
    await page.getByRole("button", { name: "Gỡ ảnh khỏi bài" }).click();
    const removalSave = page.waitForResponse((response) => response.url().includes("/api/admin/posts") && response.request().method() === "PATCH");
    const postsRefresh = page.waitForResponse((response) => response.url().includes("/admin/posts") && response.request().method() === "GET");
    await page.getByRole("button", { name: "Lưu bài viết" }).click();
    const removalResponse = await removalSave;
    expect(removalResponse.status()).toBe(200);
    const updated = (await removalResponse.json()).data;
    expect(updated.images.some((image: { url: string }) => image.url === inline)).toBe(true);
    expect(JSON.parse(updated.content).blocks.some((block: { type: string; imageUrl?: string }) => block.type === "image" && block.imageUrl === inline)).toBe(false);
    await expect(page.locator("form")).toHaveCount(0);
    await postsRefresh;
    await page.goto(`/blog/${slug}`);
    await expect(page.locator(`article img[src="${inline}"]`)).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await page.request.delete("/api/admin/posts", { data: { id: post.id } });
  }
});
