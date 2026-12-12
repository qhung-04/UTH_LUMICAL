import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { login } from "./helpers";

async function getContrastPairs(page: import("@playwright/test").Page, theme: "light" | "dark") {
  return page.evaluate((nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    const classes = [
      "btn btn-outline",
      "btn btn-dark",
      "btn btn-soft",
      "btn btn-glow",
      "btn btn-gold",
      "badge badge-success",
      "badge badge-warning",
      "selected-control",
      "language-choice-selected",
      "bg-paper text-brand",
    ];
    const nodes = classes.map((className) => {
      const element = document.createElement("button");
      element.className = className;
      element.textContent = "Theme test";
      document.body.append(element);
      const style = getComputedStyle(element);
      return { className, color: style.color, background: style.backgroundColor };
    });
    nodes.forEach((_, index) => document.body.lastElementChild?.remove());
    return nodes;
  }, theme);
}

function contrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const channels = color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
    const linear = channels.map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test("theme bootstrap applies stored preference before body and toggle stays synchronized", async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("lumical-theme") === null) localStorage.setItem("lumical-theme", "dark");
  });
  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  const html = await response?.text();
  expect(html).toBeTruthy();
  expect(html!.indexOf("document.documentElement.dataset.theme")).toBeLessThan(html!.indexOf("<body"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const toggle = page.getByTestId("theme-toggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("lumical-theme"))).toBe("light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("theme-toggle")).toHaveAttribute("aria-pressed", "true");
});

test("shared theme control pairs meet normal-text contrast in both themes", async ({ page }) => {
  await page.goto("/");
  for (const theme of ["light", "dark"] as const) {
    const pairs = await getContrastPairs(page, theme);
    for (const pair of pairs) {
      expect(contrastRatio(pair.color, pair.background), `${theme} ${pair.className}`).toBeGreaterThanOrEqual(4.5);
    }
  }

  const chipStates = await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
    return ["chip", "chip chip-active"].map((className) => {
      const element = document.createElement("button");
      element.className = className;
      document.body.append(element);
      const style = getComputedStyle(element);
      const result = { background: style.backgroundColor, color: style.color };
      element.remove();
      return result;
    });
  });
  expect(chipStates[0].background).not.toBe(chipStates[1].background);
  expect(contrastRatio(chipStates[1].color, chipStates[1].background)).toBeGreaterThanOrEqual(4.5);
});

test("representative desktop, mobile, article, and admin dark screens render", async ({ page }) => {
  const screenshotId = randomUUID();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.screenshot({ path: path.join(tmpdir(), `lumical-home-light-${screenshotId}.png`) });
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: path.join(tmpdir(), `lumical-home-dark-${screenshotId}.png`) });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(tmpdir(), `lumical-home-dark-mobile-${screenshotId}.png`) });
  await page.goto("/blog/lich-ar-la-gi");
  await page.screenshot({ path: path.join(tmpdir(), `lumical-article-dark-${screenshotId}.png`) });

  await login(page, "admin@postcraft.vn");
  await page.goto("/admin/posts");
  await page.getByRole("button", { name: /Viết bài mới/ }).click();
  const toolbar = page.getByRole("toolbar", { name: /Định dạng nội dung bài viết/ });
  await expect(toolbar).toBeVisible();
  const editor = page.locator('[contenteditable="true"]').first();
  await editor.fill("Dark theme toolbar validation");
  await editor.press("Control+A");
  const bold = toolbar.getByRole("button", { name: "In đậm" });
  await bold.click();
  await expect(bold).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: path.join(tmpdir(), `lumical-admin-editor-dark-${screenshotId}.png`) });
  expect(errors).toEqual([]);
});
