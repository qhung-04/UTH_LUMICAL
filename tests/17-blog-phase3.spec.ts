import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

test.describe("Phase 3 blog security and content", () => {
  test("dedicated blog upload requires admin and rejects an unsafe folder", async ({ page, request }) => {
    const unauthenticated = await request.post("/api/admin/blog-images", {
      multipart: {
        file: { name: "valid.png", mimeType: "image/png", buffer: PNG_SIGNATURE },
        folder: "blog",
        kind: "image",
      },
    });
    expect(unauthenticated.status()).toBe(403);

    await login(page, "admin@postcraft.vn");
    const unsafeFolder = await page.request.post("/api/admin/blog-images", {
      multipart: {
        file: { name: "valid.png", mimeType: "image/png", buffer: PNG_SIGNATURE },
        folder: "../private",
        kind: "image",
      },
    });
    expect(unsafeFolder.status()).toBe(422);
    expect(await unsafeFolder.json()).toEqual({ success: false, message: "Thư mục tải ảnh không hợp lệ." });

    const invalidImage = await page.request.post("/api/admin/blog-images", {
      multipart: {
        file: { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("provider secret text") },
        folder: "blog",
        kind: "image",
      },
    });
    expect(invalidImage.status()).toBe(415);
    const invalidBody = await invalidImage.json();
    expect(invalidBody.message).toBe("Nội dung tệp không khớp với định dạng ảnh đã khai báo.");
    expect(JSON.stringify(invalidBody)).not.toMatch(/cloudinary|api[_ -]?secret|provider secret/i);

    const sharedUnsafeFolder = await page.request.post("/api/upload", {
      multipart: {
        file: { name: "valid.png", mimeType: "image/png", buffer: PNG_SIGNATURE },
        folder: "blog/../../private",
        kind: "image",
      },
    });
    expect(sharedUnsafeFolder.status()).toBe(422);
    expect((await sharedUnsafeFolder.json()).message).toBe("Thư mục tải tệp không hợp lệ.");

    const reviewImage = await page.request.post("/api/upload", {
      multipart: {
        file: { name: "valid.png", mimeType: "image/png", buffer: PNG_SIGNATURE },
        folder: "reviews",
        kind: "image",
      },
    });
    expect([200, 502, 503]).toContain(reviewImage.status());
    const reviewBody = await reviewImage.json();
    expect(JSON.stringify(reviewBody)).not.toMatch(/cloudinary|api[_ -]?secret|credential/i);
  });

  test("secondary images persist in order while coverUrl remains the only main image", async ({ page }) => {
    await login(page, "admin@postcraft.vn");
    const slug = "phase-3-blog-images-test";
    const cover = "https://res.cloudinary.com/demo/image/upload/phase3-cover.jpg";
    const second = "https://res.cloudinary.com/demo/image/upload/phase3-second.jpg";
    const third = "https://res.cloudinary.com/demo/image/upload/phase3-third.jpg";
    const structuredContent = JSON.stringify({
      version: 1,
      blocks: [
        {
          type: "heading",
          text: "Nội dung có cấu trúc",
          level: 2,
          typography: { size: "heading", font: "sans", emphasis: false },
        },
        {
          type: "paragraph",
          text: "Nội dung kiểm thử đủ dài và chứa <script>alert('xss')</script> dưới dạng văn bản không thực thi.",
          typography: { size: "lead", font: "serif", emphasis: true },
        },
      ],
    });

    const created = await page.request.post("/api/admin/posts", {
      data: {
        slug,
        title: "Bài kiểm thử ảnh Phase 3",
        excerpt: "Tóm tắt đủ dài cho bài kiểm thử ảnh và nội dung có cấu trúc.",
        category: "Tin LumiCal",
        coverUrl: cover,
        images: [
          { url: third, alt: "Ảnh thứ ba", sortOrder: 1 },
          { url: second, alt: "Ảnh thứ hai", sortOrder: 0 },
        ],
        content: structuredContent,
        readMinutes: 4,
        seoTitle: "SEO Phase 3",
        seoDescription: "Mô tả SEO kiểm thử Phase 3.",
        isPublished: true,
      },
    });
    expect(created.status()).toBe(201);
    const createdPost = (await created.json()).data;

    try {
      expect(createdPost.coverUrl).toBe(cover);
      expect(createdPost.images.map((image: { url: string }) => image.url)).toEqual([third, second]);
      expect(createdPost.images.map((image: { alt: string }) => image.alt)).toEqual(["Ảnh thứ ba", "Ảnh thứ hai"]);

      const publicResponse = await page.request.get(`/blog/${slug}`);
      expect(publicResponse.status()).toBe(200);
      const html = await publicResponse.text();
      expect(html).toContain(`<link rel="canonical" href="http://localhost:3000/blog/${slug}"`);
      expect(html).toContain(`<meta property="og:image" content="${cover}"`);
      expect(html).toContain(`"image":["${cover}"]`);
      expect(html.indexOf(third)).toBeLessThan(html.indexOf(second));
      expect(html).toContain("Ảnh thứ ba");
      expect(html).not.toContain("<script>alert('xss')</script>");
      expect(html).toContain("&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;");

      const setMain = await page.request.patch("/api/admin/posts", {
        data: {
          id: createdPost.id,
          coverUrl: second,
          images: [
            { url: cover, alt: "Ảnh bìa cũ", sortOrder: 0 },
            { url: third, alt: "Ảnh thứ ba", sortOrder: 1 },
          ],
        },
      });
      expect(setMain.ok()).toBe(true);
      const setMainPost = (await setMain.json()).data;
      expect(setMainPost.coverUrl).toBe(second);
      expect(setMainPost.images.map((image: { url: string }) => image.url)).toEqual([cover, third]);

      const removeSecondary = await page.request.patch("/api/admin/posts", {
        data: { id: createdPost.id, coverUrl: second, images: [{ url: cover, alt: "Ảnh bìa cũ", sortOrder: 0 }] },
      });
      expect(removeSecondary.ok()).toBe(true);
      const finalPost = (await removeSecondary.json()).data;
      expect(finalPost.coverUrl).toBe(second);
      expect(finalPost.images).toHaveLength(1);
      expect(finalPost.images[0].alt).toBe("Ảnh bìa cũ");
    } finally {
      await page.request.delete("/api/admin/posts", { data: { id: createdPost.id } });
    }
  });

  test("legacy post with only coverUrl still renders with unchanged SEO semantics", async ({ request }) => {
    const response = await request.get("/blog/lich-ar-la-gi");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain("Cách một bộ lịch AR hoạt động");
  });

  test("post API rejects arbitrary CSS in structured content", async ({ page }) => {
    await login(page, "admin@postcraft.vn");
    const content = JSON.stringify({
      version: 1,
      blocks: [
        {
          type: "paragraph",
          text: "Nội dung này đủ dài nhưng cố tình gửi thuộc tính CSS không nằm trong danh sách cho phép.",
          typography: { size: "body", font: "sans", emphasis: false },
          style: "position: fixed",
        },
      ],
    });
    const response = await page.request.post("/api/admin/posts", {
      data: {
        title: "Bài CSS không hợp lệ",
        excerpt: "Tóm tắt đủ dài dùng để kiểm tra việc chặn thuộc tính CSS tùy ý.",
        category: "Tin LumiCal",
        coverUrl: "",
        images: [],
        content,
        readMinutes: 2,
        seoTitle: "",
        seoDescription: "",
        isPublished: false,
      },
    });
    expect(response.status()).toBe(422);
  });

  test("admin editor remains usable on mobile without console or hydration errors", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
      if (/hydration|server rendered|did not match/i.test(message.text())) problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, "admin@postcraft.vn");
    await page.goto("/admin/posts");
    await page.getByRole("button", { name: "Viết bài mới" }).click();

    await expect(page.getByText("Ảnh phụ trong bài")).toBeVisible();
    await expect(page.getByRole("toolbar", { name: "Định dạng nội dung bài viết" })).toBeVisible();
    await expect(page.getByRole("button", { name: "In đậm" })).toBeVisible();
    await expect(page.getByText(/Ảnh chính cho thẻ bài viết/)).toBeVisible();
    const formBox = await page.locator("form").boundingBox();
    expect(formBox?.width).toBeLessThanOrEqual(390);
    expect(problems).toEqual([]);
  });
});
