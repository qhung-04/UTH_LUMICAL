import { expect, test } from "@playwright/test";

test.describe("Third-party integrations", () => {
  test("newsletter endpoint validates input before contacting Mailchimp", async ({ request }) => {
    const response = await request.post("/api/newsletter", { data: { email: "not-an-email", website: "" } });
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body).toEqual({ success: false, message: "Vui lòng nhập địa chỉ email hợp lệ." });
  });

  test("newsletter endpoint rejects an oversized body", async ({ request }) => {
    const response = await request.post("/api/newsletter", {
      data: { email: "hello@example.com", website: "x".repeat(2_048) },
    });
    expect(response.status()).toBe(413);
    expect(await response.json()).toEqual({ success: false, message: "Yêu cầu không hợp lệ." });
  });

  test("newsletter form uses the internal API and renders a stable success message", async ({ page }) => {
    await page.route("**/api/newsletter", async (route) => {
      const requestBody = route.request().postDataJSON();
      expect(requestBody).toEqual({ email: "hello@example.com", website: "" });
      await route.fulfill({
        status: 202,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { message: "Vui lòng kiểm tra hộp thư để xác nhận đăng ký." },
        }),
      });
    });

    await page.goto("/blog");
    await page.getByLabel("Địa chỉ email").fill("hello@example.com");
    await page.getByRole("button", { name: "Đăng ký" }).click();
    await expect(page.getByText("Vui lòng kiểm tra hộp thư để xác nhận đăng ký.")).toBeVisible();
    await expect(page.getByLabel("Địa chỉ email")).toHaveValue("");
  });

  test("analytics is not loaded by the development server", async ({ request }) => {
    const html = await (await request.get("/")).text();
    expect(html).not.toContain("googletagmanager.com/gtag/js");
  });

  test("Google verification metadata is rendered when configured", async ({ request }) => {
    test.skip(!process.env.GOOGLE_SITE_VERIFICATION, "GOOGLE_SITE_VERIFICATION is not configured for this run");
    const html = await (await request.get("/")).text();
    expect(html).toContain(
      'name="google-site-verification" content="' + process.env.GOOGLE_SITE_VERIFICATION + '"',
    );
  });

  test("production analytics sends one pageview per public route and skips private routes", async ({ page }) => {
    test.skip(process.env.EXPECT_PRODUCTION_ANALYTICS !== "1", "Production analytics smoke test is opt-in");
    const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    expect(measurementId).toBeTruthy();

    await page.route("https://www.googletagmanager.com/**", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(1);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const dataLayer = (window as Window & { dataLayer?: unknown[][] }).dataLayer ?? [];
          return dataLayer.filter((entry) => entry[0] === "event" && entry[1] === "page_view").length;
        }),
      )
      .toBe(1);

    await page.getByRole("link", { name: "Đăng nhập" }).first().click();
    await expect(page).toHaveURL(/\/dang-nhap$/);
    await expect
      .poll(() =>
        page.evaluate((id) => Boolean((window as unknown as Record<string, unknown>)["ga-disable-" + id]), measurementId),
      )
      .toBe(true);
    expect(
      await page.evaluate(() => {
        const dataLayer = (window as Window & { dataLayer?: unknown[][] }).dataLayer ?? [];
        return dataLayer.filter((entry) => entry[0] === "event" && entry[1] === "page_view").length;
      }),
    ).toBe(1);

    await page.getByRole("link", { name: /Quét thử bộ lịch mẫu/ }).click();
    await expect(page).toHaveURL(/\/artivive$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const dataLayer = (window as Window & { dataLayer?: unknown[][] }).dataLayer ?? [];
          return dataLayer.filter((entry) => entry[0] === "event" && entry[1] === "page_view").length;
        }),
      )
      .toBe(2);
  });
});
