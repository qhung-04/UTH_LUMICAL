import { expect, test } from "@playwright/test";

const APEX = "https://lichthietkelumical.com";

function canonicalLinks(html: string) {
  return [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((match) => match[1]);
}

function structuredDataTypes(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((match) => {
      const value = JSON.parse(match[1]);
      return (Array.isArray(value) ? value : [value]).map((item) => item["@type"]);
    });
}

test("www requests permanently redirect to the apex with path and query intact", async ({ request }) => {
  for (const [path, expectedPath] of [
    ["/", "/"],
    ["/blog/lich-ar-la-gi", "/blog/lich-ar-la-gi"],
    ["/blog/lich-ar-la-gi?x=1&y=2", "/blog/lich-ar-la-gi?x=1&y=2"],
  ]) {
    const response = await request.get(path, {
      headers: { host: "www.lichthietkelumical.com" },
      maxRedirects: 0,
    });
    expect(response.status(), path).toBe(308);
    const location = new URL(response.headers().location);
    expect(location.origin, path).toBe(APEX);
    expect(location.pathname + location.search, path).toBe(expectedPath);
  }

  const apex = await request.get("/", {
    headers: { host: "lichthietkelumical.com" },
    maxRedirects: 0,
  });
  expect(apex.status()).toBe(200);
  expect(apex.headers().location).toBeUndefined();
});

test("catalog pages have distinct SSR content and clean self-canonicals", async ({ request }) => {
  const allCards: string[][] = [];
  for (const page of [1, 2, 3]) {
    const path = page === 1 ? "/tuy-chinh" : `/tuy-chinh?page=${page}`;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["x-robots-tag"], path).toBeUndefined();
    const html = await response.text();
    expect(canonicalLinks(html), path).toEqual([`${APEX}${path}`]);
    expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    expect(html).toContain("<h1");
    expect(html).toContain('href="/tuy-chinh?page=2"');
    const cards = [...html.matchAll(/<article class="card[^>]*>\s*<a[^>]*href="(\/templates\/[^\"]+)"/g)]
      .map((match) => match[1]);
    expect(cards.length, path).toBe(page === 3 ? 6 : 12);
    allCards.push(cards);
  }
  expect(new Set(allCards.flat()).size).toBe(30);

  for (const path of [
    "/tuy-chinh?page=1",
    "/tuy-chinh?page=02",
    "/tuy-chinh?page=999",
    "/tuy-chinh?page=2&sort=new",
    "/tuy-chinh?page=2&line=CARD_WOOD",
    "/tuy-chinh?page=2&utm_source=test",
  ]) {
    const html = await (await request.get(path)).text();
    expect(canonicalLinks(html), path).toEqual([`${APEX}/tuy-chinh`]);
  }
});

test("sitemap preserves inventory without fabricated dates or host variants", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
  const urlOf = (entry: string) => entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const urls = entries.map(urlOf);
  expect(urls.length).toBeGreaterThan(8);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.every((url) => url?.startsWith(`${APEX}/`))).toBe(true);
  expect(urls).not.toContain(`${APEX}/tuy-chinh?page=2`);
  expect(urls).toContain(`${APEX}/chinh-sach`);

  for (const entry of entries) {
    const url = urlOf(entry) ?? "";
    if (url.startsWith(`${APEX}/blog/`)) {
      expect(entry, url).toMatch(/<lastmod>[^<]+<\/lastmod>/);
    } else {
      expect(entry, url).not.toContain("<lastmod>");
    }
  }
});

test("public and GSC-affected pages remain indexable and fully server-rendered", async ({ request }) => {
  const paths = [
    "/",
    "/blog",
    "/gioi-thieu",
    "/huong-dan",
    "/artivive",
    "/chinh-sach",
    "/tuy-chinh",
    "/blog/lich-ar-la-gi",
    "/templates/tet-sum-vay-nha-minh",
  ];
  const sitemap = await (await request.get("/sitemap.xml")).text();

  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["x-robots-tag"], path).toBeUndefined();
    const html = await response.text();
    expect(canonicalLinks(html), path).toEqual([path === "/" ? APEX : `${APEX}${path}`]);
    expect(html, path).toMatch(/<title>[^<]+<\/title>/);
    expect(html, path).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html, path).toMatch(/<h1[^>]*>[^]*?<\/h1>/);
    expect(html, path).toContain("<main");
    expect(html, path).toContain('property="og:title"');
    expect(html, path).toContain('name="twitter:card"');
    expect(html, path).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    expect(sitemap, path).toContain(`${APEX}${path}</loc>`);
  }

  const article = await (await request.get("/blog/lich-ar-la-gi")).text();
  const articleTypes = structuredDataTypes(article);
  expect(articleTypes).toEqual(expect.arrayContaining(["BlogPosting", "BreadcrumbList"]));
  expect(articleTypes).not.toContain("Comment");
  expect(article).not.toContain('"interactionStatistic"');
  expect(article).toMatch(/<img[^>]+alt="[^"]+"[^>]*>/);

  const template = await (await request.get("/templates/tet-sum-vay-nha-minh")).text();
  expect(structuredDataTypes(template)).toEqual(expect.arrayContaining(["Product", "BreadcrumbList"]));
});
