import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleContent } from "../src/components/ArticleContent";
import {
  isValidArticleContent,
  parseLegacyArticle,
  parseStructuredArticle,
  structuredArticleSchema,
} from "../src/lib/blogContent";
import { BLOG_IMAGE_MAX_BYTES, validateBlogImage } from "../src/lib/blogUpload";

const PNG_SIGNATURE = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

test("blog image validation accepts a matching PNG", async () => {
  const result = await validateBlogImage(new File([PNG_SIGNATURE], "article.png", { type: "image/png" }));
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.mime, "image/png");
    assert.deepEqual([...result.buffer.subarray(0, 8)], [...PNG_SIGNATURE.subarray(0, 8)]);
  }
});

test("blog image validation rejects MIME, extension and signature mismatches", async () => {
  const unsupported = await validateBlogImage(new File(["<svg></svg>"], "image.svg", { type: "image/svg+xml" }));
  assert.deepEqual(unsupported, { ok: false, status: 415, message: "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP." });

  const extension = await validateBlogImage(new File([PNG_SIGNATURE], "image.jpg", { type: "image/png" }));
  assert.equal(extension.ok, false);
  if (!extension.ok) assert.equal(extension.message, "Định dạng tên tệp không khớp với loại ảnh.");

  const signature = await validateBlogImage(new File(["not an image"], "image.png", { type: "image/png" }));
  assert.equal(signature.ok, false);
  if (!signature.ok) assert.equal(signature.message, "Nội dung tệp không khớp với định dạng ảnh đã khai báo.");
});

test("blog image validation rejects oversized files", async () => {
  const result = await validateBlogImage(
    new File([new Uint8Array(BLOG_IMAGE_MAX_BYTES + 1)], "large.png", { type: "image/png" }),
  );
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.status, 413);
});

test("legacy article parsing remains unchanged", () => {
  assert.deepEqual(parseLegacyArticle("Đoạn mở đầu.\n\n## Tiêu đề\n\n- Một\n- Hai"), [
    { kind: "paragraph", text: "Đoạn mở đầu.", items: [] },
    { kind: "heading", text: "Tiêu đề", items: [] },
    { kind: "list", text: "", items: ["Một", "Hai"] },
  ]);
});

test("structured blocks accept allowlisted typography and reject unknown blocks or CSS", () => {
  const allowed = {
    version: 1,
    blocks: [
      {
        type: "paragraph",
        text: "Đây là một đoạn nội dung đủ dài để kiểm tra định dạng bài viết an toàn trên trang công khai.",
        typography: { size: "lead", font: "serif", emphasis: true },
      },
    ],
  };
  assert.equal(structuredArticleSchema.safeParse(allowed).success, true);
  assert.equal(parseStructuredArticle(JSON.stringify(allowed))?.blocks[0].type, "paragraph");

  const unknownBlock = { version: 1, blocks: [{ type: "iframe", src: "https://example.com" }] };
  assert.equal(structuredArticleSchema.safeParse(unknownBlock).success, false);

  const arbitraryStyle = {
    version: 1,
    blocks: [
      {
        ...allowed.blocks[0],
        style: "position:fixed",
        typography: { ...allowed.blocks[0].typography, color: "red" },
      },
    ],
  };
  assert.equal(structuredArticleSchema.safeParse(arbitraryStyle).success, false);
  assert.equal(isValidArticleContent(JSON.stringify(arbitraryStyle)), false);
});

test("article renderer escapes HTML and never emits script or style attributes", () => {
  const content = JSON.stringify({
    version: 1,
    blocks: [
      {
        type: "paragraph",
        text: "Nội dung an toàn đủ dài <script>alert('xss')</script> và vẫn chỉ hiển thị như văn bản thông thường.",
        typography: { size: "body", font: "sans", emphasis: false },
      },
    ],
  });
  const html = renderToStaticMarkup(ArticleContent({ content }));
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /style=/i);
  assert.match(html, /&lt;script&gt;/);
});
