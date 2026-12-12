import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("Chụp bảng 13 bố cục trong Studio", async ({ page }) => {
  await login(page, "khachhang@gmail.com");
  await page.goto("/custom-calendar");
  await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
  await page.waitForURL(/\/custom-calendar\/.+/);

  await page.getByRole("button", { name: "Kiểu lịch" }).click();
  await expect(page.getByRole("heading", { name: "Kiểu lịch" })).toBeVisible();
  await page.waitForTimeout(2500);

  const panel = page.locator("main");
  await panel.screenshot({ path: "screenshots/review/bo-cuc-13-kieu.png" });
});
