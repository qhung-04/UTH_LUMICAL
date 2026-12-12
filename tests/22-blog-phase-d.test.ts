import assert from "node:assert/strict";
import { test } from "node:test";
import { Prisma } from "@prisma/client";
import { SITE_URL } from "../src/lib/seo";
import { isSameOriginRequest, isUniqueConstraintError, mutationBodyStatus } from "../src/lib/blogLikeSecurity";
import { isSameOriginRequestForSiteUrl } from "../src/lib/blogOrigin";

test("blog mutations accept only the exact configured HTTP(S) Origin, including behind a TLS proxy", () => {
  const configuredSiteUrl = "https://lichthietkelumical.com";
  const internalUrl = "http://127.0.0.1:3000/api/blog/posts/example/like";
  const request = (origin?: string, url = internalUrl) => new Request(url, {
    method: "PUT",
    ...(origin === undefined ? {} : { headers: { origin } }),
  });

  assert.equal(isSameOriginRequestForSiteUrl(request(configuredSiteUrl), configuredSiteUrl), true);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://lichthietkelumical.com"), configuredSiteUrl), true);
  assert.equal(isSameOriginRequest(request(new URL(SITE_URL).origin)), true);
  assert.equal(isSameOriginRequestForSiteUrl(request("http://lichthietkelumical.com"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://evil.example.com"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://www.lichthietkelumical.com"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://lichthietkelumical.com:444"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request(), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("null"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("not an origin"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("javascript:alert(1)"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("data:text/plain,hi"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://lichthietkelumical.com/blog"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://lichthietkelumical.com/"), configuredSiteUrl), false);
  assert.equal(isSameOriginRequestForSiteUrl(request("https://lichthietkelumical.com"), "not a URL"), false);
});

test("local mutations use the explicitly configured local site origin", () => {
  const configuredSiteUrl = "http://localhost:3200";
  const request = new Request("http://127.0.0.1:3000/api/blog/posts/example/like", {
    method: "PUT",
    headers: { origin: configuredSiteUrl },
  });
  assert.equal(isSameOriginRequestForSiteUrl(request, configuredSiteUrl), true);
});

test("like endpoints reject any request body and detect oversized or malformed lengths", async () => {
  assert.equal(await mutationBodyStatus(new Request("https://lumical.example/like", { method: "PUT" })), null);
  assert.equal(await mutationBodyStatus(new Request("https://lumical.example/like", { method: "PUT", body: "{}" })), 413);
  assert.equal(await mutationBodyStatus(new Request("https://lumical.example/like", { method: "PUT", headers: { "content-length": "-1" } })), 400);
});

test("only Prisma unique-constraint collisions are treated as expected races", () => {
  const unique = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
    code: "P2002",
    clientVersion: Prisma.prismaVersion.client,
  });
  const missingTable = new Prisma.PrismaClientKnownRequestError("Table missing", {
    code: "P2021",
    clientVersion: Prisma.prismaVersion.client,
  });
  assert.equal(isUniqueConstraintError(unique), true);
  assert.equal(isUniqueConstraintError(missingTable), false);
  assert.equal(isUniqueConstraintError(new Error("P2002")), false);
});
