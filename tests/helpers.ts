import type { Page } from "@playwright/test";

export const SHOT_DIR = "screenshots";

export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    const height = document.body.scrollHeight;
    for (let y = 0; y < height; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 260));
  });
}

export async function shoot(page: Page, name: string) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await revealAll(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: SHOT_DIR + "/" + name + ".png", fullPage: true });
}

export async function login(page: Page, email: string, password = "123456") {
  await page.goto("/dang-nhap");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(tai-khoan|admin)/, { timeout: 45000, waitUntil: "commit" });
  await page.waitForLoadState("domcontentloaded");
}

export async function logout(page: Page) {
  await page.request.post("/api/auth/logout");
  await page.context().clearCookies();
}

export function waitPatch(page: Page) {
  return page.waitForResponse(
    (response) => response.url().includes("/api/projects/") && response.request().method() === "PATCH",
    { timeout: 30000 },
  );
}
