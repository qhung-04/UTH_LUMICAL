import { expect, test } from "@playwright/test";
import path from "path";
import { shoot } from "./helpers";

const TARGET_VIDEO = path.resolve("tests/fixtures/ar-target.y4m");

test.use({
  permissions: ["camera", "microphone"],
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--use-file-for-fake-video-capture=" + TARGET_VIDEO,
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

test("57 Camera thật mở được và trả về luồng video", async ({ page }) => {
  await page.goto("/scan/demo2026");

  const result = await page.evaluate(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    const track = stream.getVideoTracks()[0];
    const settings = track.getSettings();
    const info = { live: track.readyState === "live", width: settings.width ?? 0, height: settings.height ?? 0 };
    stream.getTracks().forEach((item) => item.stop());
    return info;
  });

  expect(result.live).toBe(true);
  expect(result.width).toBeGreaterThan(0);
  expect(result.height).toBeGreaterThan(0);
});

test("58 Tháng không có tệp nhận diện chạy chế độ camera trực tiếp", async ({ page }) => {
  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "03" }).first().click();
  await page.waitForTimeout(600);

  await page.getByRole("button", { name: /Camera/ }).click();
  await expect(page.getByRole("button", { name: /Tắt/ })).toBeVisible({ timeout: 30000 });

  const playing = await page.evaluate(() => {
    const video = document.querySelector("video");
    if (!video) return { hasStream: false, ready: 0 };
    return { hasStream: video.srcObject !== null, ready: video.readyState };
  });
  expect(playing.hasStream).toBe(true);

  await expect(page.locator(".animate-scan-sweep").first()).toBeVisible();
  await shoot(page, "50-ar-camera-truc-tiep");
});

test("59 MindAR nạp được và nhận diện đúng tờ lịch in", async ({ page }) => {
  const failures: string[] = [];
  page.on("requestfailed", (request) => {
    if (/aframe|mindar|\.mind/.test(request.url())) failures.push(request.url());
  });

  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "01" }).first().click();
  await page.waitForTimeout(600);

  await page.getByRole("button", { name: /Camera/ }).click();

  await expect(page.getByText(/Đang tìm tờ lịch tháng 1/)).toBeVisible({ timeout: 20000 });

  await page.waitForFunction(() => Boolean((window as unknown as { AFRAME?: unknown }).AFRAME), null, {
    timeout: 90000,
  });
  await expect(page.locator("a-scene")).toBeAttached({ timeout: 60000 });
  await expect(page.locator("#mindar-anchor")).toBeAttached({ timeout: 60000 });

  await expect(page.getByText(/Đã bắt được tờ lịch/)).toBeVisible({ timeout: 120000 });

  const anchorState = await page.evaluate(() => {
    const anchor = document.querySelector("#mindar-anchor") as (Element & { object3D?: { visible: boolean } }) | null;
    const assetVideo = document.querySelector("a-assets video") as HTMLVideoElement | null;
    const canvas = document.querySelector("canvas.a-canvas") as HTMLCanvasElement | null;
    return {
      anchorVisible: anchor?.object3D?.visible ?? false,
      videoPlaying: assetVideo ? !assetVideo.paused && assetVideo.currentTime > 0 : false,
      canvasSize: canvas ? canvas.width * canvas.height : 0,
    };
  });

  expect(anchorState.anchorVisible, "MindAR chưa bật hiển thị vật thể neo").toBe(true);
  expect(anchorState.videoPlaying, "video neo trên tờ lịch chưa phát").toBe(true);
  expect(anchorState.canvasSize, "chưa dựng được canvas AR").toBeGreaterThan(0);

  await shoot(page, "51-ar-nhan-dien-thanh-cong");

  expect(failures, "tài nguyên AR tải lỗi: " + failures.join(", ")).toHaveLength(0);
});

test("60 Ngừng quét thì tắt hẳn camera", async ({ page }) => {
  await page.goto("/scan/demo2026");
  await page.getByRole("button", { name: "03" }).first().click();
  await page.getByRole("button", { name: /Camera/ }).click();
  await expect(page.getByRole("button", { name: /Tắt/ })).toBeVisible({ timeout: 30000 });

  await page.getByRole("button", { name: /Tắt/ }).click();
  await expect(page.getByRole("button", { name: /Camera/ })).toBeVisible();

  const stopped = await page.evaluate(() => {
    const video = document.querySelector("video");
    return video ? video.srcObject === null : true;
  });
  expect(stopped).toBe(true);
});
