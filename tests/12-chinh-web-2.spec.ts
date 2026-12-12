import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { revealAll } from "./helpers";

const SHOT_DIR = path.join("screenshots", process.env.SHOT_DIR_NAME ?? "chinh-web-2");
fs.mkdirSync(SHOT_DIR, { recursive: true });
const IS_LOCAL = !process.env.BASE_URL || /localhost|127\.0\.0\.1/.test(process.env.BASE_URL);

const HOME_TEMPLATE_NAMES = [
  "Tết Sum Vầy Nhà Mình",
  "Gia Đình Áo Dài",
  "Mẹ Và Con Gái",
  "Album Ba Thế Hệ",
  "Nhật Ký Của Con",
  "Thanh Xuân Của Tôi",
];

const OLD_TEMPLATE_NAMES = [
  "Tết Sơn Mài",
  "Mai Vàng Phương Nam",
  "Đào Phai Miền Bắc",
  "Bàn Lật Công Sở",
  "Quán Nhậu Lên Đèn",
  "Poster Showroom Nội Thất",
  "Hà Giang Cao Nguyên Đá",
  "Bloc Siêu Đại Phong Thủy",
];

async function shot(page: Page, name: string, fullPage = true) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
  if (fullPage) await revealAll(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOT_DIR, name + ".png"), fullPage });
}

async function login(page: Page, email: string) {
  const response = await page.request.post("/api/auth/login", { data: { email, password: "123456" } });
  expect(response.ok()).toBeTruthy();
}

async function demoProject(page: Page) {
  const response = await page.request.get("/api/projects");
  const result = await response.json();
  const project = (result.data as { id: string; shareToken: string }[]).find((item) => item.shareToken === "demo2026");
  expect(project, "Tài khoản khách phải có bộ lịch demo2026").toBeTruthy();
  return project!;
}

test.describe("Chỉnh web 2 · ảnh và tên mẫu theo chủ đề gia đình", () => {
  test("trang chủ: 6 ảnh kho mẫu là ảnh gia đình, cá nhân", async ({ page }) => {
    await page.goto("/");
    const block = page.locator("section").filter({ hasText: "Kho mẫu tùy chỉnh" }).first();
    await block.scrollIntoViewIfNeeded();
    const images = block.locator('a[href^="/templates/"] img');
    await expect(images).toHaveCount(6);
    expect(await images.evaluateAll((items) => items.map((item) => item.getAttribute("alt")))).toEqual(HOME_TEMPLATE_NAMES);
    await expect
      .poll(() =>
        images.evaluateAll((items) =>
          items.every((item) => (item as HTMLImageElement).complete && (item as HTMLImageElement).naturalWidth > 0),
        ),
      )
      .toBeTruthy();
    await block.screenshot({ path: path.join(SHOT_DIR, "01-trang-chu-kho-mau.png") });
  });

  test("danh mục: tên mẫu mới, không còn tên cũ, slug cũ tự chuyển hướng", async ({ page }) => {
    for (const pageNumber of [1, 2, 3]) {
      await page.goto("/tuy-chinh" + (pageNumber > 1 ? "?page=" + pageNumber : ""));
      for (const oldName of OLD_TEMPLATE_NAMES) {
        await expect(page.getByText(oldName, { exact: true })).toHaveCount(0);
      }
      if (pageNumber === 1) {
        for (const name of HOME_TEMPLATE_NAMES) await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
        await shot(page, "02-danh-muc");
      }
    }

    await page.goto("/templates/tet-son-mai");
    await expect(page).toHaveURL(/\/templates\/tet-sum-vay-nha-minh$/);
    await expect(page.getByRole("heading", { level: 1, name: "Tết Sum Vầy Nhà Mình" })).toBeVisible();
    await shot(page, "03-chi-tiet-mau");
  });
});

test.describe("Chỉnh web 2 · QR nhỏ trên từng tờ tháng", () => {
  test("Studio và xem trước 3D: mỗi tháng một QR mở đúng ngày kỷ niệm tháng đó", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    const project = await demoProject(page);

    await page.goto("/custom-calendar/" + project.id);
    await page.getByTestId("studio-tab-months").click();
    const monthQrs = page.locator('img[alt="Mã QR xem nội dung AR"]');
    await expect(monthQrs).toHaveCount(12);
    const sources = await monthQrs.evaluateAll((items) => items.map((item) => decodeURIComponent(item.getAttribute("src") ?? "")));
    sources.forEach((source, index) => expect(source).toContain("/scan/demo2026?m=" + (index + 1)));
    await shot(page, "04-studio-qr-tung-thang", false);

    await page.goto("/checkout/" + project.id);
    await page.getByTitle("Tháng Một", { exact: true }).click();
    const canvas = page.locator("canvas").first();
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(4500);
    await canvas.screenshot({ path: path.join(SHOT_DIR, "05-3d-thang-1-co-qr.png") });

    await page.getByTitle("Tháng Sáu", { exact: true }).click();
    await page.waitForTimeout(2500);
    await canvas.screenshot({ path: path.join(SHOT_DIR, "06-3d-thang-6-co-qr.png") });

    await page.goto("/scan/demo2026?m=1");
    await expect(page.getByText("Ngày kỷ niệm tháng này")).toBeVisible();
  });

  test("bản in 300 DPI: QR từng thẻ gắn đúng tháng", async ({ page }) => {
    test.skip(!IS_LOCAL, "Chỉ kiểm tra khu quản trị trên máy local");
    await login(page, "admin@postcraft.vn");
    await page.goto("/admin/orders");
    await page.locator('tr[role="link"]').first().click();
    await page.waitForURL(/\/admin\/orders\/[a-z0-9]+$/);
    const orderId = new URL(page.url()).pathname.split("/").pop();
    await page.goto("/admin/print/" + orderId);
    const printQrs = page.locator('img[alt^="Mã quét ngày kỷ niệm tháng"]');
    await expect(printQrs).toHaveCount(12);
    const sources = await printQrs.evaluateAll((items) => items.map((item) => decodeURIComponent(item.getAttribute("src") ?? "")));
    sources.forEach((source, index) => expect(source).toMatch(new RegExp("\\?m=" + (index + 1) + "$")));
  });
});

test.describe("Chỉnh web 2 · QR thanh toán", () => {
  test("hiện QR Vietcombank của chủ shop kèm đúng tài khoản", async ({ page }) => {
    test.skip(!IS_LOCAL, "Chỉ tạo đơn thử trên máy local");
    await login(page, "khachhang@gmail.com");
    const project = await demoProject(page);
    await page.goto("/checkout/" + project.id);

    await page.getByLabel("Số điện thoại").fill("0905123456");
    await page.getByRole("button", { name: "Tỉnh / Thành phố" }).click();
    await page.getByLabel("Tìm tỉnh / thành phố").fill("hồ chí minh");
    await page.getByRole("option", { name: "Thành phố Hồ Chí Minh" }).click();
    await page.getByRole("button", { name: "Phường / Xã" }).click();
    await page.getByLabel("Tìm phường / xã").fill("bến thành");
    await page.getByRole("option", { name: "Phường Bến Thành" }).click();
    await page.getByLabel("Số nhà, tên đường").fill("12 Nguyễn Trãi");
    await page.getByRole("button", { name: "Tạo mã thanh toán VietQR" }).click();

    const qr = page.getByTestId("payment-qr");
    await expect(qr).toBeVisible();
    const source = decodeURIComponent((await qr.getAttribute("src")) ?? "");
    expect(source).toContain("/image/970436-1046963816-");
    expect(source).toContain("accountName=LUONG TIEU AN");
    const account = page.getByTestId("payment-account");
    await expect(account).toContainText("Vietcombank");
    await expect(account).toContainText("1046963816");
    await expect(account).toContainText("LUONG TIEU AN");
    await expect(page.getByText("Tài khoản nhận tiền chưa được cấu hình", { exact: false })).toHaveCount(0);
    await qr.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOT_DIR, "07-thanh-toan-qr-vietcombank.png") });
  });
});
