import { expect, test } from "@playwright/test";
import { SHOT_DIR, login, shoot, waitPatch } from "./helpers";

test.describe("Phản hồi v2", () => {
  test("Thanh điều hướng có Hướng dẫn và chuyển tiếng Việt / tiếng Anh", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation").getByRole("link", { name: "Hướng dẫn" })).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name: "Danh mục sản phẩm" })).toBeVisible();

    const group = page.getByTestId("language-switch").first();
    await expect(group).toBeVisible();
    await group.getByRole("button", { name: "en" }).click();
    await expect(page.getByRole("navigation").getByRole("link", { name: "How it works" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await group.getByRole("button", { name: "vi" }).click();
    await expect(page.getByRole("navigation").getByRole("link", { name: "Hướng dẫn" })).toBeVisible();

    await shoot(page, "70-trang-chu-phan-hoi-v2");
  });

  test("Trang chủ có tiêu đề mới, khối đánh giá và câu hỏi thường gặp", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Gói trọn ký ức");
    await expect(page.locator("#danh-gia")).toBeVisible();
    await expect(page.locator("#cau-hoi")).toBeVisible();
    await expect(page.locator("#bang-gia")).toBeVisible();
  });

  test("Giá mẫu lịch nằm trong dải 100.000 đến 350.000 đồng", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await page.waitForLoadState("networkidle").catch(() => undefined);

    const prices = await page.locator(".price, .price-lg").allInnerTexts();
    const numbers = prices
      .map((text) => Number(text.replace(/[^0-9]/g, "")))
      .filter((value) => Number.isFinite(value) && value > 1000);

    expect(numbers.length).toBeGreaterThan(0);
    for (const value of numbers) {
      expect(value).toBeGreaterThanOrEqual(100000);
      expect(value).toBeLessThanOrEqual(350000);
    }

    await shoot(page, "71-danh-muc-san-pham");
  });

  test("Bài blog mở ra có nội dung đọc được", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("link", { name: /Đọc tiếp|Biến lời chúc/ }).first().click();
    await page.waitForLoadState("networkidle").catch(() => undefined);

    const paragraphs = await page.locator("article p").allInnerTexts();
    const longText = paragraphs.filter((text) => text.trim().length > 120);
    expect(longText.length).toBeGreaterThanOrEqual(3);

    await shoot(page, "72-blog-chi-tiet");
  });

  test("Luồng thiết kế đi theo sáu bước", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.waitForLoadState("networkidle").catch(() => undefined);

    await expect(page.getByRole("heading", { name: "LumiCal hoạt động thế nào?" })).toBeVisible();
    await expect(page.getByText("Chọn phong cách", { exact: false }).first()).toBeVisible();

    await expect(page.getByRole("heading", { name: /Bước 1 · Chọn phong cách/ })).toBeVisible();
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByRole("heading", { name: /Bước 2 · Phụ kiện vật lý/ })).toBeVisible();
    await expect(page.getByText("Gói trải nghiệm khi quét")).toBeVisible();

    await shoot(page, "73-thiet-ke-buoc-2");

    await page.getByRole("button", { name: "Quay lại" }).click();
    await expect(page.getByRole("heading", { name: /Bước 1 · Chọn phong cách/ })).toBeVisible();

    await shoot(page, "74-thiet-ke-buoc-1");
  });

  test("Tab Kiểu lịch đổi được font, kiểu số và màu ombre", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.locator('a[href^="/custom-calendar/"]').first().click();
    await page.waitForLoadState("networkidle").catch(() => undefined);

    await page.getByRole("button", { name: "Kiểu lịch" }).click();
    await expect(page.getByText("Font chữ trên tờ lịch")).toBeVisible();
    await expect(page.getByText("Kiểu số ngày")).toBeVisible();

    const patched = waitPatch(page);
    await page.getByRole("button", { name: "Số La Mã" }).click();
    await patched;

    const alreadyOn = await page.getByRole("button", { name: "Đang bật ombre" }).isVisible();
    if (alreadyOn) {
      const off = waitPatch(page);
      await page.getByRole("button", { name: "Đang bật ombre" }).click();
      await off;
    }
    const ombrePatched = waitPatch(page);
    await page.getByRole("button", { name: "Bật ombre" }).click();
    await ombrePatched;
    await expect(page.getByRole("button", { name: "Đang bật ombre" })).toBeVisible();

    await shoot(page, "75-studio-kieu-lich");
  });

  test("Refresh mã PIN vẫn giữ nguyên tab Chia sẻ và AR", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.locator('a[href^="/custom-calendar/"]').first().click();
    await page.waitForLoadState("networkidle").catch(() => undefined);

    await page.getByRole("button", { name: "Chia sẻ & AR" }).click();
    await expect(page.getByText("Mã PIN", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Đổi PIN" }).click();
    await page.waitForTimeout(1200);
    await expect(page.getByText("Mã PIN", { exact: true })).toBeVisible();

    await shoot(page, "76-studio-chia-se");
  });

  test("Xem trước 3D giữ ảnh khi đổi đế gỗ", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.locator('a[href^="/custom-calendar/"]').first().click();
    await page.waitForLoadState("networkidle").catch(() => undefined);

    await page.getByRole("link", { name: /Xem trước 3D và đặt in|Tiếp tục xem trước 3D/ }).first().click();
    await page.waitForURL(/\/checkout\//);
    await page.waitForTimeout(3000);

    await page.getByRole("button", { name: /Không kèm đế/ }).click();
    await page.waitForTimeout(2500);

    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();

    await page.screenshot({ path: SHOT_DIR + "/77-checkout-3d-khong-de.png", fullPage: true });

    await page.getByRole("button", { name: /Gỗ sồi/ }).click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: SHOT_DIR + "/78-checkout-3d-go-soi.png", fullPage: true });
  });

  test("Quản trị viên thấy biểu đồ doanh thu và bấm cả hàng để mở đơn", async ({ page }) => {
    await login(page, "admin@postcraft.vn");
    await page.goto("/admin");
    await page.waitForLoadState("networkidle").catch(() => undefined);

    await expect(page.getByText("Doanh thu 12 tháng gần nhất")).toBeVisible();
    await shoot(page, "79-admin-dashboard");

    await page.goto("/admin/orders");
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.locator('tr[role="link"]').first().click();
    await page.waitForURL(/\/admin\/orders\/.+/);
    await expect(page.getByText("Cập nhật trạng thái")).toBeVisible();

    await shoot(page, "80-admin-chi-tiet-don");
  });

  test("Khách hàng thường không vào được khu quản trị", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/admin");
    await page.waitForURL(/\/tai-khoan/);
    expect(page.url()).toContain("/tai-khoan");
  });
});

test.describe("Ảnh chụp các trang nội dung", () => {
  const PAGES = [
    { path: "/gioi-thieu", name: "81-gioi-thieu", heading: "biết kể chuyện" },
    { path: "/huong-dan", name: "82-huong-dan", heading: "LumiCal hoạt động thế nào?" },
    { path: "/lien-he", name: "83-lien-he", heading: "Kết nối cùng LumiCal" },
    { path: "/chinh-sach", name: "84-chinh-sach", heading: "" },
    { path: "/blog", name: "85-blog", heading: "" },
  ];

  for (const item of PAGES) {
    test("Trang " + item.path + " hiển thị đúng", async ({ page }) => {
      const response = await page.goto(item.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      if (item.heading) {
        await expect(page.getByText(item.heading, { exact: false }).first()).toBeVisible();
      }
      await shoot(page, item.name);
    });
  }
});
