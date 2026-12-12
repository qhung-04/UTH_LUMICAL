import assert from "node:assert/strict";
import { test } from "node:test";
import { SITE_URL } from "../src/lib/seo";
import { blogCanonicalUrl } from "../src/lib/blogShareUrl";
import { isSafeCanonicalBlogUrl } from "../src/lib/blogShareValidation";

test("share URL uses the configured canonical origin and the exact article route", () => {
  const expected = new URL(`/blog/lich-ar-la-gi`, SITE_URL).href;
  assert.equal(blogCanonicalUrl("lich-ar-la-gi"), expected);
  assert.equal(new URL(blogCanonicalUrl("lich-ar-la-gi")).search, "");
  assert.equal(new URL(blogCanonicalUrl("lich-ar-la-gi")).hash, "");
});

test("share URL rejects malformed slugs that could add paths, queries, or fragments", () => {
  for (const slug of ["", "UPPER", "../admin", "post?utm_source=test", "post#fragment", "two--hyphens", "-leading", "trailing-"]) {
    assert.throws(() => blogCanonicalUrl(slug));
  }
});

test("client-side validation permits only same-origin canonical blog URLs", () => {
  assert.equal(isSafeCanonicalBlogUrl("https://lichthietkelumical.com/blog/lich-ar-la-gi", "https://lichthietkelumical.com"), true);
  assert.equal(isSafeCanonicalBlogUrl("http://localhost:3200/blog/test-post", "http://localhost:3200"), true);

  for (const url of [
    "https://evil.example/blog/lich-ar-la-gi",
    "https://lichthietkelumical.com.evil.example/blog/lich-ar-la-gi",
    "javascript:alert(1)",
    "https://lichthietkelumical.com/admin",
    "https://lichthietkelumical.com/blog/post?token=secret",
    "https://lichthietkelumical.com/blog/post#fragment",
    "https://user:pass@lichthietkelumical.com/blog/post",
  ]) {
    assert.equal(isSafeCanonicalBlogUrl(url, "https://lichthietkelumical.com"), false, url);
  }

  assert.equal(isSafeCanonicalBlogUrl("http://example.com/blog/post", "http://example.com"), false);
  assert.equal(isSafeCanonicalBlogUrl("https://lichthietkelumical.com/blog/post", "https://lichthietkelumical.com/"), false);
});
