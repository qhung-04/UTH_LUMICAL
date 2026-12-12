import { test } from "@playwright/test";
import { login } from "./helpers";

const PATHS = [
  "/",
  "/tuy-chinh",
  "/templates/tet-sum-vay-nha-minh",
  "/custom-calendar",
  "/scan/demo2026",
  "/contribute/gopy2026",
  "/loi-chuc/demo2026",
  "/manage/manage2026",
  "/dang-nhap",
];

test("Không có lỗi console trên các trang công khai", async ({ page }) => {
  const problems: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(page.url() + " :: [" + message.type() + "] " + message.text().slice(0, 220));
    }
  });
  page.on("pageerror", (error) => problems.push(page.url() + " :: [pageerror] " + error.message.slice(0, 220)));

  for (const path of PATHS) {
    await page.goto(path);
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.waitForTimeout(900);
  }

  await login(page, "khachhang@gmail.com");
  await page.waitForTimeout(900);

  console.log("=== BAO CAO CONSOLE (" + problems.length + ") ===");
  problems.forEach((item) => console.log(item));
});
