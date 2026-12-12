import { expect, test } from "@playwright/test";
import { login, shoot } from "./helpers";

const PUBLIC_PAGES = [
  "/",
  "/tuy-chinh",
  "/templates/tet-sum-vay-nha-minh",
  "/dang-nhap",
  "/dang-ky",
  "/contribute/gopy2026",
  "/manage/manage2026",
  "/loi-chuc/demo2026",
  "/scan/demo2026",
];

test.describe("Logo hệ thống", () => {
  test("50 Logo xuất hiện trên mọi trang công khai", async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      await page.goto(path);
      const marks = page.getByRole("img", { name: "LumiCal" });
      await expect(marks.first(), "thiếu logo ở " + path).toBeVisible();
      expect(await marks.count(), "thiếu logo ở " + path).toBeGreaterThan(0);
    }
  });

  test("51 Logo trong khu khách hàng và quản trị", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await expect(page.getByRole("img", { name: "LumiCal" }).first()).toBeVisible();

    await page.request.post("/api/auth/logout");
    await login(page, "admin@postcraft.vn");
    await page.goto("/admin");
    await expect(page.getByRole("img", { name: "LumiCal" }).first()).toBeVisible();
    await shoot(page, "49-logo-quan-tri");
  });

  test("52 Favicon và logo tĩnh được phục vụ", async ({ request }) => {
    for (const path of ["/icon.png", "/apple-icon.png", "/logo-lumical.png", "/logo-mark.png", "/logo-mark-light.png"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-type"], path).toContain("image/png");
    }
    const favicon = await request.get("/favicon.ico");
    expect(favicon.status()).toBe(200);
    expect((await request.get("/logo.svg")).status()).not.toBe(200);
  });

  test("53 Trang chủ khai báo favicon", async ({ page }) => {
    await page.goto("/");
    const iconHref = await page.locator('link[rel="icon"]').first().getAttribute("href");
    expect(iconHref).toContain("icon");
  });
});
