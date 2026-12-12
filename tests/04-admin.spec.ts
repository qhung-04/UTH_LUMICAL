import { expect, test } from "@playwright/test";
import { login, shoot } from "./helpers";

test.describe("Khu quản trị", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "admin@postcraft.vn");
  });

  test("30 Bảng điều khiển", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator("h1")).toContainText("Xưởng đang chạy thế nào");
    await expect(page.getByText("Doanh thu đã thu")).toBeVisible();
    await shoot(page, "30-admin-tong-quan");
  });

  test("31 Danh sách đơn hàng", async ({ page }) => {
    await page.goto("/admin/orders");
    await expect(page.locator("h1")).toContainText("Đơn hàng");
    await shoot(page, "31-admin-don-hang");
  });

  test("32 Chi tiết đơn và đổi trạng thái", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.locator('tr[role="link"]').first().click();
    await page.waitForURL(/\/admin\/orders\/.+/);
    await expect(page.getByText("Cập nhật trạng thái")).toBeVisible();
    await shoot(page, "32-admin-chi-tiet-don");

    await page.getByRole("button", { name: "Đang sản xuất" }).click();
    await page.fill("#note", "Đã in xong 12 thẻ, đang ghép đế gỗ.");
    await page.getByRole("button", { name: /Lưu thay đổi/ }).click();
    await expect(page.getByRole("button", { name: "Đã lưu" })).toBeVisible({ timeout: 25000 });
    await shoot(page, "33-admin-doi-trang-thai");
  });

  test("34 Trang xuất file in 300 DPI", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.locator('tr[role="link"]').first().click();
    await page.waitForURL(/\/admin\/orders\/.+/);
    await page.getByRole("link", { name: /Xuất file in 300 DPI/ }).click();
    await page.waitForURL(/\/admin\/print\/.+/);
    await expect(page.getByText("Bản in 12 thẻ")).toBeVisible();
    await page.waitForTimeout(2500);
    await shoot(page, "34-admin-file-in");
  });

  test("35 Quản lý khách hàng", async ({ page }) => {
    await page.goto("/admin/customers");
    await expect(page.locator("h1")).toContainText("Khách hàng");
    await shoot(page, "35-admin-khach-hang");
  });

  test("36 Quản lý mẫu lịch", async ({ page }) => {
    await page.goto("/admin/templates");
    await expect(page.locator("h1")).toContainText("Mẫu lịch");
    await shoot(page, "36-admin-mau-lich");
  });

  test("37 Kiểm duyệt lời chúc", async ({ page }) => {
    await page.goto("/admin/wishes");
    await expect(page.locator("h1")).toContainText("Lời chúc");
    await shoot(page, "37-admin-loi-chuc");
  });

  test("38 Danh sách bộ lịch và quét test", async ({ page }) => {
    await page.goto("/admin/projects");
    await expect(page.locator("h1")).toContainText("Bộ lịch");
    await shoot(page, "38-admin-bo-lich");
  });
});
