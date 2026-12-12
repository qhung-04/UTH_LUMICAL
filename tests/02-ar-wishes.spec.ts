import { expect, test } from "@playwright/test";
import { shoot } from "./helpers";

test.describe("WebAR và lời chúc", () => {
  test("09 Trang quét AR hiển thị nội dung tháng", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await expect(page.getByText("Lịch kỷ niệm nhà mình 2026")).toBeVisible();
    await expect(page.getByRole("button", { name: /Camera/ })).toBeVisible();
    await expect(page.getByText("Lời chúc của mọi người")).toBeVisible();
    await shoot(page, "09-ar-viewer");
  });

  test("10 Chạm avatar mở lời chúc trong AR", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await page.getByRole("button", { name: /^Lời chúc của / }).first().click();
    await expect(page.getByRole("button", { name: "Đóng" })).toBeVisible();
    await shoot(page, "10-ar-loi-chuc-popup");
  });

  test("11 Chạm ngày kỷ niệm mở nhật ký", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await page.getByRole("button", { name: "02" }).first().click();
    await page.waitForTimeout(900);
    const glowing = page.getByRole("button", { name: "Ngày mình quen nhau" });
    await expect(glowing).toBeVisible();
    await glowing.click();
    await expect(page.getByRole("heading", { name: "Ngày mình quen nhau" })).toBeVisible();
    await shoot(page, "11-ar-ngay-ky-niem");
  });

  test("12 Tháng bị khóa hiện đồng hồ đếm ngược", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await page.getByRole("button", { name: "12" }).first().click();
    await page.waitForTimeout(900);
    await shoot(page, "12-ar-thang-12");
  });

  test("13 Thả tim gửi về người tặng", async ({ page }) => {
    await page.goto("/scan/demo2026");
    await page.getByRole("button", { name: "Thả tim" }).click();
    await page.waitForTimeout(1500);
    await expect(page.getByText(/lượt thả tim/)).toBeVisible();
    await shoot(page, "13-ar-tha-tim");
  });

  test("14 Cổng gửi lời chúc tập thể", async ({ page }) => {
    await page.goto("/contribute/gopy2026");
    await expect(page.locator("h1")).toContainText("Gửi một lời chúc");
    await expect(page.locator("#c-name")).toBeVisible();
    await shoot(page, "14-cong-dong-gop");
  });

  test("15 Gửi lời chúc thành công", async ({ page }) => {
    await page.goto("/contribute/gopy2026");
    await page.fill("#c-name", "Người kiểm thử Playwright");
    await page.fill("#c-relation", "Bạn kiểm thử");
    await page.fill("#c-message", "Chúc bộ lịch này chạy thật mượt, không lỗi nào cả. Năm mới vui vẻ nhé!");
    await page.getByRole("button", { name: /Chọn avatar Mai/ }).click();
    await page.getByRole("button", { name: "Gửi lời chúc" }).click();
    await expect(page.getByText("Đã gửi rồi!")).toBeVisible({ timeout: 30000 });
    await shoot(page, "15-gui-loi-chuc-thanh-cong");
  });

  test("16 Bảng lời chúc công khai", async ({ page }) => {
    await page.goto("/loi-chuc/demo2026");
    await expect(page.locator("h1")).toContainText("Lịch kỷ niệm nhà mình 2026");
    await shoot(page, "16-bang-loi-chuc");
  });

  test("17 Cổng cập nhật từ xa mở bằng mã PIN", async ({ page }) => {
    await page.goto("/manage/manage2026");
    await expect(page.getByRole("heading", { name: "Nhập mã PIN" })).toBeVisible();
    await shoot(page, "17-manage-nhap-pin");

    await page.fill("#pin", "246810");
    await page.getByRole("button", { name: "Mở trang quản lý" }).click();
    await expect(page.getByText("Cập nhật nội dung từ xa")).toBeVisible({ timeout: 30000 });
    await shoot(page, "18-manage-da-mo");
  });

  test("19 Mã PIN sai bị từ chối", async ({ page }) => {
    await page.goto("/manage/manage2026");
    await page.fill("#pin", "000000");
    await page.getByRole("button", { name: "Mở trang quản lý" }).click();
    await expect(page.getByText("Mã PIN không đúng")).toBeVisible({ timeout: 20000 });
    await shoot(page, "19-manage-pin-sai");
  });
});
