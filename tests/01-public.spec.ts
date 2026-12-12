import { expect, test } from "@playwright/test";
import { shoot } from "./helpers";

test.describe("Trang công khai", () => {
  test("01 Trang chủ hiển thị đủ các phân đoạn", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Gói trọn ký ức");
    await expect(page.getByRole("heading", { name: /mẫu lịch, chọn một mẫu rồi/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Đã có .* bộ lịch được tặng đi/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Đặt lịch AR qua 5 bước" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Quy cách in ấn" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Bảng giá", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Câu hỏi thường gặp" })).toBeVisible();
    await shoot(page, "01-trang-chu");
  });

  test("02 Ống kính AR trên trang chủ phản ứng với chuột", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("video").first()).toBeVisible();
    await page.mouse.move(1000, 450);
    await page.mouse.move(1050, 520, { steps: 12 });
    await page.waitForTimeout(600);
    await expect(page.getByText(/nhận diện ảnh in/)).toBeVisible();
    await shoot(page, "02-ong-kinh-ar");
  });

  test("03 Thư viện mẫu, bộ lọc và sắp xếp", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await expect(page.locator("h1")).toContainText("Danh mục sản phẩm");
    await expect(page.getByRole("heading", { name: "Tết Sơn Mài" })).toBeVisible();
    await shoot(page, "03-thu-vien-mau");

    await page.getByText("Mùa xuân", { exact: true }).click();
    await page.waitForURL(/season=SPRING/);
    await expect(page.getByText(/mẫu phù hợp/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tết Sơn Mài" })).toBeVisible();
    await shoot(page, "04-thu-vien-loc");
  });

  test("04b Sắp xếp theo giá", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await page.getByLabel("Sắp xếp").selectOption("price-asc");
    await page.waitForTimeout(1500);
    const prices = await page.locator(".price").allInnerTexts();
    const numbers = prices.map((text) => Number(text.replace(/[^0-9]/g, ""))).filter((value) => value > 1000);
    expect(numbers.length).toBeGreaterThan(1);
    expect(numbers[0]).toBeLessThanOrEqual(numbers[numbers.length - 1]);
  });

  test("04c Tìm kiếm từ header", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Tìm mẫu lịch").fill("kỷ yếu");
    await page.getByRole("button", { name: "Tìm" }).click();
    await page.waitForURL(/\/tuy-chinh\?q=/);
    await expect(page.locator("h1")).toContainText("Kết quả cho");
  });

  test("05 Chi tiết mẫu lịch", async ({ page }) => {
    await page.goto("/templates/tet-sum-vay-nha-minh");
    await expect(page.locator("h1")).toContainText("Tết Sơn Mài");
    await expect(page.getByRole("button", { name: "Bố cục 12 tháng" })).toBeVisible();
    await shoot(page, "05-chi-tiet-mau");

    await page.getByRole("button", { name: "Quy cách in ấn" }).click();
    await expect(page.getByRole("cell", { name: /Bìa C300/ })).toBeVisible();
  });

  test("06 Đăng nhập và đăng ký", async ({ page }) => {
    await page.goto("/dang-nhap");
    await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    await shoot(page, "06-dang-nhap");

    await page.goto("/dang-ky");
    await expect(page.getByRole("heading", { name: "Tạo tài khoản" })).toBeVisible();
    await shoot(page, "07-dang-ky");
  });

  test("08 Trang thiết kế khi chưa đăng nhập", async ({ page }) => {
    await page.goto("/custom-calendar");
    await expect(page.getByText("Đăng nhập để mở Studio")).toBeVisible();
    await shoot(page, "08-thiet-ke-chua-dang-nhap");
  });
});
