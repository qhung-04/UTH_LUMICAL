import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleContent } from "../src/components/ArticleContent";
import { richArticleFromTiptap, tiptapDocumentFromRichArticle } from "../src/lib/articleEditorAdapter";
import {
  ARTICLE_COLORS,
  ARTICLE_CONTENT_MAX_LENGTH,
  isSafeArticleHref,
  isValidArticleContent,
  parseArticleContent,
  parseRichArticle,
  parseStructuredArticle,
  richArticleSchema,
  structuredArticleSchema,
} from "../src/lib/blogContent";

const LONG = "Đây là nội dung bài viết đủ dài để kiểm tra định dạng an toàn và khả năng tương thích ngược của LumiCal.";
const v1 = {
  version: 1,
  blocks: [{ type: "paragraph", text: LONG, typography: { size: "body", font: "sans", emphasis: false } }],
};
const v2 = {
  version: 2,
  blocks: [
    {
      type: "heading",
      level: 2,
      children: [{ text: "Tiêu đề ", bold: true }, { text: "nghiêng", italic: true }],
      typography: { size: "heading", font: "serif" },
    },
    {
      type: "paragraph",
      children: [
        { text: "Đây là đoạn có " },
        { text: "từ khóa", bold: true, italic: true, color: "brand", href: "https://example.com/path" },
        { text: " an toàn và đủ dài để được lưu trong bài viết này." },
      ],
      typography: { size: "body", font: "sans" },
    },
    {
      type: "list",
      style: "ordered",
      items: [
        { children: [{ text: "Mục một ", bold: true }, { text: "được nhấn mạnh" }] },
        { children: [{ text: "Mục hai" }] },
      ],
      typography: { size: "body", font: "sans" },
    },
    {
      type: "list",
      style: "unordered",
      items: [{ children: [{ text: "Một gạch đầu dòng" }] }],
      typography: { size: "small", font: "serif" },
    },
  ],
};

test("explicit version dispatch preserves legacy and V1, and rejects malformed/unknown JSON", () => {
  assert.equal(parseArticleContent("Đoạn legacy không phải JSON")?.version, 0);
  assert.equal(parseStructuredArticle(JSON.stringify(v1))?.version, 1);
  assert.equal(parseArticleContent(JSON.stringify(v1))?.version, 1);
  assert.equal(parseRichArticle(JSON.stringify(v2))?.version, 2);
  assert.equal(parseArticleContent(JSON.stringify(v2))?.version, 2);
  assert.equal(parseArticleContent("{ malformed json"), null);
  assert.equal(parseArticleContent('{"version":3,"blocks":[]}'), null);
  assert.equal(parseArticleContent('["json array"]'), null);
  assert.equal(isValidArticleContent('{"version":3,"text":"' + LONG + '"}'), false);
  assert.equal(structuredArticleSchema.safeParse(v1).success, true);
  assert.equal(richArticleSchema.safeParse(v2).success, true);
});

test("V2 renderer emits SSR semantic markup for inline formatting and both list styles", () => {
  const html = renderToStaticMarkup(ArticleContent({ content: JSON.stringify(v2) }));
  assert.match(html, /<h2[^>]*><span><strong>Tiêu đề <\/strong><\/span><span><em>nghiêng<\/em><\/span><\/h2>/);
  assert.match(html, /<strong><em><a href="https:\/\/example\.com\/path"/);
  assert.match(html, /<ol[^>]*><li><span><strong>Mục một <\/strong><\/span>/);
  assert.match(html, /<ul[^>]*><li>/);
  assert.match(html, /article-color-brand/);
});

test("link validation accepts only web URLs, single-slash internal paths, and fragments", () => {
  for (const href of ["https://example.com", "http://example.com/path?q=1", "/blog/lich-ar-la-gi", "/path?x=1#part", "#part"]) {
    assert.equal(isSafeArticleHref(href), true, href);
  }
  for (const href of [
    "javascript:alert(1)", "data:text/html,hi", "blob:https://example.com/id", "file:///etc/passwd",
    "//example.com/path", "https://exa mple.com", "https:example.com", "/\\evil.example", "/path\nheader",
    "ftp://example.com", "https://user:pass@example.com", "#", "https://example.com/" + "x".repeat(2_050),
  ]) {
    assert.equal(isSafeArticleHref(href), false, href);
  }
});

test("strict v2 schema accepts the full semantic palette and rejects CSS and unknown attributes", () => {
  assert.equal(ARTICLE_COLORS.length, 12);
  for (const color of ARTICLE_COLORS) {
    const candidate = { ...v2, blocks: [{ type: "paragraph", children: [{ text: LONG, color }], typography: { size: "body", font: "sans" } }] };
    assert.equal(richArticleSchema.safeParse(candidate).success, true, color);
  }
  for (const extra of [{ color: "#ff0000" }, { style: "color: red" }, { className: "text-red-500" }, { attrs: { style: "color:red" } }]) {
    const candidate = {
      version: 2,
      blocks: [{ type: "paragraph", children: [{ text: LONG, ...extra }], typography: { size: "body", font: "sans" } }],
    };
    assert.equal(richArticleSchema.safeParse(candidate).success, false);
  }
  assert.equal(parseRichArticle(JSON.stringify({ ...v2, blocks: [{ ...v2.blocks[2], items: [{ children: [{ text: "" }] }] }] })), null);
});

test("article semantic colors meet 4.5:1 contrast in both configured themes", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const tokens = ARTICLE_COLORS;
  const lightSection = css.split(':root[data-theme="dark"]')[0] ?? "";
  const darkSection = css.split(':root[data-theme="dark"]')[1] ?? "";
  const values = (section: string) => tokens.map((token) => {
    const value = section.match(new RegExp(`--article-color-${token}:\\s*(#[0-9a-f]{6});`, "i"))?.[1];
    assert.ok(value, `Missing theme value for ${token}`);
    return [token, value] as const;
  });
  const light = values(lightSection);
  const dark = values(darkSection);
  const luminance = (hex: string) => {
    const channels = hex.slice(1).match(/../g)!.map((channel) => parseInt(channel, 16) / 255);
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const contrast = (foreground: string, background: string) => {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  for (const [, color] of light) assert.ok(contrast(color, "#fbf6ec") >= 4.5, color);
  for (const [, color] of dark) assert.ok(contrast(color, "#1b1815") >= 4.5, color);
});

test("ordered and unordered list normalization drops only temporary empty items", () => {
  const editorJson = {
    type: "doc",
    content: [
      {
        type: "orderedList",
        attrs: { articleSize: "body", articleFont: "sans" },
        content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Một" }] }] },
          { type: "listItem", content: [{ type: "paragraph" }] },
        ],
      },
      {
        type: "bulletList",
        attrs: { articleSize: "small", articleFont: "serif" },
        content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Hai" }] }] }],
      },
      { type: "paragraph", content: [{ type: "text", text: LONG }] },
    ],
  };
  const article = richArticleFromTiptap(editorJson);
  assert.equal(article.blocks[0].type, "list");
  if (article.blocks[0].type === "list") {
    assert.equal(article.blocks[0].style, "ordered");
    assert.equal(article.blocks[0].items.length, 1);
  }
  assert.equal(article.blocks[1].type, "list");
  if (article.blocks[1].type === "list") assert.equal(article.blocks[1].style, "unordered");
  assert.equal(richArticleSchema.safeParse(article).success, true);
});

test("editor adapter round trips formatting, links, typography and list structure", () => {
  const article = richArticleSchema.parse(v2);
  const tiptap = tiptapDocumentFromRichArticle(article);
  const restored = richArticleFromTiptap(tiptap);
  assert.equal(restored.version, 2);
  assert.equal(restored.blocks.length, 4);
  const paragraph = restored.blocks[1];
  assert.equal(paragraph.type, "paragraph");
  if (paragraph.type === "paragraph") {
    assert.equal(paragraph.children[1].bold, true);
    assert.equal(paragraph.children[1].italic, true);
    assert.equal(paragraph.children[1].href, "https://example.com/path");
    assert.equal(paragraph.children[1].color, "brand");
  }
  assert.equal(richArticleSchema.safeParse(restored).success, true);
});

test("XSS-like text stays escaped and payload limits reject oversized content", () => {
  const malicious = {
    version: 2,
    blocks: [{
      type: "paragraph",
      children: [{ text: "<script>alert('xss')</script> " + LONG }],
      typography: { size: "body", font: "sans" },
    }],
  };
  const html = renderToStaticMarkup(ArticleContent({ content: JSON.stringify(malicious) }));
  assert.doesNotMatch(html, /<script/i);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /style=/i);
  assert.equal(isValidArticleContent("x".repeat(ARTICLE_CONTENT_MAX_LENGTH + 1)), false);
  assert.equal(parseArticleContent("x".repeat(ARTICLE_CONTENT_MAX_LENGTH + 1)), null);
});
