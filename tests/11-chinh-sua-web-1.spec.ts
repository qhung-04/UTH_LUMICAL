import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { revealAll } from "./helpers";

const SHOT_DIR = path.join("screenshots", process.env.SHOT_DIR_NAME ?? "chinh-sua-web-1");
fs.mkdirSync(SHOT_DIR, { recursive: true });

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

test.describe("Chỉnh web 1 · trang công khai", () => {
  test("trang chủ theo quy trình Artivive, không còn khối tập thể", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "Đánh giá khách hàng" })).toBeVisible();
    await expect(page.getByText("Thước phim kỷ niệm liền mạch")).toBeVisible();
    await expect(page.getByText("Đặt lịch AR qua 5 bước")).toHaveCount(0);
    await expect(page.getByText("Lời chúc của cả tập thể trên một bộ lịch")).toHaveCount(0);
    await expect(page.getByText("Cả lớp chúc chung một tờ lịch")).toHaveCount(0);
    await expect(page.getByText("Không cần cài ứng dụng")).toHaveCount(0);
    await expect(page.locator("header input")).toHaveCount(0);
    await expect(page.locator('header a[href="/artivive"]').first()).toBeVisible();
    await expect(page.locator('header a[href="/tuy-chinh"]').filter({ hasText: "Thiết kế lịch" }).first()).toBeVisible();
    await expect(page.getByText("mời cả tập thể gửi lời chúc")).toHaveCount(0);
    await expect(page.getByText("120.000")).toBeVisible();
    await expect(page.getByText("111.000")).toBeVisible();
    await expect(page.getByText("106.000")).toBeVisible();
    await expect(page.getByText("Cả lớp 50 người gửi lời chúc thì làm thế nào?")).toHaveCount(0);
    await shot(page, "01-trang-chu");
  });

  test("gửi đánh giá thật từ trang chủ", async ({ page }) => {
    await page.goto("/#danh-gia");
    await page.getByRole("button", { name: "Viết đánh giá của bạn" }).click();
    const form = page.getByTestId("review-form");
    await form.getByLabel("Tên của bạn").fill("Kiểm thử Playwright");
    await form.getByLabel("Bạn tặng lịch cho ai").fill("Tặng bố mẹ");
    await form.getByLabel("Cảm nhận của bạn").fill("Giấy dày, màu in đẹp, quét Artivive lên video rất mượt.");
    await form.getByRole("button", { name: "Gửi đánh giá" }).click();
    await expect(page.getByText("Cảm ơn bạn, đánh giá đã được đăng.")).toBeVisible();
    await expect(page.getByTestId("review-list").getByText("Kiểm thử Playwright").first()).toBeVisible();
    await shot(page, "02-danh-gia-da-gui", false);
  });

  test("trang Artivive, giới thiệu, hướng dẫn, liên hệ, chính sách, blog", async ({ page }) => {
    await page.goto("/artivive");
    await expect(page.getByRole("link", { name: "Tải trên App Store" })).toHaveAttribute("href", /apps\.apple\.com/);
    await expect(page.getByRole("link", { name: "Tải trên Google Play" })).toHaveAttribute("href", /play\.google\.com/);
    await shot(page, "03-artivive");

    await page.goto("/gioi-thieu");
    await expect(page.getByText("Quà tặng vượt thời gian")).toBeVisible();
    await expect(page.getByText("Kết nối cả tập thể")).toHaveCount(0);
    await expect(page.getByText("lưu giữ lại giọng nói và video kỷ niệm")).toBeVisible();
    await shot(page, "04-gioi-thieu");

    await page.goto("/huong-dan");
    await expect(page.getByText("Tải ứng dụng Artivive miễn phí trên App Store hoặc Google Play.")).toBeVisible();
    await expect(page.getByText("Sáu bước tạo bộ lịch")).toBeVisible();
    await shot(page, "05-huong-dan");

    await page.goto("/lien-he");
    await expect(page.locator('main a[href="mailto:lumical.uth@gmail.com"]')).toBeVisible();
    await shot(page, "06-lien-he");

    await page.goto("/chinh-sach");
    await expect(page.getByText("khớp lệnh qua API")).toBeVisible();
    await expect(page.getByText("mời người khác gửi về")).toHaveCount(0);
    await shot(page, "07-chinh-sach");

    await page.goto("/blog");
    await expect(page.getByRole("link", { name: "Đọc tiếp" }).first()).toBeVisible();
    await expect(page.getByText("Nhận bản tin LumiCal")).toBeVisible();
    await shot(page, "08-blog-trong");
  });

  test("danh mục chỉ lọc theo dòng sản phẩm và giá theo dòng", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await expect(page.getByText("Dòng sản phẩm", { exact: true })).toBeVisible();
    await expect(page.getByText("Khoảng giá")).toHaveCount(0);
    await expect(page.getByText("Phong cách")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Lịch bỏ túi" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Thiết kế ngay" }).first()).toHaveAttribute("href", /custom-calendar\?template=/);
    await shot(page, "09-danh-muc");

    await page.goto("/tuy-chinh?line=MINI_STAND");
    await expect(page.getByText("120.000 ₫").first()).toBeVisible();
  });

  test("đăng nhập không còn tài khoản dùng thử", async ({ page }) => {
    await page.goto("/dang-nhap");
    await expect(page.getByText("Tài khoản dùng thử")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Quản trị viên" })).toHaveCount(0);
    await shot(page, "10-dang-nhap", false);
  });

  test("trang quét AR kiểu khung ảnh: tháng, bìa trước, bìa sau", async ({ page }) => {
    await page.goto("/scan/demo2026?m=1");
    await expect(page.getByTestId("ar-frame")).toBeVisible();
    await expect(page.getByTestId("date-empty").or(page.getByTestId("date-open")).or(page.getByTestId("date-locked")).first()).toBeVisible();
    await shot(page, "11-scan-thang");

    await page.goto("/scan/demo2026?view=tarot");
    await expect(page.getByTestId("tarot-panel")).toBeVisible();
    await page.getByRole("button", { name: "Rút quẻ hôm nay" }).click({ force: true });
    await expect(page.getByText(/Quẻ của ngày/)).toBeVisible();
    await shot(page, "12-scan-tarot", false);

    await page.goto("/scan/demo2026?view=recap");
    await expect(page.locator("body")).toBeVisible();
    await page.keyboard.press("Escape");
    await shot(page, "13-scan-recap", false);
  });
});

test.describe("Chỉnh web 1 · luồng khách hàng", () => {
  test("Thiết kế ngay vào thẳng bước đặt tên rồi Studio 4 tab", async ({ page }) => {
    await page.goto("/custom-calendar?template=tet-sum-vay-nha-minh");
    await expect(page.getByText("Đăng nhập để mở Studio")).toBeVisible();

    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar?template=tet-sum-vay-nha-minh");
    await expect(page.getByText("Bộ lịch của bạn")).toHaveCount(0);
    await expect(page.getByText("Ba bước là xong")).toHaveCount(0);
    await expect(page.getByText("Thông điệp đầu tháng")).toHaveCount(0);
    const form = page.getByTestId("new-project-form");
    await form.getByLabel(/Tên bộ lịch/).fill("Lịch kiểm thử Playwright");
    await shot(page, "14-dat-ten", false);
    await form.getByRole("button", { name: "Vào Studio thiết kế" }).click();
    await page.waitForURL(/\/custom-calendar\/[a-z0-9]+$/);

    await expect(page.getByTestId("studio-tab-cover")).toBeVisible();
    await expect(page.getByTestId("studio-tab-months")).toBeVisible();
    await expect(page.getByTestId("studio-tab-design")).toBeVisible();
    await expect(page.getByTestId("studio-tab-dates")).toBeVisible();
    await expect(page.getByText("Lời chúc", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Chia sẻ & AR")).toHaveCount(0);
    await expect(page.getByTestId("cover-front")).toBeVisible();
    await expect(page.getByTestId("cover-front")).toContainText("Đón nhận tarot ngày hôm nay của bạn nào");
    await expect(page.getByTestId("cover-back")).toBeVisible();
    await shot(page, "15-studio-trang-bia");

    await page.getByTestId("studio-next").click();
    await expect(page.getByText("Ảnh in trên thẻ")).toBeVisible();
    await expect(page.getByText("Chú thích in dưới ảnh")).toHaveCount(0);
    await expect(page.getByText("Lời chúc hiện trong AR")).toHaveCount(0);
    await expect(page.getByText("Khóa đến ngày")).toHaveCount(0);
    await expect(page.getByLabel("Liên kết Spotify")).toBeVisible();
    await shot(page, "16-studio-12-thang");

    await page.getByTestId("studio-next").click();
    await expect(page.getByRole("heading", { name: "Kiểu lịch" })).toBeVisible();
    await shot(page, "17-studio-kieu-lich");

    await page.getByTestId("studio-next").click();
    await page.getByTestId("add-special-date").click();
    await page.getByLabel(/Tên ngày/).fill("Ngày cưới bố mẹ");
    await page.getByLabel("Nhật ký ngắn").fill("Một ngày nắng đẹp.");
    await page.getByLabel(/Khóa ngày xem/).fill("2030-12-25");
    await page.getByRole("button", { name: "Thêm vào lịch" }).click();
    await expect(page.getByText("Ngày cưới bố mẹ")).toBeVisible();
    await expect(page.getByText(/Mở khóa/)).toBeVisible();
    await shot(page, "18-studio-ngay-ky-niem");

    await page.getByTestId("studio-next").click();
    await page.waitForURL(/\/checkout\//);
    await expect(page.getByText("bìa trước, 12 tháng, bìa sau")).toBeVisible();
    await page.getByLabel("Số điện thoại").fill("0123456789");
    await page.getByRole("button", { name: "Tỉnh / Thành phố" }).click();
    await page.getByLabel("Tìm tỉnh / thành phố").fill("hồ chí minh");
    await page.getByRole("option", { name: "Thành phố Hồ Chí Minh" }).click();
    await page.getByRole("button", { name: "Phường / Xã" }).click();
    await page.getByLabel("Tìm phường / xã").fill("bến thành");
    await page.getByRole("option", { name: "Phường Bến Thành" }).click();
    await page.getByLabel("Số nhà, tên đường").fill("12 Nguyễn Trãi");
    await expect(page.getByTestId("address-preview")).toContainText("12 Nguyễn Trãi, Phường Bến Thành, Thành phố Hồ Chí Minh");
    await page.getByRole("button", { name: "Tạo mã thanh toán VietQR" }).click();
    await expect(page.getByText(/phải đủ 10 số/)).toBeVisible();
    await shot(page, "19-checkout-loi-sdt");
  });

  test("tài khoản chứa mục Bộ lịch của bạn và mã PIN", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/tai-khoan#bo-lich");
    await expect(page.locator("#bo-lich")).toBeVisible();
    await expect(page.getByText("Mã PIN cập nhật từ xa").first()).toBeVisible();
    await shot(page, "20-tai-khoan");
  });
});

test.describe("Chỉnh web 1 · quản trị", () => {
  test("admin có mục Bài viết để tự đăng blog", async ({ page }) => {
    await login(page, "admin@postcraft.vn");
    await page.goto("/admin/posts");
    await expect(page.getByRole("button", { name: "Viết bài mới" })).toBeVisible();
    await page.getByRole("button", { name: "Viết bài mới" }).click();
    await expect(page.getByLabel("Tiêu đề", { exact: true })).toBeVisible();
    await shot(page, "21-admin-bai-viet");
  });
});
