import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const CONTENT = "LumiCal rich text testing starts with a selected phrase and continues with enough normal article text to pass validation safely.";
const COLOR_LABELS = ["Mặc định", "Xám", "Xám nhạt", "Xanh LumiCal", "Xanh dương", "Xanh ngọc", "Xanh lá", "Tím", "Hồng", "Đỏ", "Cam", "Vàng"];

async function selectText(page: import("@playwright/test").Page, editor: import("@playwright/test").Locator, text: string) {
  await editor.evaluate((element, needle) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const content = node.textContent ?? "";
      const start = content.indexOf(needle);
      if (start < 0) continue;
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + needle.length);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    throw new Error(`Could not select text: ${needle}`);
  }, text);
}

async function semanticMarks(root: import("@playwright/test").Locator, text: string) {
  return root.evaluate((element, expectedText) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (!node.textContent?.includes(expectedText)) continue;
      const marks = new Set<string>();
      let parent = node.parentElement;
      while (parent && parent !== element) {
        if (parent.tagName === "STRONG" || parent.tagName === "EM") marks.add(parent.tagName);
        parent = parent.parentElement;
      }
      return [...marks];
    }
    return [];
  }, text);
}

test("admin rich editor saves V2 formatting and list semantics to SSR article HTML", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "admin@postcraft.vn");
  await page.goto("/admin/posts");
  await page.getByRole("button", { name: "Viết bài mới" }).click();

  const slug = "phase-a-rich-editor-e2e";
  await page.locator("#post-title").fill("Phase A rich editor validation");
  await page.locator("#post-slug").fill(slug);
  await page.locator("#post-excerpt").fill("A long enough summary for validating rich article content in the browser.");
  const editor = page.locator('[contenteditable="true"]').first();
  await expect(editor).toBeVisible();
  const toolbar = page.getByRole("toolbar", { name: "Định dạng nội dung bài viết" });
  await expect(toolbar).toBeVisible();
  await expect(page.getByLabel("Phông chữ")).toBeVisible();
  await expect(page.getByLabel("Cỡ chữ")).toBeVisible();
  await expect(page.locator('input[type="color"]')).toHaveCount(0);
  expect(await toolbar.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBeTruthy();
  await editor.fill(CONTENT);

  await page.getByRole("button", { name: "Tiêu đề H2" }).click();
  await expect(page.getByRole("button", { name: "Tiêu đề H2" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Tiêu đề H3" }).click();
  await expect(page.getByRole("button", { name: "Tiêu đề H3" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Kiểu đoạn", { exact: true }).selectOption("paragraph");

  await selectText(page, editor, "selected phrase");
  await page.getByRole("button", { name: "In đậm" }).click();
  await expect(page.getByRole("button", { name: "In đậm" })).toHaveAttribute("aria-pressed", "true");
  await selectText(page, editor, "selected phrase");
  await page.getByRole("button", { name: "In nghiêng" }).click();
  await expect(page.getByRole("button", { name: "In nghiêng" })).toHaveAttribute("aria-pressed", "true");

  for (const [index, label] of COLOR_LABELS.entries()) {
    await selectText(page, editor, "selected phrase");
    await page.getByRole("button", { name: /^Màu chữ:/ }).click();
    const swatch = page.getByRole("button", { name: label, exact: true });
    await expect(swatch).toBeVisible();
    await expect(swatch).toHaveAttribute("aria-pressed", index === 0 ? "true" : "false");
    await swatch.click();
    if (index === 0) {
      await expect(editor.locator("[data-article-color]")).toHaveCount(0);
    } else {
      const colored = editor.locator("[data-article-color]");
      await expect(colored).toHaveText("selected phrase");
      expect(await colored.allTextContents()).toEqual(["selected phrase"]);
    }
  }

  await selectText(page, editor, "selected phrase");
  await page.getByRole("button", { name: /^Màu chữ:/ }).click();
  await page.getByRole("button", { name: "Xanh LumiCal", exact: true }).click();
  await selectText(page, editor, "selected phrase");
  page.once("dialog", (dialog) => dialog.accept("https://example.com/phase-a"));
  await page.getByRole("button", { name: "Chèn liên kết" }).click();
  await expect(page.getByRole("button", { name: "Gỡ liên kết" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Danh sách gạch đầu dòng" }).click();
  await expect(page.getByRole("button", { name: "Danh sách gạch đầu dòng" })).toHaveAttribute("aria-pressed", "true");
  await editor.press("End");
  await editor.press("Enter");
  await editor.pressSequentially("Second unordered item");
  await editor.press("Enter");
  await editor.press("Enter");
  await page.getByRole("button", { name: "Danh sách đánh số" }).click();
  await expect(page.getByRole("button", { name: "Danh sách đánh số" })).toHaveAttribute("aria-pressed", "true");
  await editor.pressSequentially("First ordered item");
  await editor.press("Enter");
  await editor.pressSequentially("Second ordered item");
  await editor.press("Enter");
  await editor.press("Enter");

  await page.locator('input[type="checkbox"]').last().check();
  const responsePromise = page.waitForResponse((response) => response.url().includes("/api/admin/posts") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Lưu bài viết" }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  // Read the response before navigation; Chromium cannot retrieve its body afterward.
  const created = (await response.json()).data;
  try {
    const savedArticle = JSON.parse(created.content);
    expect(savedArticle.version).toBe(2);
    const savedPhrase = savedArticle.blocks
      .flatMap((block: { type: string; children?: Array<{ text: string; bold?: boolean; italic?: boolean }>; items?: Array<{ children: Array<{ text: string; bold?: boolean; italic?: boolean }> }> }) =>
        block.type === "list" ? block.items?.flatMap((item) => item.children) ?? [] : block.children ?? [],
      )
      .find((span: { text: string }) => span.text === "selected phrase");
    expect(savedPhrase).toMatchObject({ bold: true, italic: true });

    await page.goto("/admin/posts");
    const savedRow = page.getByRole("row").filter({ hasText: "Phase A rich editor validation" });
    await savedRow.getByRole("button", { name: "Sửa", exact: true }).click();
    const reloadedEditor = page.locator('[contenteditable="true"]').first();
    await expect(reloadedEditor).toBeVisible();
    expect(await semanticMarks(reloadedEditor, "selected phrase")).toEqual(expect.arrayContaining(["STRONG", "EM"]));

    await page.goto(`/blog/${slug}`);
    const html = await page.content();
    expect(html).toContain(`<link rel="canonical" href="http://localhost:3000/blog/${slug}"`);
    expect(await semanticMarks(page.locator("article"), "selected phrase")).toEqual(expect.arrayContaining(["STRONG", "EM"]));
    expect(html).toContain("<a href=\"https://example.com/phase-a\"");
    expect(html).toContain("article-color-brand");
    expect(html).toContain("<ul");
    expect(html).toContain("<ol");
    expect(html).toContain("Second unordered item");
    expect(html).toContain("Second ordered item");
    await page.setViewportSize({ width: 1024, height: 900 });
    const lightColor = await page.locator(".article-color-brand").first().evaluate((element) => getComputedStyle(element).color);
    const themeToggle = page.getByTestId("theme-toggle");
    await themeToggle.click();
    const darkColor = await page.locator(".article-color-brand").first().evaluate((element) => getComputedStyle(element).color);
    expect(darkColor).not.toBe(lightColor);
    expect(errors).toEqual([]);
  } finally {
    await page.request.delete("/api/admin/posts", { data: { id: created.id } });
  }
});

test("post API rejects unsafe or unsupported V2 content without changing the article route", async ({ page, request }) => {
  await login(page, "admin@postcraft.vn");
  const base = {
    title: "Invalid V2 content test",
    excerpt: "A long enough summary used to test rejection of unsafe rich article content.",
    category: "Tin LumiCal",
    content: JSON.stringify({
      version: 2,
      blocks: [{ type: "paragraph", children: [{ text: CONTENT, href: "javascript:alert(1)" }], typography: { size: "body", font: "sans" } }],
    }),
    isPublished: false,
  };
  const unsafe = await page.request.post("/api/admin/posts", { data: base });
  expect(unsafe.status()).toBe(422);
  const unsupported = await page.request.post("/api/admin/posts", {
    data: { ...base, content: JSON.stringify({ version: 99, blocks: [] }) },
  });
  expect(unsupported.status()).toBe(422);
  const malformed = await page.request.post("/api/admin/posts", { data: { ...base, content: '{"version":2' } });
  expect(malformed.status()).toBe(422);

  const publicPost = await request.get("/blog/lich-ar-la-gi");
  expect(publicPost.ok()).toBeTruthy();
  const html = await publicPost.text();
  expect(html).toContain('"@type":"BlogPosting"');
  expect(html).toContain('"@type":"BreadcrumbList"');
});
