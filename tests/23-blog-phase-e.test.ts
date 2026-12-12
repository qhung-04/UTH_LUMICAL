import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLOG_COMMENT_MAX_BODY_BYTES,
  BLOG_COMMENT_MAX_LENGTH,
  BLOG_COMMENT_MAX_PAGE_SIZE,
  decodeCommentCursor,
  encodeCommentCursor,
  normalizeCommentBody,
  parseCommentPageSize,
  readCommentJson,
  safeCommentDisplayName,
} from "../src/lib/blogComments";

test("comment text normalizes newline and controls without interpreting markup or links", () => {
  const source = "  <script>alert(1)</script>\r\nhttps://example.com\u0000\tplain text  ";
  assert.equal(normalizeCommentBody(source), "<script>alert(1)</script>\nhttps://example.com  plain text");
});

test("public display name uses a generic fallback and removes control characters", () => {
  assert.equal(safeCommentDisplayName("  Alice\u0000 Example  "), "Alice  Example");
  assert.equal(safeCommentDisplayName("\u0000  "), "Người dùng LumiCal");
  assert.equal(safeCommentDisplayName(null), "Người dùng LumiCal");
});

test("comment page size defaults, validates and clamps to a hard maximum", () => {
  assert.equal(parseCommentPageSize(null), 20);
  assert.equal(parseCommentPageSize("1"), 1);
  assert.equal(parseCommentPageSize(String(BLOG_COMMENT_MAX_PAGE_SIZE + 20)), BLOG_COMMENT_MAX_PAGE_SIZE);
  assert.equal(parseCommentPageSize("0"), null);
  assert.equal(parseCommentPageSize("-1"), null);
  assert.equal(parseCommentPageSize("lots"), null);
});

test("opaque tuple cursors round-trip and reject malformed or oversized values", () => {
  const value = { id: "cm_test-comment-id", createdAt: new Date("2026-09-24T10:15:30.000Z") };
  const encoded = encodeCommentCursor(value);
  const decoded = decodeCommentCursor(encoded);
  assert.deepEqual(decoded, value);
  assert.equal(decodeCommentCursor("***"), false);
  assert.equal(decodeCommentCursor("a".repeat(513)), false);
  assert.equal(decodeCommentCursor(null), null);
});

test("comment JSON reader enforces content type, size, malformed JSON and byte limits", async () => {
  const valid = await readCommentJson(new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: "hello" }),
  }));
  assert.deepEqual(valid, { ok: true, value: { body: "hello" } });

  const unsupported = await readCommentJson(new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: "{}",
  }));
  assert.deepEqual(unsupported, { ok: false, status: 415 });

  const malformed = await readCommentJson(new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  }));
  assert.deepEqual(malformed, { ok: false, status: 400 });

  const oversized = await readCommentJson(new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": String(BLOG_COMMENT_MAX_BODY_BYTES + 1) },
    body: "{}",
  }));
  assert.deepEqual(oversized, { ok: false, status: 413 });
  assert.equal(normalizeCommentBody("x".repeat(BLOG_COMMENT_MAX_LENGTH + 1)).length, BLOG_COMMENT_MAX_LENGTH + 1);
});
