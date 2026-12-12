import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SHOT_DIR = path.join("screenshots", process.env.SHOT_DIR_NAME ?? "seo");
fs.mkdirSync(SHOT_DIR, { recursive: true });

function jsonLdBlocks(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

test.describe("SEO kỹ thuật", () => {
  test("robots.txt và sitemap.xml", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /tai-khoan");
    expect(robotsText).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    for (const pathName of ["/tuy-chinh", "/artivive", "/templates/tet-sum-vay-nha-minh", "/blog/lich-ar-la-gi"]) {
      expect(xml, pathName).toContain(pathName + "</loc>");
    }
    expect(xml).not.toContain("/scan/");
    expect(xml).not.toContain("/admin");
  });

  test("trang riêng tư có noindex, trang công khai thì không", async ({ request }) => {
    for (const pathName of ["/scan/demo2026", "/dang-nhap", "/tai-khoan", "/admin"]) {
      const response = await request.get(pathName, { maxRedirects: 0 });
      expect(response.headers()["x-robots-tag"], pathName).toContain("noindex");
    }
    for (const pathName of ["/", "/tuy-chinh", "/blog"]) {
      const response = await request.get(pathName);
      expect(response.headers()["x-robots-tag"], pathName).toBeUndefined();
    }
  });

  test("trang chủ có tiêu đề, canonical, Open Graph và dữ liệu cấu trúc", async ({ request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("<title>Lịch AR để bàn in ảnh gia đình, quét ra video kỷ niệm | LumiCal</title>");
    expect(html).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+"/);
    expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+opengraph-image/);
    const types = jsonLdBlocks(html).map((block) => block["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite", "FAQPage"]));
    const faq = jsonLdBlocks(html).find((block) => block["@type"] === "FAQPage");
    expect(faq.mainEntity[0].name).toBe("Lịch AR là gì?");
  });

  test("trang mẫu có dữ liệu sản phẩm với giá VND", async ({ request }) => {
    const html = await (await request.get("/templates/tet-sum-vay-nha-minh")).text();
    expect(html).toContain("Tết Sum Vầy Nhà Mình – Lịch thẻ đế gỗ in ảnh có video AR | LumiCal");
    const product = jsonLdBlocks(html).find((block) => block["@type"] === "Product");
    expect(product.offers.priceCurrency).toBe("VND");
    expect(product.offers.price).toBe(200000);
    expect(jsonLdBlocks(html).some((block) => block["@type"] === "BreadcrumbList")).toBeTruthy();
  });
});

test.describe("Nội dung SEO", () => {
  test("blog có 8 bài, bài viết hiện tiêu đề phụ và gạch đầu dòng", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("link", { name: "Đọc tiếp" })).toHaveCount(8);
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.screenshot({ path: path.join(SHOT_DIR, "01-blog.png"), fullPage: true });

    await page.goto("/blog/lich-ar-la-gi");
    await expect(page.getByRole("heading", { level: 1, name: "Lịch AR là gì? Lịch để bàn quét ra video hoạt động thế nào" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Cách một bộ lịch AR hoạt động" })).toBeVisible();
    await expect(page.locator("article ul li").first()).toBeVisible();
    const html = await page.content();
    expect(html).toContain('"@type":"BlogPosting"');
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.screenshot({ path: path.join(SHOT_DIR, "02-bai-viet.png"), fullPage: true });
  });

  test("trang chủ hiện cụm từ khóa và câu hỏi Lịch AR là gì", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Lịch AR để bàn in ảnh gia đình").first()).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOT_DIR, "03-trang-chu-hero.png") });
    await page.locator("#cau-hoi").scrollIntoViewIfNeeded();
    await expect(page.getByText("Lịch AR là gì?")).toBeVisible();
    await page.waitForTimeout(600);
    await page.locator("#cau-hoi").screenshot({ path: path.join(SHOT_DIR, "04-cau-hoi.png") });
  });
});
