import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("User settings", () => {
  test("unauthenticated users are redirected and the route is private", async ({ page }) => {
    const response = await page.goto("/tai-khoan/cai-dat");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page).toHaveURL(/\/dang-nhap\?next=%2Ftai-khoan%2Fcai-?dat/);

    const profile = await page.request.patch("/api/auth/me", { data: { name: "Unauthenticated" } });
    expect(profile.status()).toBe(401);
    const password = await page.request.post("/api/auth/password", {
      data: { currentPassword: "123456", newPassword: "settings-pass-123", confirmPassword: "settings-pass-123" },
    });
    expect(password.status()).toBe(401);
  });

  test("customer can update profile and the email field stays read-only", async ({ page }) => {
    const registration = await page.request.post("/api/auth/register", {
      data: {
        name: "Tài khoản kiểm thử",
        email: `settings-profile-${Date.now()}@example.com`,
        phone: "",
        password: "settings-profile-test-123",
      },
    });
    expect(registration.ok()).toBe(true);
    await page.goto("/tai-khoan/cai-dat");

    await page.locator('button[aria-expanded]').first().click();
    await expect(page.getByRole("link", { name: "Cài đặt" })).toHaveAttribute("href", "/tai-khoan/cai-dat");

    const email = page.locator("#settings-email");
    await expect(email).toHaveAttribute("readonly", "");
    const originalName = await page.locator("#settings-name").inputValue();
    const originalPhone = await page.locator("#settings-phone").inputValue();

    await page.locator("#settings-name").fill("Tài khoản đã cập nhật");
    await page.locator("#settings-phone").fill("0905666777");
    await page.getByRole("button", { name: "Lưu thông tin" }).click();
    await expect(page.getByText("Đã cập nhật thông tin tài khoản.")).toBeVisible();

    const updated = await page.request.patch("/api/auth/me", { data: { name: "Tài khoản đã cập nhật" } });
    expect(updated.ok()).toBe(true);
    expect(JSON.stringify(await updated.json())).not.toContain("password");

    const forbidden = await page.request.patch("/api/auth/me", {
      data: { name: "Should not apply", email: "attacker@example.com", role: "ADMIN", isBlocked: true },
    });
    expect(forbidden.status()).toBe(422);
    expect((await forbidden.json()).data).toBeUndefined();

    await page.locator("#settings-name").fill(originalName);
    await page.locator("#settings-phone").fill(originalPhone);
    await page.getByRole("button", { name: "Lưu thông tin" }).click();
    await expect(page.getByText("Đã cập nhật thông tin tài khoản.")).toBeVisible();
  });

  test("settings page remains usable on mobile without browser errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    const hydrationWarnings: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
      if (/hydration|server rendered|did not match/i.test(message.text())) hydrationWarnings.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));

    await login(page, "khachhang@gmail.com");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tai-khoan/cai-dat");
    await expect(page.getByRole("heading", { name: "Cài đặt" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    expect(consoleErrors).toEqual([]);
    expect(hydrationWarnings).toEqual([]);
  });

  test("password change verifies the current password and confirmation", async ({ page }) => {
    const originalPassword = "settings-old-123";
    const email = `settings-password-${Date.now()}@example.com`;
    const registration = await page.request.post("/api/auth/register", {
      data: { name: "Settings Password Test", email, phone: "", password: originalPassword },
    });
    expect(registration.ok()).toBe(true);
    await page.goto("/tai-khoan/cai-dat");

    const mismatch = await page.request.post("/api/auth/password", {
      data: { currentPassword: originalPassword, newPassword: "settings-pass-123", confirmPassword: "different-pass" },
    });
    expect(mismatch.status()).toBe(422);

    const wrongCurrent = await page.request.post("/api/auth/password", {
      data: { currentPassword: "wrong-password", newPassword: "settings-pass-123", confirmPassword: "settings-pass-123" },
    });
    expect(wrongCurrent.status()).toBe(422);

    const changed = await page.request.post("/api/auth/password", {
      data: { currentPassword: originalPassword, newPassword: "settings-pass-123", confirmPassword: "settings-pass-123" },
    });
    expect(changed.ok()).toBe(true);
    expect(JSON.stringify(await changed.json())).not.toContain("password");

    const restored = await page.request.post("/api/auth/password", {
      data: { currentPassword: "settings-pass-123", newPassword: originalPassword, confirmPassword: originalPassword },
    });
    expect(restored.ok()).toBe(true);
  });
});
