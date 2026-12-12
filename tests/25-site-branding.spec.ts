import { expect, test } from "@playwright/test";

const email = "lumical.uth@gmail.com";
const publicRoutes = ["/", "/blog", "/tuy-chinh", "/gioi-thieu", "/lien-he"];

test("public pages show UTH contact details without social links or the old notice", async ({ request }) => {
  for (const route of publicRoutes) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    expect(html, route).toContain(`mailto:${email}`);
    expect(html, route).toContain("Phường Thạnh Mỹ Tây");
    expect(html, route).not.toMatch(/student-project-(footer|about)|lumical\.ueh@|facebook\.com|tiktok\.com|instagram\.com/i);
  }
});
