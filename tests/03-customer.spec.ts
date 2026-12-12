import { expect, test } from "@playwright/test";
import { login, shoot } from "./helpers";

test.describe("Luồng khách hàng", () => {
  test("20 Đăng nhập và xem tài khoản", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await expect(page.locator("h1")).toContainText("Chào");
    await expect(page.getByText("Bộ lịch của bạn")).toBeVisible();
    await shoot(page, "20-tai-khoan");
  });

  test("21 Studio 12 tháng", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await expect(page.getByText("12 tháng").first()).toBeVisible();
    await expect(page.getByText("Ảnh in trên thẻ")).toBeVisible();
    await shoot(page, "21-studio-12-thang");
  });

  test("22 Tab ngày kỷ niệm trong Studio", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await page.getByRole("button", { name: "Ngày kỷ niệm" }).click();
    await expect(page.getByText("Ngày phát sáng trên lưới AR")).toBeVisible();
    await shoot(page, "22-studio-ngay-ky-niem");

    await page.getByRole("button", { name: "Thêm ngày kỷ niệm" }).click();
    await expect(page.getByRole("dialog", { name: "Thêm ngày kỷ niệm" })).toBeVisible();
    await shoot(page, "22b-studio-modal-ngay-ky-niem");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Thêm ngày kỷ niệm" })).toBeHidden();
  });

  test("23 Tab lời chúc trong Studio", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await page.getByRole("button", { name: /Lời chúc/ }).first().click();
    await expect(page.getByText("Lời chúc gửi về")).toBeVisible();
    await shoot(page, "23-studio-loi-chuc");
  });

  test("24 Tab chia sẻ và liên kết AR", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await page.getByRole("button", { name: "Chia sẻ & AR" }).click();
    await expect(page.getByText("Cổng gửi lời chúc")).toBeVisible();
    await expect(page.locator("p.font-mono", { hasText: /^\d{6}$/ }).first()).toBeVisible();
    await shoot(page, "24-studio-chia-se");
  });

  test("25 Tạo bộ lịch mới", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByRole("heading", { name: /Bước 2 · Phụ kiện vật lý/ })).toBeVisible();
    await page.fill("#title", "Lịch kiểm thử Playwright");
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await page.waitForURL(/\/custom-calendar\/.+/, { timeout: 120000, waitUntil: "commit" });
    await expect(page.getByText("Lịch kiểm thử Playwright")).toBeVisible({ timeout: 60000 });
    await shoot(page, "25-tao-bo-lich-moi");
  });

  test("26 Xem trước 3D và thanh toán", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await page.getByRole("link", { name: /Xem trước 3D và đặt in/ }).click();
    await page.waitForURL(/\/checkout\/.+/);
    await expect(page.getByText(/Kéo ngang để xoay/)).toBeVisible();
    await page.waitForTimeout(2500);
    await shoot(page, "26-checkout-3d");
  });

  test("27 Đặt hàng và sinh mã VietQR", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);
    await page.getByRole("link", { name: /Xem trước 3D và đặt in/ }).click();
    await page.waitForURL(/\/checkout\/.+/);

    await page.fill("#receiverPhone", "0905999888");
    await page.fill("#address", "128 Nguyễn Văn Linh, Hải Châu, Đà Nẵng");
    await page.getByRole("button", { name: /Tạo mã thanh toán VietQR/ }).click();
    await expect(page.getByText("Quét mã để chuyển khoản")).toBeVisible({ timeout: 30000 });
    await shoot(page, "27-vietqr");

    await page.getByRole("button", { name: "Tôi đã chuyển khoản" }).click();
    await page.waitForURL(/\/tai-khoan\/don-hang\/.+/, { timeout: 45000 });
    await expect(page.getByText("Tiến độ đơn hàng")).toBeVisible();
    await shoot(page, "28-theo-doi-don-hang");
  });

  test("29 Chi tiết đơn hàng đã giao", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/tai-khoan");
    await page.locator('a[href^="/tai-khoan/don-hang/"]').first().click();
    await page.waitForURL(/\/tai-khoan\/don-hang\/.+/);
    await expect(page.getByText("Tiến độ đơn hàng")).toBeVisible();
    await shoot(page, "29-don-hang-chi-tiet");
  });
});
