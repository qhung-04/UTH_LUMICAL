import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SHOT_DIR = path.join("screenshots", process.env.SHOT_DIR_NAME ?? "logo-moi");
fs.mkdirSync(SHOT_DIR, { recursive: true });

async function expectLoaded(image: Locator) {
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0))
    .toBeTruthy();
}

async function login(page: Page, email: string) {
  const response = await page.request.post("/api/auth/login", { data: { email, password: "123456" } });
  expect(response.ok()).toBeTruthy();
}

test.describe("Logo mới từ logo.pdf", () => {
  test("header và footer dùng logo đầy đủ trên nền sáng", async ({ page }) => {
    await page.goto("/");
    const headerLogo = page.locator("header img[src='/logo-lumical.png']").first();
    await expectLoaded(headerLogo);
    await page.locator("header").first().screenshot({ path: path.join(SHOT_DIR, "01-header.png") });

    const footerLogo = page.locator("footer img[src='/logo-lumical.png']").first();
    await footerLogo.scrollIntoViewIfNeeded();
    await expectLoaded(footerLogo);
    await page.locator("footer").first().screenshot({ path: path.join(SHOT_DIR, "02-footer.png") });

    const iconHref = await page.locator('link[rel="icon"]').first().getAttribute("href");
    expect(iconHref).toContain("/icon.png");
  });

  test("nền tối dùng biểu tượng màu kem ở đăng nhập và quản trị", async ({ page }) => {
    await page.goto("/dang-nhap");
    const darkMark = page.locator("img[src='/logo-mark-light.png']").first();
    await expectLoaded(darkMark);
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(SHOT_DIR, "03-dang-nhap.png") });

    await login(page, "admin@postcraft.vn");
    await page.goto("/admin");
    await expectLoaded(page.locator("aside img[src='/logo-mark-light.png']").first());
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.waitForTimeout(1500);
    await page.locator("aside").first().screenshot({ path: path.join(SHOT_DIR, "04-quan-tri.png") });
  });

  test("trang quét AR hiện logo đầy đủ", async ({ page }) => {
    await page.goto("/scan/demo2026?m=1");
    await expectLoaded(page.locator("header img[src='/logo-lumical.png']").first());
    await page.locator("header").first().screenshot({ path: path.join(SHOT_DIR, "05-trang-quet.png") });
  });
});
