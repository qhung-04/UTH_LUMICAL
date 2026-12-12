import { expect, test } from "@playwright/test";
import path from "path";
import { shoot } from "./helpers";

const BLANK_VIDEO = path.resolve("tests/fixtures/blank.y4m");

test.use({
  permissions: ["camera", "microphone"],
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--use-file-for-fake-video-capture=" + BLANK_VIDEO,
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

test("61 Video AR phát được và bật tắt tiếng", async ({ page }) => {
  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "02" }).first().click();
  await page.waitForTimeout(1200);

  const before = await page.evaluate(() => {
    const video = document.querySelector("video:not([playsinline][muted]):last-of-type") as HTMLVideoElement | null;
    const all = Array.from(document.querySelectorAll("video")) as HTMLVideoElement[];
    const target = all.find((item) => item.src && item.src.includes("cloudinary"));
    return { found: Boolean(target), muted: target?.muted ?? null, src: target?.src ?? "" };
  });
  expect(before.found, "không tìm thấy video AR").toBe(true);
  expect(before.muted).toBe(true);

  await page.getByRole("button", { name: "Bật tiếng" }).click();
  await page.waitForTimeout(500);

  const after = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll("video")) as HTMLVideoElement[];
    const target = all.find((item) => item.src && item.src.includes("cloudinary"));
    return { muted: target?.muted ?? null, playing: target ? !target.paused : false };
  });
  expect(after.muted).toBe(false);
  expect(after.playing).toBe(true);
});

test("62 Nghe lời chúc ghi âm", async ({ page }) => {
  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "02" }).first().click();
  await page.waitForTimeout(800);

  await page.getByRole("button", { name: /Nghe lời chúc/ }).click();
  await expect(page.getByText("Đang phát lời chúc")).toBeVisible({ timeout: 15000 });

  const audio = await page.evaluate(() => {
    const item = document.querySelector("audio") as HTMLAudioElement | null;
    return { exists: Boolean(item), paused: item?.paused ?? true, src: item?.src ?? "" };
  });
  expect(audio.exists).toBe(true);
  expect(audio.paused).toBe(false);
});

test("63 Thả tim ghi nhận về máy chủ", async ({ page }) => {
  const posts: number[] = [];
  page.on("response", (response) => {
    if (response.url().includes("/api/reactions")) posts.push(response.status());
  });

  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "Thả tim" }).click();
  await expect(page.getByText(/lượt thả tim/)).toBeVisible({ timeout: 20000 });

  expect(posts.length).toBeGreaterThan(0);
  expect(posts[0]).toBe(200);
});

test("64 Lượt quét được ghi log", async ({ page }) => {
  const logs: number[] = [];
  page.on("response", (response) => {
    if (response.url().includes("/api/scan-log")) logs.push(response.status());
  });

  await page.goto("/scan/demo2026");
  await page.waitForTimeout(2500);
  expect(logs.length).toBeGreaterThan(0);
  expect(logs[0]).toBe(200);
});

test("65 Rút quẻ Tarot gọi API và hiện lá bài", async ({ page }) => {
  await page.goto("/scan/demo2026");

  const isCurrent = await page.getByRole("button", { name: /Rút quẻ/ }).count();
  if (isCurrent === 0) {
    test.skip(true, "Bộ lịch demo là năm 2026, tab tháng hiện tại không trùng nên không có nút rút quẻ");
    return;
  }

  await page.getByRole("button", { name: /Rút quẻ/ }).click();
  await expect(page.getByText(/Rút lá khác/)).toBeVisible({ timeout: 20000 });
  await shoot(page, "52-ar-rut-que");
});

test("66 Xem lại hành trình cả năm", async ({ page }) => {
  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: /Xem lại hành trình/ }).click();
  await expect(page.getByRole("button", { name: "Tạm dừng" })).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(1500);
  await shoot(page, "53-ar-xem-lai-nam");
  await page.getByRole("button", { name: "Đóng" }).click();
  await expect(page.getByRole("button", { name: "Tạm dừng" })).toBeHidden();
});

test("67 Ghi âm bằng micro trong cổng đóng góp", async ({ page }) => {
  await page.goto("/contribute/gopy2026");

  const supported = await page.evaluate(() => {
    const devices = navigator.mediaDevices as MediaDevices | undefined;
    return Boolean(devices && typeof devices.getUserMedia === "function" && typeof window.MediaRecorder === "function");
  });
  expect(supported).toBe(true);

  await page.getByRole("button", { name: /Bắt đầu ghi/ }).click();
  await expect(page.getByRole("button", { name: /Dừng ghi/ })).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/\/ 02:00/)).toBeVisible();
  await page.waitForTimeout(2000);
  await page.getByRole("button", { name: /Dừng ghi/ }).click();
  await shoot(page, "54-ghi-am-micro");
});
