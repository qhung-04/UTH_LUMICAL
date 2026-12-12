import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleContent } from "../src/components/ArticleContent";
import { richArticleFromTiptap, tiptapDocumentFromRichArticle } from "../src/lib/articleEditorAdapter";
import {
  isValidArticleContent,
  parseArticleContent,
  removeRichArticleImagePlacement,
  richArticleSchema,
  validateRichArticleImageAssets,
} from "../src/lib/blogContent";

const URL_A = "https://images.example.test/a.webp";
const URL_B = "https://images.example.test/b.webp";
const LONG = "Nội dung bài viết đủ dài để đáp ứng giới hạn văn bản tối thiểu, đồng thời kiểm tra khả năng đặt ảnh giữa các khối bài viết.";
const article = {
  version: 2,
  blocks: [
    { type: "paragraph", children: [{ text: LONG }], typography: { size: "body", font: "sans" } },
    { type: "image", imageUrl: URL_A, caption: "Chú thích <an toàn>" },
    { type: "heading", level: 2, children: [{ text: "Tiêu đề" }], typography: { size: "heading", font: "sans" } },
    { type: "list", style: "ordered", items: [{ children: [{ text: "Một mục" }] }], typography: { size: "body", font: "sans" } },
    { type: "image", imageUrl: URL_B },
  ],
};

test("V2 image placements retain exact order around paragraphs, headings and lists", () => {
  const valid = richArticleSchema.parse(article);
  const tiptap = tiptapDocumentFromRichArticle(valid, [{ url: URL_A, alt: "Ảnh A" }, { url: URL_B, alt: "Ảnh B" }]);
  const restored = richArticleFromTiptap(tiptap);
  assert.deepEqual(restored.blocks.map((block) => block.type), ["paragraph", "image", "heading", "list", "image"]);
  assert.deepEqual(restored.blocks.filter((block) => block.type === "image").map((block) => block.type === "image" ? block.imageUrl : ""), [URL_A, URL_B]);
  assert.equal((tiptap.content?.[1]?.attrs as Record<string, unknown>).alt, "Ảnh A");
  assert.equal(richArticleSchema.safeParse(restored).success, true);
});

test("image placement removal removes only the V2 block and leaves the asset available", () => {
  const content = JSON.stringify(article);
  const withoutPlacement = removeRichArticleImagePlacement(content, URL_A);
  const parsed = parseArticleContent(withoutPlacement);
  assert.equal(parsed?.version, 2);
  if (parsed?.version === 2) assert.equal(parsed.article.blocks.some((block) => block.type === "image" && block.imageUrl === URL_A), false);
  assert.deepEqual(validateRichArticleImageAssets(withoutPlacement, [{ url: URL_A }, { url: URL_B }]), { ok: true });
});

test("same-post assets pass and arbitrary, cross-post, dangling, cover-only, and duplicate refs fail", () => {
  const body = (imageUrl: string) => JSON.stringify({ ...article, blocks: [...article.blocks.slice(0, 1), { type: "image", imageUrl }] });
  assert.deepEqual(validateRichArticleImageAssets(body(URL_A), [{ url: URL_A }]), { ok: true });
  for (const imageUrl of ["https://external.test/not-owned.webp", "https://other-post.test/private.webp", "https://deleted.test/gone.webp"]) {
    assert.equal(validateRichArticleImageAssets(body(imageUrl), [{ url: URL_A }]).ok, false);
  }
  assert.equal(validateRichArticleImageAssets(body(URL_A), [{ url: URL_A }], URL_A).ok, false);
  const duplicate = JSON.stringify({ ...article, blocks: [...article.blocks, { type: "image", imageUrl: URL_A }] });
  assert.equal(validateRichArticleImageAssets(duplicate, [{ url: URL_A }, { url: URL_B }]).ok, false);
});

test("strict image block rejects malformed fields, unsafe schemes, and overlong captions", () => {
  for (const block of [
    { type: "image", imageUrl: "javascript:alert(1)" },
    { type: "image", imageUrl: URL_A, style: "position:fixed" },
    { type: "image", imageUrl: URL_A, caption: "c".repeat(301) },
    { type: "image", url: URL_A },
  ]) {
    assert.equal(richArticleSchema.safeParse({ ...article, blocks: [article.blocks[0], block] }).success, false);
  }
  assert.equal(isValidArticleContent(JSON.stringify({ ...article, blocks: [article.blocks[0], { type: "image", imageUrl: URL_A, extra: true }] })), false);
});

test("V2 inline figure, canonical alt and escaped caption render in server HTML", () => {
  const content = JSON.stringify(article);
  const html = renderToStaticMarkup(ArticleContent({ content, images: [{ url: URL_A, alt: "Canonical alt A" }, { url: URL_B, alt: "Canonical alt B" }] }));
  assert.equal((html.match(/<figure/g) ?? []).length, 2);
  assert.match(html, /alt="Canonical alt A"/);
  assert.match(html, /Chú thích &lt;an toàn&gt;/);
  assert.match(html, /loading="lazy" decoding="async"/);
  assert.doesNotMatch(html, /<script|style=/i);
});

test("the public detail page keeps V2 assets inline-only and legacy/V1 gallery behavior", () => {
  const page = readFileSync("src/app/blog/[slug]/page.tsx", "utf8");
  assert.match(page, /const hasV2Content = articleContent\?\.version === 2/);
  assert.match(page, /!hasV2Content && post\.images/);
  assert.match(page, /image: post\.coverUrl/);
  assert.match(page, /images: post\.coverUrl \? \[\{ url: post\.coverUrl, alt: post\.title \}\] : undefined/);
});
