import { expect, test } from "@playwright/test";
import { shoot } from "./helpers";

test.describe("Hiển thị trên điện thoại", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("39 Trang chủ trên mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await shoot(page, "39-mobile-trang-chu");
  });

  test("40 Menu mobile mở ra", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Mở menu" }).click();
    await expect(page.getByRole("link", { name: "Danh mục sản phẩm" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Quét thử AR" }).first()).toBeVisible();
    await shoot(page, "40-mobile-menu");
  });

  test("41 Trang quét AR trên mobile", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await expect(page.getByText("Lịch kỷ niệm nhà mình 2026")).toBeVisible();
    await shoot(page, "41-mobile-ar");
  });

  test("42 Cổng đóng góp trên mobile", async ({ page }) => {
    await page.goto("/contribute/gopy2026");
    await expect(page.locator("#c-name")).toBeVisible();
    await shoot(page, "42-mobile-dong-gop");
  });

  test("43 Thư viện mẫu trên mobile", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await expect(page.locator("h1")).toBeVisible();
    await shoot(page, "43-mobile-thu-vien");
  });
});
