import { expect, test } from "@playwright/test";
import { jwtVerify, SignJWT } from "jose";

const DEV_SECRET = new TextEncoder().encode("postcraft-dev-secret");

test.describe("Phase 4 password recovery", () => {
  test("forgot and reset pages are private, no-store and absent from the sitemap", async ({ request }) => {
    const forgot = await request.get("/quen-mat-khau");
    expect(forgot.status()).toBe(200);
    expect(forgot.headers()["x-robots-tag"]).toContain("noindex");
    expect(forgot.headers()["x-robots-tag"]).toContain("nofollow");
    expect(forgot.headers()["cache-control"]).toContain("no-store");
    const forgotHtml = await forgot.text();
    expect(forgotHtml).toMatch(/<meta name="robots" content="noindex, nofollow"/);

    const reset = await request.get("/dat-lai-mat-khau");
    expect(reset.status()).toBe(200);
    expect(reset.headers()["x-robots-tag"]).toContain("noindex");
    expect(reset.headers()["cache-control"]).toContain("no-store");
    expect(reset.headers()["referrer-policy"]).toBe("no-referrer");
    const resetHtml = await reset.text();
    expect(resetHtml).toMatch(/<meta name="robots" content="noindex, nofollow"/);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/quen-mat-khau");
    expect(sitemap).not.toContain("/dat-lai-mat-khau");
  });

  test("login links to the bilingual forgot-password page", async ({ page }) => {
    await page.goto("/dang-nhap");
    await expect(page.getByRole("link", { name: "Quên mật khẩu?" })).toHaveAttribute("href", "/quen-mat-khau");
    await page.getByRole("link", { name: "Quên mật khẩu?" }).click();
    await expect(page.getByRole("heading", { name: "Quên mật khẩu?" })).toBeVisible();

    await page.getByRole("button", { name: "en" }).click();
    await expect(page.getByRole("heading", { name: "Forgot password?" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send reset instructions" })).toBeVisible();
  });

  test("forgot form renders the generic accepted response without exposing account state", async ({ page }) => {
    await page.route("**/api/auth/forgot-password", async (route) => {
      expect(route.request().postDataJSON()).toEqual({ email: "someone@example.com" });
      await route.fulfill({
        status: 202,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            message: "Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu sẽ được gửi đến email.",
          },
        }),
      });
    });

    await page.goto("/quen-mat-khau");
    await page.getByLabel("Email").fill("someone@example.com");
    await page.getByRole("button", { name: "Gửi hướng dẫn đặt lại mật khẩu" }).click();
    await expect(
      page.getByText("Nếu tài khoản tồn tại, hướng dẫn đặt lại mật khẩu sẽ được gửi đến email."),
    ).toBeVisible();
  });

  test("reset reads and scrubs the fragment, posts it once, and redirects only to login", async ({ page }) => {
    const rawToken = "A".repeat(43);
    await page.route("**/api/auth/reset-password", async (route) => {
      expect(route.request().postDataJSON()).toEqual({
        token: rawToken,
        password: "new-password-123",
        confirmPassword: "new-password-123",
      });
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { message: "Đã đặt lại mật khẩu. Vui lòng đăng nhập lại." },
        }),
      });
    });

    await page.goto(`/dat-lai-mat-khau#token=${rawToken}`);
    await expect(page).toHaveURL(/\/dat-lai-mat-khau$/);
    await page.getByLabel("Mật khẩu mới", { exact: true }).fill("new-password-123");
    await page.getByLabel("Xác nhận mật khẩu mới").fill("new-password-123");
    await page.getByRole("button", { name: "Đặt mật khẩu mới" }).click();
    await expect(page).toHaveURL(/\/dang-nhap\?reset=success$/);
    await expect(page.getByText("Đã đặt lại mật khẩu. Vui lòng đăng nhập bằng mật khẩu mới.")).toBeVisible();
  });

  test("invalid reset fragments are handled without API calls", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/auth/reset-password", async (route) => {
      calls += 1;
      await route.abort();
    });
    await page.goto("/dat-lai-mat-khau#token=invalid");
    await expect(page).toHaveURL(/\/dat-lai-mat-khau$/);
    await expect(page.getByText("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.")).toBeVisible();
    expect(calls).toBe(0);
  });

  test("legacy version zero works, password change rotates the current JWT, and the old JWT is rejected", async ({ page }) => {
    const email = `phase4-session-${Date.now()}@example.com`;
    const registration = await page.request.post("/api/auth/register", {
      data: { name: "Phase 4 Session", email, phone: "", password: "old-password-123" },
    });
    expect(registration.ok()).toBe(true);
    const registeredUser = (await registration.json()).data as {
      id: string;
      email: string;
      name: string;
      role: string;
    };

    const cookies = await page.context().cookies();
    const initialCookie = cookies.find((cookie) => cookie.name === "pc_session");
    expect(initialCookie).toBeTruthy();
    const initialPayload = (await jwtVerify(initialCookie!.value, DEV_SECRET)).payload;
    expect(initialPayload.sessionVersion).toBe(0);

    const legacyToken = await new SignJWT({
      id: registeredUser.id,
      email: registeredUser.email,
      name: registeredUser.name,
      role: registeredUser.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(DEV_SECRET);
    await page.context().addCookies([
      { name: "pc_session", value: legacyToken, url: "http://localhost:3200", httpOnly: true, sameSite: "Lax" },
    ]);
    expect((await (await page.request.get("/api/auth/me")).json()).data.email).toBe(email);

    const changed = await page.request.post("/api/auth/password", {
      data: {
        currentPassword: "old-password-123",
        newPassword: "new-password-123",
        confirmPassword: "new-password-123",
      },
    });
    expect(changed.ok()).toBe(true);
    const rotatedCookie = (await page.context().cookies()).find((cookie) => cookie.name === "pc_session");
    const rotatedPayload = (await jwtVerify(rotatedCookie!.value, DEV_SECRET)).payload;
    expect(rotatedPayload.sessionVersion).toBe(1);
    expect((await (await page.request.get("/api/auth/me")).json()).data.email).toBe(email);

    await page.context().addCookies([
      { name: "pc_session", value: legacyToken, url: "http://localhost:3200", httpOnly: true, sameSite: "Lax" },
    ]);
    expect((await (await page.request.get("/api/auth/me")).json()).data).toBeNull();

    await page.context().addCookies([
      { name: "pc_session", value: rotatedCookie!.value, url: "http://localhost:3200", httpOnly: true, sameSite: "Lax" },
    ]);
    expect((await (await page.request.get("/api/auth/me")).json()).data.email).toBe(email);
  });

  test("registration enforces the normalized password policy", async ({ request }) => {
    const tooShort = await request.post("/api/auth/register", {
      data: { name: "Short Password", email: `short-${Date.now()}@example.com`, phone: "", password: "1234567" },
    });
    expect(tooShort.status()).toBe(422);

    const tooLong = await request.post("/api/auth/register", {
      data: { name: "Long Password", email: `long-${Date.now()}@example.com`, phone: "", password: "x".repeat(129) },
    });
    expect(tooLong.status()).toBe(422);
  });

  test("private recovery pages are responsive and free of browser errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/quen-mat-khau");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.goto(`/dat-lai-mat-khau#token=${"E".repeat(43)}`);
    await expect(page.getByRole("heading", { name: "Đặt lại mật khẩu" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    expect(errors).toEqual([]);
  });
});
