import { expect, test } from "@playwright/test";
import { login, shoot, waitPatch } from "./helpers";
import { monthEvents, solarToLunar, yearCanChi } from "../src/lib/lunar";

test.describe("Lịch Việt Nam và tùy chọn mẫu", () => {
  test("44 Thuật toán âm lịch khớp mốc đã biết", async () => {
    expect(solarToLunar(17, 2, 2026)).toMatchObject({ day: 1, month: 1 });
    expect(solarToLunar(29, 1, 2025)).toMatchObject({ day: 1, month: 1 });
    expect(solarToLunar(10, 2, 2024)).toMatchObject({ day: 1, month: 1 });
    expect(solarToLunar(6, 10, 2025)).toMatchObject({ day: 15, month: 8 });

    expect(yearCanChi(2024)).toBe("Giáp Thìn");
    expect(yearCanChi(2025)).toBe("Ất Tỵ");
    expect(yearCanChi(2026)).toBe("Bính Ngọ");

    const feb = monthEvents(2026, 2);
    expect(feb.find((event) => event.name === "Mùng Một Tết")?.day).toBe(17);
    const sep = monthEvents(2026, 9);
    expect(sep.find((event) => event.name === "Quốc khánh")?.day).toBe(2);
  });

  test("45 Thẻ lịch in kèm âm lịch, can chi và chủ nhật đỏ", async ({ page }) => {
    await page.goto("/templates/tet-sum-vay-nha-minh");
    await expect(page.getByText(/Âm lịch tháng \d+ · năm/).first()).toBeVisible();
    await expect(page.getByText("Tết Dương lịch", { exact: false }).first()).toBeVisible();
    await shoot(page, "44-the-lich-am-lich");
  });

  test("46 Lọc theo dòng lịch bloc", async ({ page }) => {
    await page.goto("/tuy-chinh?line=BLOC");
    await expect(page.getByRole("heading", { name: "Bloc Siêu Đại Truyền Thống" })).toBeVisible();
    await expect(page.getByText("365 tờ").first()).toBeVisible();
    await shoot(page, "45-lich-bloc");
  });

  test("47 Lọc theo bố cục", async ({ page }) => {
    await page.goto("/tuy-chinh?layout=PHOTO_FULL");
    await expect(page.getByText(/mẫu phù hợp/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mai Vàng Phương Nam" })).toBeVisible();
  });

  test("48 Thư viện có đủ 180 mẫu và 7 dòng sản phẩm", async ({ page }) => {
    await page.goto("/tuy-chinh");
    await expect(page.getByText("180 mẫu phù hợp")).toBeVisible();
    for (const line of [
      "Lịch thẻ đế gỗ",
      "Lịch bàn lật lò xo",
      "Lịch bloc xé ngày",
      "Lịch treo poster",
      "Lịch treo 7 tờ",
      "Lịch mini để bàn",
      "Lịch bỏ túi",
    ]) {
      await expect(page.getByText(line, { exact: true }).first()).toBeVisible();
    }
    await shoot(page, "46-thu-vien-180-mau");
  });

  test("49 Tab Kiểu lịch đổi bố cục và màu", async ({ page }) => {
    await login(page, "khachhang@gmail.com");
    await page.goto("/custom-calendar");
    await page.getByText("Lịch kỷ niệm nhà mình 2026").first().click();
    await page.waitForURL(/\/custom-calendar\/.+/);

    await page.getByRole("button", { name: "Kiểu lịch" }).click();
    await expect(page.getByRole("heading", { name: "Kiểu lịch" })).toBeVisible();
    await shoot(page, "47-studio-kieu-lich");

    const savedLayout = waitPatch(page);
    await page.getByRole("button", { name: "Ảnh tràn nền" }).click();
    await expect(page.getByText("Bố cục đang chọn: Ảnh tràn nền")).toBeVisible({ timeout: 20000 });
    expect((await savedLayout).ok()).toBe(true);

    const savedAccent = waitPatch(page);
    await page.getByRole("button", { name: "Màu nhấn Xanh ngọc" }).click();
    expect((await savedAccent).ok()).toBe(true);
    await expect(page.getByText(/đã lưu lúc/)).toBeVisible({ timeout: 20000 });
    await shoot(page, "48-studio-doi-bo-cuc");

    await page.reload();
    await page.getByRole("button", { name: "Kiểu lịch" }).click();
    await expect(page.getByText("Bố cục đang chọn: Ảnh tràn nền")).toBeVisible({ timeout: 20000 });
  });
});

test.describe("Bố cục thẻ lịch", () => {
  test("54 Đủ 13 bố cục và mỗi bố cục đều có mẫu", async ({ page }) => {
    const layouts = [
      ["PHOTO_TOP", "Ảnh trên, lịch dưới"],
      ["CALENDAR_TOP", "Lịch trên, ảnh dưới"],
      ["PHOTO_LEFT", "Ảnh trái, lịch phải"],
      ["PHOTO_RIGHT", "Ảnh phải, lịch trái"],
      ["PHOTO_FULL", "Ảnh tràn nền"],
      ["PHOTO_SPLIT", "Hai ảnh ghép"],
      ["GRID_QUARTER", "Bốn ảnh ô vuông"],
      ["POLAROID", "Ảnh kiểu Polaroid"],
      ["STRIP_FILM", "Dải phim ba ảnh"],
      ["CIRCLE_PHOTO", "Ảnh bo tròn"],
      ["TWO_MONTH", "Hai tháng một tờ"],
      ["SIDE_NOTES", "Lịch kèm cột ghi chú"],
      ["BLOC_DAY", "Bloc số ngày lớn"],
    ];

    for (const [value, label] of layouts) {
      await page.goto("/tuy-chinh?layout=" + value);
      const count = page.getByText(/\d+ mẫu phù hợp/);
      await expect(count, "bộ lọc " + label + " lỗi").toBeVisible();
      const text = (await count.textContent()) ?? "";
      const found = Number(text.replace(/\D/g, ""));
      expect(found, "bố cục " + label + " không có mẫu nào").toBeGreaterThan(0);
    }
  });

  test("55 Lịch treo 7 tờ dùng bố cục hai tháng một tờ", async ({ page }) => {
    await page.goto("/tuy-chinh?line=WALL_7SHEET");
    await expect(page.getByRole("heading", { name: "Treo Tường 7 Tờ Phong Cảnh" })).toBeVisible();
    await expect(page.getByText("Tháng Hai").first()).toBeVisible();
  });

  test("56 Lịch bàn có cột ghi chú trong tháng", async ({ page }) => {
    await page.goto("/tuy-chinh?layout=SIDE_NOTES");
    await expect(page.getByText("Ghi chú trong tháng").first()).toBeVisible();
  });
});
