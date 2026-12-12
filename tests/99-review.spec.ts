import { test } from "@playwright/test";
import { login, revealAll } from "./helpers";

const REVIEW_DIR = "screenshots/review";

const PUBLIC_TARGETS = [
  { path: "/", name: "home", frames: 8 },
  { path: "/tuy-chinh", name: "templates", frames: 3 },
  { path: "/templates/tet-sum-vay-nha-minh", name: "template-detail", frames: 4 },
  { path: "/scan/demo2026", name: "scan", frames: 3 },
  { path: "/contribute/gopy2026", name: "contribute", frames: 3 },
  { path: "/manage/manage2026", name: "manage", frames: 1 },
  { path: "/loi-chuc/demo2026", name: "wishboard", frames: 2 },
];

const CUSTOMER_TARGETS = [
  { path: "/tai-khoan", name: "account", frames: 3 },
  { path: "/custom-calendar", name: "studio-list", frames: 2 },
];

const ADMIN_TARGETS = [
  { path: "/admin", name: "admin-home", frames: 2 },
  { path: "/admin/orders", name: "admin-orders", frames: 2 },
  { path: "/admin/templates", name: "admin-templates", frames: 2 },
];

async function capture(page: import("@playwright/test").Page, targets: { path: string; name: string; frames: number }[]) {
  for (const target of targets) {
    await page.goto(target.path);
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await revealAll(page);

    for (let index = 0; index < target.frames; index += 1) {
      await page.evaluate((offset) => window.scrollTo(0, offset * window.innerHeight * 0.92), index);
      await page.waitForTimeout(550);
      await page.screenshot({ path: REVIEW_DIR + "/" + target.name + "-" + index + ".png" });
    }
  }
}

test("Chụp khung soát thiết kế trang công khai", async ({ page }) => {
  await capture(page, PUBLIC_TARGETS);
});

test("Chụp khung soát thiết kế khu khách hàng", async ({ page }) => {
  await login(page, "khachhang@gmail.com");
  await capture(page, CUSTOMER_TARGETS);
});

test("Chụp khung soát thiết kế khu quản trị", async ({ page }) => {
  await login(page, "admin@postcraft.vn");
  await capture(page, ADMIN_TARGETS);
});
