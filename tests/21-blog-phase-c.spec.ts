import { expect, test } from "@playwright/test";

const ARTICLE_PATH = "/blog/lich-ar-la-gi";

async function prepareShareMocks(page: import("@playwright/test").Page, options: { share?: "success" | "abort" | "reject" | "unsupported"; clipboard?: "success" | "reject" | "unsupported" }) {
  await page.addInitScript(({ share, clipboard }) => {
    const state = { shares: [] as Array<{ title?: string; url?: string }>, copied: [] as string[] };
    Object.defineProperty(window, "__shareState", { configurable: true, value: state });
    if (share === "unsupported") {
      Reflect.deleteProperty(navigator, "share");
    } else {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (payload: { title?: string; url?: string }) => {
          state.shares.push(payload);
          if (share === "abort") throw new DOMException("Canceled", "AbortError");
          if (share === "reject") throw new TypeError("Share unavailable");
        },
      });
    }
    if (clipboard === "unsupported") {
      Reflect.deleteProperty(navigator, "clipboard");
    } else {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (value: string) => {
            if (clipboard === "reject") throw new Error("Clipboard unavailable");
            state.copied.push(value);
          },
        },
      });
    }
  }, options);
}

async function openArticle(page: import("@playwright/test").Page) {
  await page.goto(ARTICLE_PATH);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/blog\/lich-ar-la-gi$/);
  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
}

function shareStatus(page: import("@playwright/test").Page, label = "Chia sẻ") {
  return page.getByRole("button", { name: label, exact: true }).locator("..").getByRole("status");
}

test("native share receives the canonical URL and article title; cancellation stays quiet", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || /hydration|server rendered|did not match/i.test(message.text())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await prepareShareMocks(page, { share: "success", clipboard: "unsupported" });
  await openArticle(page);
  const title = await page.locator("h1").innerText();
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  await page.getByRole("button", { name: "Chia sẻ", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(shareStatus(page)).toHaveText("Đã chia sẻ bài viết");
  expect(await page.evaluate(() => (window as unknown as { __shareState: { shares: Array<{ title?: string; url?: string }> } }).__shareState.shares)).toEqual([{ title, url: canonical }]);

  await prepareShareMocks(page, { share: "abort", clipboard: "unsupported" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Chia sẻ", exact: true }).click();
  await expect(shareStatus(page)).toBeEmpty();
  expect(problems).toEqual([]);
});

test("unsupported or failed native share copies only the canonical URL", async ({ page }) => {
  await prepareShareMocks(page, { share: "reject", clipboard: "success" });
  await openArticle(page);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  await page.getByRole("button", { name: "Chia sẻ", exact: true }).click();
  await expect(shareStatus(page)).toHaveText("Đã sao chép liên kết");
  expect(await page.evaluate(() => (window as unknown as { __shareState: { copied: string[] } }).__shareState.copied)).toEqual([canonical]);

  await prepareShareMocks(page, { share: "unsupported", clipboard: "success" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Chia sẻ", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Chia sẻ", exact: true }).click();
  await expect(shareStatus(page)).toHaveText("Đã sao chép liên kết");
});

test("legacy copy fallback and localized accessible feedback work when Clipboard API fails", async ({ page }) => {
  await prepareShareMocks(page, { share: "unsupported", clipboard: "reject" });
  await page.addInitScript(() => {
    Object.defineProperty(document, "execCommand", { configurable: true, value: (command: string) => command === "copy" });
  });
  await page.goto(ARTICLE_PATH);
  const share = page.getByRole("button", { name: "Chia sẻ", exact: true });
  await expect(share).toBeVisible();
  await share.click();
  await expect(shareStatus(page)).toHaveText("Đã sao chép liên kết");

  await page.addInitScript(() => localStorage.setItem("lumical-language", "en"));
  await page.reload();
  const englishShare = page.getByRole("button", { name: "Share", exact: true });
  await expect(englishShare).toBeVisible();
  await englishShare.click();
  await expect(shareStatus(page, "Share")).toHaveText("Link copied");
});

test("copy failure reports a localized error without throwing", async ({ page }) => {
  await prepareShareMocks(page, { share: "unsupported", clipboard: "reject" });
  await page.addInitScript(() => {
    Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openArticle(page);
  await page.getByRole("button", { name: "Chia sẻ", exact: true }).click();
  await expect(shareStatus(page)).toContainText("Không thể sao chép liên kết");
  expect(errors).toEqual([]);
});

test("like and share actions follow the article and promotional callout before comments", async ({ page }) => {
  await openArticle(page);
  const order = await page.evaluate(() => {
    const heading = document.querySelector("h1");
    const buttons = Array.from(document.querySelectorAll("button"));
    const share = buttons.find((button) => button.textContent?.includes("Chia"));
    const like = buttons.find((button) => button.querySelector("svg")?.classList.contains("lucide-heart"));
    const comments = document.querySelector("#comments");
    const calloutLink = document.querySelector('article a[href="/tuy-chinh"]');
    if (!heading || !like || !share || !comments || !calloutLink) return null;
    const follows = (first: Element, second: Element) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
    return follows(heading, calloutLink) && follows(calloutLink, like) && follows(like, share) && follows(share, comments);
  });
  expect(order).toBe(true);
});

test("article actions remain tappable and fit the viewport in light and dark themes", async ({ page }) => {
  await openArticle(page);
  for (const theme of ["light", "dark"] as const) {
    await page.locator("html").evaluate((element, nextTheme) => { element.dataset.theme = nextTheme; }, theme);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const metrics = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll("button"));
        const like = buttons.find((button) => button.querySelector("svg")?.classList.contains("lucide-heart"));
        const share = buttons.find((button) => button.textContent?.includes("Chia"));
        const row = like?.parentElement?.parentElement;
        return {
          fits: Boolean(row && row.scrollWidth <= row.clientWidth),
          likeHeight: like?.getBoundingClientRect().height ?? 0,
          shareHeight: share?.getBoundingClientRect().height ?? 0,
        };
      });
      expect(metrics.fits, `${theme} article at ${width}px`).toBe(true);
      expect(metrics.likeHeight, `like target at ${width}px`).toBeGreaterThanOrEqual(44);
      expect(metrics.shareHeight, `share target at ${width}px`).toBeGreaterThanOrEqual(44);
    }
  }
});
